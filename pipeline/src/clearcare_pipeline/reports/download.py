"""Downloading every report listed on each centre's page."""

import dataclasses
import logging
import re
from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path

from clearcare_pipeline.raw_store import RawStore
from clearcare_pipeline.reports.centre_page import (
    CentrePage,
    CentrePageError,
    Report,
    parse_centre_page,
)
from clearcare_pipeline.reports.manifest import (
    CentreRecord,
    append_record,
    last_page_checks,
    stored_report_files,
)
from clearcare_pipeline.reports.register import RegisteredCentre
from clearcare_pipeline.snapshots.fetch import Fetcher, FetchError, FetchResult

PDF_SIGNATURE = b"%PDF"
NOT_TRIED = "not tried: an earlier report could not be downloaded"
# Reports a person saved from HIQA's site, under HIQA's own file names: in the
# data directory, and under the same name in the bucket.
BY_HAND_FOLDER = "by-hand"
# HIQA has answered every report PDF with its "Browser Verification" page, as
# HTTP 503, since 11 December 2026. An error response is taken for such a page
# when it carries one of these words.
_VERIFICATION_WORDS = (b"verification", b"captcha")

logger = logging.getLogger(__name__)


class SpacedFetcher:
    """Wraps a fetcher so each request starts a gap after the last ended."""

    def __init__(
        self,
        fetcher: Fetcher,
        gap_seconds: float,
        clock: Callable[[], float],
        sleep: Callable[[float], None],
    ) -> None:
        """Creates a fetcher that waits gap_seconds between requests.

        Args:
            fetcher: Makes the requests.
            gap_seconds: Minimum time from the end of one request to the
                start of the next, including failed requests.
            clock: Monotonic clock in seconds.
            sleep: Waits the given number of seconds.
        """
        self._fetcher = fetcher
        self._gap = gap_seconds
        self._clock = clock
        self._sleep = sleep
        self._last_ended: float | None = None

    def fetch(self, url: str) -> FetchResult:
        """Waits out the gap, then returns the wrapped fetcher's result."""
        if self._last_ended is not None:
            wait = self._last_ended + self._gap - self._clock()
            if wait > 0:
                self._sleep(wait)
        try:
            return self._fetcher.fetch(url)
        finally:
            self._last_ended = self._clock()


@dataclass(frozen=True)
class DownloadSummary:
    """What one run did.

    The downloaded reports include those saved by hand. The failure is the
    one that stopped the run, or else the first report HIQA would not give.
    """

    centres: int
    reports_listed: int
    downloaded: int
    already_stored: int
    downloaded_bytes: int
    failure: str | None
    # True when the failure is that HIQA would not answer, rather than that
    # the pipeline could not read what it got (ADR-0022).
    blocked: bool = False


class _TemporaryError(Exception):
    """A failure worth another attempt: no response, HTTP 429 or a 5xx."""


class _StopError(Exception):
    """A failure that is not tried again in this run."""


class _BlockedError(_StopError):
    """HIQA would not answer: the run is retried later, not failed."""


def download_reports(
    centres: Sequence[RegisteredCentre],
    fetcher: Fetcher,
    store: RawStore,
    manifest: Path,
    by_hand: Path,
    now: Callable[[], datetime],
    sleep: Callable[[float], None],
    waits: Sequence[float],
) -> DownloadSummary:
    """Downloads the reports of each centre that are not stored yet.

    A report saved in the by_hand folder is taken from there. Each centre's
    record is appended to the manifest as soon as the centre is done. A
    temporary failure is retried after each of the waits. When HIQA will not
    give a report, the run asks for no more reports but still reads the
    other centres' pages. Any other failure stops the run, so the centres
    are read in the order _reading_order gives.
    """
    stored = stored_report_files(manifest)
    records: list[CentreRecord] = []
    downloads: list[Report] = []
    failure = None
    blocked = False
    last_tries = last_page_checks(manifest, include_failed=True)
    for centre in _reading_order(centres, by_hand, stored, last_tries):
        record, new, blocked = _download_centre(
            centre, fetcher, store, stored, by_hand, blocked, now, sleep, waits
        )
        append_record(manifest, record)
        records.append(record)
        downloads.extend(new)
        stored = {**stored, **{report.file_name: report for report in new}}
        problem = _failure(record)
        # A blocked report does not stop the run: the centre pages may still
        # answer.
        stopped = record.error is not None or (
            problem is not None and not blocked
        )
        if problem is not None and (failure is None or stopped):
            failure = problem
            logger.error("%s", failure)
        if stopped:
            break
        logger.info(
            "centre %s: %d reports listed, %d downloaded",
            centre.centre_id,
            len(record.reports),
            len(new),
        )
    reports = [report for record in records for report in record.reports]
    # A report with a stored copy was either downloaded in this run or
    # already stored, including by an earlier centre in this run.
    with_copy = sum(report.sha256 is not None for report in reports)
    for report in reports:
        if report.sha256 is None:
            logger.warning("no copy of %s", report.url)
    return DownloadSummary(
        centres=len(records),
        reports_listed=len(reports),
        downloaded=len(downloads),
        already_stored=with_copy - len(downloads),
        downloaded_bytes=sum(report.size or 0 for report in downloads),
        failure=failure,
        blocked=blocked,
    )


def _reading_order(
    centres: Sequence[RegisteredCentre],
    by_hand: Path,
    stored: Mapping[str, Report],
    last_tries: Mapping[str, str],
) -> list[RegisteredCentre]:
    """Returns the centres in the order to read them.

    Those with a file saved by hand and not stored yet come first, then the
    ones never tried, then the ones tried longest ago. A failed read counts
    as a try, so a page that always fails goes last and does not keep the
    runs from the others.
    """
    # HIQA's file names start with the centre ID, some with leading zeroes. A
    # few start with another number, so the name is only a hint: such a centre
    # is read in its turn.
    waiting = {
        match.group(1)
        for path in by_hand.glob("*")
        if path.name not in stored
        and (match := re.match(r"0*(\d+)", path.name))
    }
    return sorted(
        centres,
        key=lambda centre: (
            centre.centre_id not in waiting,
            last_tries.get(centre.centre_id, ""),
        ),
    )


def _download_centre(
    centre: RegisteredCentre,
    fetcher: Fetcher,
    store: RawStore,
    stored: Mapping[str, Report],
    by_hand: Path,
    blocked: bool,
    now: Callable[[], datetime],
    sleep: Callable[[float], None],
    waits: Sequence[float],
) -> tuple[CentreRecord, tuple[Report, ...], bool]:
    """Returns the record, the new reports, and whether HIQA blocked.

    HIQA is asked for no report when it already blocked one in this run.
    """
    record = CentreRecord(
        centre_id=centre.centre_id,
        url=centre.url,
        fetched_at=_timestamp(now),
        page_sha256=None,
        reports=(),
        error=None,
    )
    try:
        body, page = _fetch(fetcher, centre.url, _read_page, sleep, waits)
    except _StopError as error:
        return (
            dataclasses.replace(record, error=str(error)),
            (),
            isinstance(error, _BlockedError),
        )
    record = dataclasses.replace(record, page_sha256=store.put(body))
    if page.centre_id != centre.centre_id:
        error = f"the page is for centre {page.centre_id}"
        return dataclasses.replace(record, error=error), (), False
    known = dict(stored)
    reports: list[Report] = []
    new: list[Report] = []
    ask_hiqa = not blocked
    for listed in page.reports:
        copy = known.get(listed.file_name)
        if copy is not None:
            report = dataclasses.replace(
                listed,
                sha256=copy.sha256,
                size=copy.size,
                fetched_at=copy.fetched_at,
            )
        elif (body := _saved_by_hand(by_hand, listed.file_name)) is not None:
            report = _with_copy(listed, body, store, now)
        elif ask_hiqa:
            report, blocked = _download_report(
                listed, fetcher, store, now, sleep, waits
            )
            ask_hiqa = report.error is None
        else:
            report = dataclasses.replace(listed, error=NOT_TRIED)
        if copy is None and report.error is None:
            new.append(report)
            known[report.file_name] = report
        reports.append(report)
    return (
        dataclasses.replace(record, reports=tuple(reports)),
        tuple(new),
        blocked,
    )


def _saved_by_hand(by_hand: Path, file_name: str) -> bytes | None:
    """Returns the PDF a person saved under the report's name, or None."""
    path = by_hand / file_name
    if not path.is_file():
        return None
    body = path.read_bytes()
    if not body.startswith(PDF_SIGNATURE):
        logger.warning("%s is not a PDF; the report is still missing", path)
        return None
    logger.info("%s taken in", path)
    return body


def _download_report(
    listed: Report,
    fetcher: Fetcher,
    store: RawStore,
    now: Callable[[], datetime],
    sleep: Callable[[float], None],
    waits: Sequence[float],
) -> tuple[Report, bool]:
    try:
        body = _fetch(fetcher, listed.url, _read_pdf, sleep, waits)
    except _StopError as error:
        return (
            dataclasses.replace(listed, error=str(error)),
            isinstance(error, _BlockedError),
        )
    return _with_copy(listed, body, store, now), False


def _with_copy(
    listed: Report, body: bytes, store: RawStore, now: Callable[[], datetime]
) -> Report:
    return dataclasses.replace(
        listed,
        sha256=store.put(body),
        size=len(body),
        fetched_at=_timestamp(now),
    )


def _timestamp(now: Callable[[], datetime]) -> str:
    return now().isoformat(timespec="seconds")


def _failure(record: CentreRecord) -> str | None:
    if record.error is not None:
        return f"centre {record.centre_id}: {record.error}"
    for report in record.reports:
        if report.error is not None:
            return (
                f"centre {record.centre_id}: {report.file_name}: {report.error}"
            )
    return None


def _fetch[T](
    fetcher: Fetcher,
    url: str,
    read: Callable[[FetchResult], T],
    sleep: Callable[[float], None],
    waits: Sequence[float],
) -> T:
    """Fetches the URL and reads the response, retrying temporary failures.

    Raises:
        _StopError: If a failure is not temporary, or is still there after
            the last wait.
    """
    problem = ""
    for attempt, wait in enumerate((*waits, None), start=1):
        try:
            return read(_ok_response(fetcher, url))
        except _TemporaryError as error:
            problem = str(error)
        if wait is None:
            break
        logger.warning(
            "%s: attempt %d failed (%s); retrying in %.0f s",
            url,
            attempt,
            problem,
            wait,
        )
        sleep(wait)
    # The waits are used up: HIQA is not answering, so the next run tries
    # again rather than the task reporting the pipeline as broken.
    raise _BlockedError(problem)


def _ok_response(fetcher: Fetcher, url: str) -> FetchResult:
    try:
        result = fetcher.fetch(url)
    except FetchError as error:
        raise _TemporaryError(f"fetch failed: {error}") from error
    if result.status == 200:
        return result
    if any(word in result.body.lower() for word in _VERIFICATION_WORDS):
        raise _BlockedError(f"browser verification page (HTTP {result.status})")
    if result.status == 429 or result.status >= 500:
        raise _TemporaryError(f"HTTP {result.status}")
    if 300 <= result.status < 400:
        raise _StopError(f"HTTP {result.status}: redirect not followed")
    raise _StopError(f"HTTP {result.status}")


def _read_page(result: FetchResult) -> tuple[bytes, CentrePage]:
    try:
        return result.body, parse_centre_page(result.body.decode("utf-8"))
    except (UnicodeDecodeError, CentrePageError) as error:
        raise _StopError(f"unreadable centre page ({error})") from error


def _read_pdf(result: FetchResult) -> bytes:
    if not result.body.startswith(PDF_SIGNATURE):
        content_type = result.content_type or "no content type"
        raise _StopError(f"not a PDF ({content_type})")
    return result.body

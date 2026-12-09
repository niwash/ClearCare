"""Add the regulatory requirements that loaded reports lack (CCARE-378).

Before CCARE-377 the parser dropped a regulatory requirement printed in
Section 2 with a blank risk rating or compliance date. A report is loaded once
(ADR-0013), and the pipeline may only add rows to the report tables, so this
command reads each loaded report's PDF again and adds the rows its stored
compliance plan lacks.
It is run once, by hand, as CONTRIBUTING.md describes:
python -m clearcare_pipeline.backfill_compliance_items [--dry-run]
"""

import argparse
import hashlib
import logging
import os
import sys
from collections import Counter
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from pathlib import Path

import psycopg
import pymupdf
from psycopg.rows import class_row

from clearcare_pipeline.exit_codes import EXIT_DONE, EXIT_FAILED, EXIT_RETRY
from clearcare_pipeline.ingest_reports.__main__ import (
    DEFAULT_FIELDS,
    DEFAULT_MAPPER,
)
from clearcare_pipeline.ingest_reports.database import (
    INSERT_ITEM,
    LOCK_KEY,
    Connection,
)
from clearcare_pipeline.ingest_reports.models import InspectionComplianceItem
from clearcare_pipeline.ingest_reports.run import parse_fields
from clearcare_pipeline.ingest_reports.transform import (
    TransformError,
    compliance_items,
)
from clearcare_pipeline.object_store import (
    ObjectStore,
    ObjectStoreError,
    S3ObjectStore,
)
from clearcare_pipeline.parser.fields import Report as ParsedReport
from clearcare_pipeline.pipeline_run import PipelineRun
from clearcare_pipeline.raw_store import FileSystemRawStore
from clearcare_pipeline.s3_settings import (
    S3Settings,
    SettingsError,
    make_s3_client,
)
from clearcare_pipeline.upload.data_dir import RAW_PREFIX

logger = logging.getLogger(__name__)

# How clearcare.pipeline_run spells each exit code (ADR-0022).
_OUTCOMES = {
    EXIT_DONE: "succeeded",
    EXIT_RETRY: "incomplete",
    EXIT_FAILED: "failed",
}

_LOADED = (
    "SELECT r.id, s.sha256, s.url FROM clearcare.inspection_report r"
    " JOIN clearcare.source_file s USING (source_file_id) ORDER BY r.id"
)
_STORED = (
    "SELECT regulation, requirement, judgment, risk_rating, date_to_comply"
    " FROM clearcare.inspection_compliance_item WHERE report_id = %s"
)


@dataclass(frozen=True)
class Summary:
    """What one run found in the loaded reports, and the rows it added."""

    complete: int
    repaired: int
    added: int
    mismatched: int
    unreadable: int


def backfill(
    connection: Connection, store: ObjectStore, *, dry_run: bool
) -> Summary:
    """Adds the rows each loaded report lacks; with dry_run, only logs them.

    A report with a stored row that its PDF no longer gives is left as it is:
    the pipeline cannot change or delete a row, and adding to that report
    could store one requirement read two ways. So is a report with a row to
    add whose compliance date is printed but is not a date; it is counted as
    unreadable.

    Raises:
        ObjectStoreError: If the bucket cannot be listed, or does not give a
            file it lists.
    """
    # Listed once, as the bucket restore does: a bucket that cannot be read
    # fails the run, while a file missing from it fails only its report.
    raw_files = store.existing_keys(RAW_PREFIX)
    complete = repaired = added = mismatched = unreadable = 0
    for report_id, sha256, url in connection.execute(_LOADED).fetchall():
        try:
            body = _read(store, raw_files, str(sha256))
            parsed = parse_fields(body, DEFAULT_MAPPER, DEFAULT_FIELDS)
            printed = compliance_items(parsed)
            count = _add_missing(
                connection,
                int(report_id),
                str(url),
                printed,
                _dates_not_read(parsed, printed),
                dry_run=dry_run,
            )
        except (TransformError, ValueError, pymupdf.FileDataError) as error:
            logger.error("report %s (%s): %s", report_id, url, error)
            unreadable += 1
            continue
        if count is None:
            mismatched += 1
        elif count:
            repaired += 1
            added += count
        else:
            complete += 1
    return Summary(complete, repaired, added, mismatched, unreadable)


def difference(
    stored: Sequence[InspectionComplianceItem],
    printed: Sequence[InspectionComplianceItem],
) -> tuple[list[InspectionComplianceItem], list[InspectionComplianceItem]]:
    """Returns the printed rows not stored, and the stored rows not printed.

    The table keeps no row number, so a row is known by its values alone, and
    a requirement printed twice is two rows. Order is left out: a row added
    later gets a later id than the rows printed below it.
    """
    left = Counter(stored)
    missing: list[InspectionComplianceItem] = []
    for item in printed:
        if left[item]:
            left[item] -= 1
        else:
            missing.append(item)
    return missing, list(left.elements())


def _read(store: ObjectStore, raw_files: frozenset[str], sha256: str) -> bytes:
    """Returns a report's PDF from the bucket, checked against its hash.

    Raises:
        ObjectStoreError: If the bucket does not give it.
        ValueError: If it is not in the bucket, or the bytes are not the file
            the hash names.
    """
    # The upload stage keeps a raw file at its path in the raw store.
    key = RAW_PREFIX + FileSystemRawStore(Path()).path_for(sha256).as_posix()
    if key not in raw_files:
        raise ValueError(f"raw file {sha256} is not in the bucket")
    body = store.get(key)
    if hashlib.sha256(body).hexdigest() != sha256:
        raise ValueError(f"raw file {sha256} does not match its hash")
    return body


def _dates_not_read(
    parsed: ParsedReport, printed: Sequence[InspectionComplianceItem]
) -> dict[InspectionComplianceItem, str]:
    """Returns the rows whose compliance date is printed but is not a date.

    The transform reads such a date as no date, as it reads a blank cell, and
    daily ingest stores it so. The rows this command adds are read with their
    blank cells in place (CCARE-377), so words where a date should be may be
    a cell read out of place, which someone should check against the PDF.
    """
    records = parsed.records.get("compliance_items", [])
    found: dict[InspectionComplianceItem, str] = {}
    # compliance_items makes one row of each record, in order.
    for record, item in zip(records, printed, strict=True):
        text = str(record.get("date_to_comply") or "").strip()
        if text and item.date_to_comply is None:
            found[item] = text
    return found


def _add_missing(
    connection: Connection,
    report_id: int,
    url: str,
    printed: Sequence[InspectionComplianceItem],
    dates_not_read: Mapping[InspectionComplianceItem, str],
    *,
    dry_run: bool,
) -> int | None:
    """Adds the printed rows the report lacks and returns how many.

    Returns None, adding nothing, if a stored row is not printed. The stored
    rows are read under the ingest's lock, in the transaction that adds to
    them, so a row another run added meanwhile is not added twice.

    Raises:
        ValueError: If a row to add has a compliance date that is printed but
            is not a date. Nothing is added to the report then.
    """
    inserted: list[int] = []
    with connection.transaction():
        if not dry_run:
            connection.execute("SELECT pg_advisory_xact_lock(%s)", (LOCK_KEY,))
        with connection.cursor(
            row_factory=class_row(InspectionComplianceItem)
        ) as cursor:
            stored = cursor.execute(_STORED, (report_id,)).fetchall()
        missing, not_printed = difference(stored, printed)
        for item in not_printed:
            logger.warning(
                "report %s (%s), %s: stored, but not read from the PDF now;"
                " the report is left as it is",
                report_id,
                url,
                item.regulation,
            )
        if not_printed:
            return None
        not_dates = [
            f"{item.regulation}: compliance date {dates_not_read[item]!r}"
            " is not a date"
            for item in missing
            if item in dates_not_read
        ]
        if not_dates:
            raise ValueError("; ".join(not_dates))
        if not dry_run:
            inserted = [
                _insert(connection, report_id, item) for item in missing
            ]
    # Logged once the transaction has committed, so that each id logged is of
    # a row that exists: a row found wrong later is deleted by its id.
    if dry_run:
        for item in missing:
            logger.info("report %s (%s): would add %r", report_id, url, item)
    else:
        for item, row_id in zip(missing, inserted, strict=True):
            logger.info(
                "report %s (%s): added as row %s: %r",
                report_id,
                url,
                row_id,
                item,
            )
    return len(missing)


def _insert(
    connection: Connection, report_id: int, item: InspectionComplianceItem
) -> int:
    """Inserts one row of a report's compliance plan and returns its id."""
    inserted = connection.execute(
        INSERT_ITEM + " RETURNING id",
        (
            report_id,
            item.regulation,
            item.requirement,
            item.judgment,
            item.risk_rating,
            item.date_to_comply,
        ),
    ).fetchone()
    if inserted is None:
        raise psycopg.ProgrammingError("the row was not inserted")
    return int(inserted[0])


def main(
    argv: Sequence[str] | None = None, store: ObjectStore | None = None
) -> int:
    """Adds the rows the loaded reports lack, or with --dry-run logs them.

    The database connection comes from libpq's environment variables, and the
    bucket from the CLEARCARE_S3_* variables unless a store is given. A run
    that writes takes the run lock and records itself as a scheduled run does
    (ADR-0022); a dry run writes nothing at all.
    """
    parser = argparse.ArgumentParser(
        description="Add the regulatory requirements loaded reports lack."
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="read and compare every report, but write nothing",
    )
    args = parser.parse_args(argv)
    logging.basicConfig(
        level=logging.INFO, format="%(levelname)s %(name)s: %(message)s"
    )
    try:
        bucket = store if store is not None else _bucket()
    except SettingsError as error:
        logger.error("%s", error)
        return EXIT_FAILED
    if args.dry_run:
        return _run(bucket, dry_run=True)
    try:
        run = PipelineRun.try_begin()
    except psycopg.Error as error:
        logger.error("cannot start a run: %s", error)
        return EXIT_FAILED
    if run is None:
        # Run by hand, so a run that added nothing must not look done.
        logger.warning(
            "another run or a migration holds the lock; nothing added"
        )
        return EXIT_RETRY
    code = EXIT_FAILED
    try:
        code = _run(bucket, dry_run=False)
    finally:
        detail = (
            f"backfill_compliance_items exited with status {code}"
            if code == EXIT_FAILED
            else None
        )
        run.finish(_OUTCOMES[code], code, detail)
        run.close()
    return code


def _bucket() -> ObjectStore:
    """Returns the raw bucket the CLEARCARE_S3_* variables name.

    Raises:
        SettingsError: If they do not describe a bucket.
    """
    settings = S3Settings.from_env(os.environ)
    return S3ObjectStore(make_s3_client(settings), settings.bucket)


def _run(store: ObjectStore, *, dry_run: bool) -> int:
    """Runs the backfill on a connection of its own; returns the exit code."""
    try:
        # autocommit: each report's rows are committed on their own.
        with psycopg.connect(autocommit=True) as connection:
            summary = backfill(connection, store, dry_run=dry_run)
    except (psycopg.Error, ObjectStoreError) as error:
        logger.error("%s", error)
        return EXIT_FAILED
    logger.info(
        "reports: %d checked, %d complete, %d %s with %d rows,"
        " %d mismatched, %d unreadable",
        summary.complete
        + summary.repaired
        + summary.mismatched
        + summary.unreadable,
        summary.complete,
        summary.repaired,
        "to repair" if dry_run else "repaired",
        summary.added,
        summary.mismatched,
        summary.unreadable,
    )
    if summary.mismatched or summary.unreadable:
        # They are logged one by one, and left for someone to look at.
        return EXIT_RETRY
    return EXIT_DONE


if __name__ == "__main__":
    sys.exit(main())

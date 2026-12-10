"""The regulatory requirements a loaded report lacks, and adding them once."""

import hashlib
import logging
import os
from collections.abc import Callable, Sequence
from dataclasses import replace
from datetime import date
from pathlib import Path

import pytest
from psycopg.rows import class_row

from clearcare_pipeline.backfill_compliance_items import (
    Summary,
    backfill,
    difference,
    main,
)
from clearcare_pipeline.exit_codes import EXIT_DONE, EXIT_FAILED, EXIT_RETRY
from clearcare_pipeline.ingest_reports.database import ReportWriter
from clearcare_pipeline.ingest_reports.models import (
    InspectionComplianceItem,
    InspectionReport,
)
from clearcare_pipeline.object_store import ObjectStoreError
from clearcare_pipeline.pipeline_run import PipelineRun
from tests.database import (
    PASSWORDS,
    PIPELINE,
    Connection,
    Database,
    migrated_database,
)
from tests.object_store_fakes import FakeObjectStore
from tests.report_fixtures import (
    PLAN_WITH_BLANK_CELLS,
    Rows,
    write_plan_with_blank_cells_pdf,
)

# The rows write_plan_with_blank_cells_pdf prints, as the transform reads them.
TRAINING = InspectionComplianceItem(
    regulation="Regulation 16(1)(a)",
    requirement="Staff receive appropriate training.",
    judgment="Not Compliant",
    risk_rating="Orange",
    date_to_comply=date(2026, 9, 1),
)
# The provider gave no compliance date.
PREMISES = InspectionComplianceItem(
    regulation="Regulation 17(2)",
    requirement="The premises suit the residents' needs.",
    judgment="Substantially Compliant",
    risk_rating="Yellow",
    date_to_comply=None,
)
# No risk rating is printed.
MANAGEMENT = InspectionComplianceItem(
    regulation="Regulation 23(c)",
    requirement="Management systems are in place.",
    judgment="Not Compliant",
    risk_rating=None,
    date_to_comply=date(2027, 2, 21),
)
# Split by the page break, with no risk rating before it.
FIRE_SAFETY = InspectionComplianceItem(
    regulation="Regulation 28(1)",
    requirement="Fire safety arrangements are kept under review.",
    judgment="Not Compliant",
    risk_rating="Orange",
    date_to_comply=date(2027, 6, 30),
)
MEDICINES = InspectionComplianceItem(
    regulation="Regulation 29(5)",
    requirement="Medicines are stored safely.",
    judgment="Substantially Compliant",
    risk_rating="Yellow",
    date_to_comply=date(2027, 3, 31),
)
PRINTED = [TRAINING, PREMISES, MANAGEMENT, FIRE_SAFETY, MEDICINES]
# The rows the parser kept before it read rows with a blank cell.
STORED_BEFORE = [TRAINING, MEDICINES]


def test_a_report_stored_whole_lacks_nothing() -> None:
    assert difference(PRINTED, PRINTED) == ([], [])


def test_the_rows_with_a_blank_cell_are_missing_in_printed_order() -> None:
    missing, not_printed = difference(STORED_BEFORE, PRINTED)

    assert missing == [PREMISES, MANAGEMENT, FIRE_SAFETY]
    assert not_printed == []


def test_a_requirement_printed_twice_and_stored_once_is_missing_once() -> None:
    assert difference([TRAINING], [TRAINING, TRAINING]) == ([TRAINING], [])


def test_rows_added_after_the_rows_printed_below_them_are_not_missing() -> None:
    # An added row gets a later id than the rows stored before it, so the
    # stored rows of a repaired report are not in printed order.
    repaired = [TRAINING, MEDICINES, PREMISES, MANAGEMENT, FIRE_SAFETY]

    assert difference(repaired, PRINTED) == ([], [])


def test_a_stored_row_the_report_does_not_print_is_reported() -> None:
    read_otherwise = replace(MEDICINES, requirement="Medicines are stored.")

    missing, not_printed = difference([TRAINING, read_otherwise], PRINTED)

    assert not_printed == [read_otherwise]
    assert missing == [PREMISES, MANAGEMENT, FIRE_SAFETY, MEDICINES]


def _plan(tmp_path: Path, rows: Rows = PLAN_WITH_BLANK_CELLS) -> bytes:
    path = tmp_path / "plan.pdf"
    write_plan_with_blank_cells_pdf(path, rows=rows)
    return path.read_bytes()


def _sha256(body: bytes) -> str:
    return hashlib.sha256(body).hexdigest()


def _key(sha256: str) -> str:
    # Where the upload stage puts a raw file in the bucket (ADR-0007).
    return f"raw/sha256/{sha256[:2]}/{sha256}"


def _load(
    connection: Connection,
    number: int,
    sha256: str,
    items: Sequence[InspectionComplianceItem],
) -> int:
    """Loads a report as the ingest did, with these rows, and returns its id."""
    connection.execute(
        "INSERT INTO clearcare.centre (centre_id) VALUES (%s)", (str(number),)
    )
    stored = connection.execute(
        "INSERT INTO clearcare.source_file (source, url, sha256, fetched_at)"
        " VALUES ('inspection-reports', %s, %s, now())"
        " RETURNING source_file_id",
        (f"https://example.test/{number}.pdf", sha256),
    ).fetchone()
    assert stored is not None
    report = InspectionReport(
        source_file_id=stored[0],
        centre_id=str(number),
        centre_code=f"OSV-{number:07d}",
        centre_name="Fern Valley Nursing Home",
        provider_name=None,
        address="Sample Street, Carlow",
        inspection_type=None,
        inspection_date=None,
        fieldwork_id=f"MON-{number}",
        residents=None,
        inspectors=(),
        regulations=(),
        compliance_items=tuple(items),
    )
    assert ReportWriter(connection, "test-version").write_batch([report]) == 1
    loaded = connection.execute(
        "SELECT id FROM clearcare.inspection_report WHERE source_file_id = %s",
        (stored[0],),
    ).fetchone()
    assert loaded is not None
    return loaded[0]


def _rows(
    connection: Connection, report_id: int
) -> list[InspectionComplianceItem]:
    with connection.cursor(
        row_factory=class_row(InspectionComplianceItem)
    ) as cursor:
        return cursor.execute(
            "SELECT regulation, requirement, judgment, risk_rating,"
            " date_to_comply FROM clearcare.inspection_compliance_item"
            " WHERE report_id = %s ORDER BY id",
            (report_id,),
        ).fetchall()


def _other_rows(connection: Connection) -> tuple[int, ...] | None:
    """Counts the rows of every table the backfill must leave alone."""
    return connection.execute(
        "SELECT"
        " (SELECT count(*) FROM clearcare.inspection_report),"
        " (SELECT count(*) FROM clearcare.inspection_inspector),"
        " (SELECT count(*) FROM clearcare.inspection_regulation),"
        " (SELECT count(*) FROM clearcare.inspection_report_text),"
        " (SELECT count(*) FROM clearcare.inspection_commitment),"
        " (SELECT count(*) FROM clearcare.alert_events),"
        " (SELECT count(*) FROM clearcare.pipeline_run)"
    ).fetchone()


@pytest.mark.database
def test_a_loaded_report_gets_the_rows_it_lacks_once(tmp_path: Path) -> None:
    body = _plan(tmp_path)
    store = FakeObjectStore({_key(_sha256(body)): body})
    with (
        migrated_database() as database,
        database.connect(PIPELINE) as connection,
    ):
        connection.autocommit = True
        repaired = _load(connection, 117, _sha256(body), STORED_BEFORE)
        whole = _load(connection, 118, _sha256(body), PRINTED)
        # Loading wrote an alert event, which the backfill must not repeat.
        before = _other_rows(connection)

        first = backfill(connection, store, dry_run=False)
        second = backfill(connection, store, dry_run=False)

        assert first == Summary(
            complete=1, repaired=1, added=3, mismatched=0, unreadable=0
        )
        assert second == Summary(
            complete=2, repaired=0, added=0, mismatched=0, unreadable=0
        )
        # The added rows follow the ones stored, in the order they are printed.
        assert _rows(connection, repaired) == [
            TRAINING,
            MEDICINES,
            PREMISES,
            MANAGEMENT,
            FIRE_SAFETY,
        ]
        assert _rows(connection, whole) == PRINTED
        assert _other_rows(connection) == before


class _WrittenMeanwhile(FakeObjectStore):
    """A bucket that lets another writer add rows while a report is read."""

    def __init__(self, objects: dict[str, bytes], write: Callable[[], None]):
        super().__init__(objects)
        self._write = write

    def get(self, key: str) -> bytes:
        self._write()
        return super().get(key)


@pytest.mark.database
def test_rows_another_writer_added_meanwhile_are_not_added_again(
    tmp_path: Path,
) -> None:
    body = _plan(tmp_path)
    with (
        migrated_database() as database,
        database.connect(PIPELINE) as connection,
        database.connect(PIPELINE) as other,
    ):
        connection.autocommit = True
        other.autocommit = True
        report = _load(connection, 117, _sha256(body), STORED_BEFORE)

        def add_the_missing_rows() -> None:
            other.cursor().executemany(
                "INSERT INTO clearcare.inspection_compliance_item"
                " (report_id, regulation, requirement, judgment, risk_rating,"
                " date_to_comply) VALUES (%s, %s, %s, %s, %s, %s)",
                [
                    (
                        report,
                        item.regulation,
                        item.requirement,
                        item.judgment,
                        item.risk_rating,
                        item.date_to_comply,
                    )
                    for item in (PREMISES, MANAGEMENT, FIRE_SAFETY)
                ],
            )

        store = _WrittenMeanwhile(
            {_key(_sha256(body)): body}, add_the_missing_rows
        )

        summary = backfill(connection, store, dry_run=False)

        assert summary == Summary(
            complete=1, repaired=0, added=0, mismatched=0, unreadable=0
        )
        assert len(_rows(connection, report)) == len(PRINTED)


# A row printed with words where its compliance date goes.
ONGOING = (
    "Regulation 23(c)",
    "Management systems are in place.",
    "Not Compliant",
    None,
    "Ongoing",
)


@pytest.mark.database
def test_a_row_to_add_whose_date_is_not_a_date_holds_its_report(
    tmp_path: Path, caplog: pytest.LogCaptureFixture
) -> None:
    body = _plan(tmp_path, (*PLAN_WITH_BLANK_CELLS[:2], ONGOING))
    store = FakeObjectStore({_key(_sha256(body)): body})
    # The transform reads the words as no date, as it reads a blank cell.
    management = replace(MANAGEMENT, date_to_comply=None)
    with (
        migrated_database() as database,
        database.connect(PIPELINE) as connection,
    ):
        connection.autocommit = True
        held = _load(connection, 117, _sha256(body), STORED_BEFORE)
        # A row stored like that already is not one to add.
        whole = _load(
            connection,
            118,
            _sha256(body),
            [TRAINING, PREMISES, management, FIRE_SAFETY, MEDICINES],
        )

        summary = backfill(connection, store, dry_run=False)

        assert summary == Summary(
            complete=1, repaired=0, added=0, mismatched=0, unreadable=1
        )
        assert _rows(connection, held) == STORED_BEFORE
        assert len(_rows(connection, whole)) == len(PRINTED)
    assert (
        f"report {held} (https://example.test/117.pdf):"
        " Regulation 23(c): compliance date 'Ongoing' is not a date"
    ) in caplog.text


class _SeenElsewhere(logging.Handler):
    """Notes how many of a report's rows another connection sees, each time
    the backfill logs a row it added."""

    def __init__(self, other: Connection, report_id: int) -> None:
        super().__init__()
        self._other = other
        self._report_id = report_id
        self.counts: list[int] = []

    def emit(self, record: logging.LogRecord) -> None:
        if "added as row" in record.getMessage():
            self.counts.append(len(_rows(self._other, self._report_id)))


@pytest.mark.database
def test_an_added_row_is_logged_once_it_is_committed(
    tmp_path: Path, caplog: pytest.LogCaptureFixture
) -> None:
    caplog.set_level(logging.INFO)
    body = _plan(tmp_path)
    store = FakeObjectStore({_key(_sha256(body)): body})
    with (
        migrated_database() as database,
        database.connect(PIPELINE) as connection,
        database.connect(PIPELINE) as other,
    ):
        connection.autocommit = True
        other.autocommit = True
        report = _load(connection, 117, _sha256(body), STORED_BEFORE)
        seen = _SeenElsewhere(other, report)
        logger = logging.getLogger(backfill.__module__)
        logger.addHandler(seen)
        try:
            backfill(connection, store, dry_run=False)
        finally:
            logger.removeHandler(seen)

        # A logged id is of a row anyone can see, so it can be acted on.
        assert seen.counts == [len(PRINTED)] * 3


class _Broken(FakeObjectStore):
    """A bucket whose client fails in a way nothing expects."""

    def existing_keys(self, prefix: str) -> frozenset[str]:
        raise RuntimeError(f"{prefix}: the client broke")


class _NotGiven(FakeObjectStore):
    """A bucket that lists a file but fails to give it, as S3 can."""

    def get(self, key: str) -> bytes:
        raise ObjectStoreError(f"{key}: InternalError")


class _Unlisted(FakeObjectStore):
    """A bucket the command cannot list, as with a wrong name or no access."""

    def existing_keys(self, prefix: str) -> frozenset[str]:
        raise ObjectStoreError(f"listing {prefix}: AccessDenied")


def _connect_main_to(
    monkeypatch: pytest.MonkeyPatch, database: Database
) -> None:
    """Points libpq, which main connects through, at the test database."""
    monkeypatch.setenv("PGHOST", database.host)
    monkeypatch.setenv("PGPORT", str(database.port))
    monkeypatch.setenv("PGDATABASE", "clearcare")
    monkeypatch.setenv("PGUSER", PIPELINE)
    monkeypatch.setenv("PGPASSWORD", PASSWORDS[PIPELINE])


def _runs(connection: Connection) -> list[tuple[object, ...]]:
    return connection.execute(
        "SELECT outcome, exit_code, detail FROM clearcare.pipeline_run"
        " ORDER BY id"
    ).fetchall()


@pytest.mark.database
def test_the_command_holds_the_run_lock_and_records_its_run(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    caplog.set_level(logging.INFO)
    body = _plan(tmp_path)
    store = FakeObjectStore({_key(_sha256(body)): body})
    with migrated_database() as database:
        _connect_main_to(monkeypatch, database)
        with database.connect(PIPELINE) as connection:
            connection.autocommit = True
            report = _load(connection, 117, _sha256(body), STORED_BEFORE)
            before = _other_rows(connection)

            # A dry run says what it would add, and writes nothing at all.
            assert main(["--dry-run"], store=store) == EXIT_DONE
            assert _rows(connection, report) == STORED_BEFORE
            assert _other_rows(connection) == before
            assert _runs(connection) == []
            # Each row with all five values, to check against the PDF.
            for item in (PREMISES, MANAGEMENT, FIRE_SAFETY):
                assert (
                    f"report {report} (https://example.test/117.pdf):"
                    f" would add {item!r}"
                ) in caplog.text
            assert (
                "reports: 1 checked, 0 complete, 1 to repair with 3 rows,"
                " 0 mismatched, 0 unreadable"
            ) in caplog.text

            # Run by hand while another run holds the lock, it does nothing,
            # and says so with its exit code.
            held = PipelineRun.try_begin()
            assert held is not None
            try:
                assert main([], store=store) == EXIT_RETRY
                assert len(_runs(connection)) == 1
            finally:
                held.finish("succeeded", EXIT_DONE, None)
                held.close()
            assert _rows(connection, report) == STORED_BEFORE

            assert main([], store=store) == EXIT_DONE
            assert len(_rows(connection, report)) == len(PRINTED)
            assert _runs(connection)[1:] == [("succeeded", EXIT_DONE, None)]


@pytest.mark.database
def test_a_run_that_fails_is_recorded_as_failed(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    body = _plan(tmp_path)
    failed = (
        "failed",
        EXIT_FAILED,
        "backfill_compliance_items exited with status 1",
    )
    with migrated_database() as database:
        _connect_main_to(monkeypatch, database)
        with database.connect(PIPELINE) as connection:
            connection.autocommit = True
            report = _load(connection, 117, _sha256(body), STORED_BEFORE)

            assert main([], store=_Unlisted()) == EXIT_FAILED
            # So does a file the bucket lists but does not give.
            listed = {_key(_sha256(body)): body}
            assert main([], store=_NotGiven(listed)) == EXIT_FAILED
            assert _runs(connection) == [failed, failed]

            # An error nothing expects still closes the run's row.
            with pytest.raises(RuntimeError):
                main([], store=_Broken())
            assert _runs(connection) == [failed, failed, failed]
            assert _rows(connection, report) == STORED_BEFORE


@pytest.mark.database
def test_reports_read_otherwise_or_unread_are_left_as_they_are(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    caplog.set_level(logging.INFO)
    body = _plan(tmp_path)
    no_object = "cd" * 32
    other_bytes = "ef" * 32
    store = FakeObjectStore(
        {_key(_sha256(body)): body, _key(other_bytes): body}
    )
    read_otherwise = replace(MEDICINES, requirement="Medicines are stored.")
    with migrated_database() as database:
        _connect_main_to(monkeypatch, database)
        with database.connect(PIPELINE) as connection:
            connection.autocommit = True
            mismatched = _load(
                connection, 117, _sha256(body), [TRAINING, read_otherwise]
            )
            missing = _load(connection, 118, no_object, STORED_BEFORE)
            altered = _load(connection, 119, other_bytes, STORED_BEFORE)
            repaired = _load(connection, 120, _sha256(body), STORED_BEFORE)

            assert main([], store=store) == EXIT_RETRY

            assert _rows(connection, mismatched) == [TRAINING, read_otherwise]
            assert _rows(connection, missing) == STORED_BEFORE
            assert _rows(connection, altered) == STORED_BEFORE
            # The others are still repaired.
            assert len(_rows(connection, repaired)) == len(PRINTED)
            assert _runs(connection) == [("incomplete", EXIT_RETRY, None)]
        assert (
            f"report {mismatched} (https://example.test/117.pdf),"
            " Regulation 29(5): stored, but not read from the PDF now"
        ) in caplog.text
        assert (
            f"report {missing} (https://example.test/118.pdf):"
            f" raw file {no_object} is not in the bucket"
        ) in caplog.text
        assert (
            f"report {altered} (https://example.test/119.pdf):"
            f" raw file {other_bytes} does not match its hash"
        ) in caplog.text
        assert (
            "reports: 4 checked, 0 complete, 1 repaired with 3 rows,"
            " 1 mismatched, 2 unreadable"
        ) in caplog.text


def test_without_the_bucket_settings_the_command_fails(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    for name in list(os.environ):
        if name.startswith("CLEARCARE_S3_"):
            monkeypatch.delenv(name)

    assert main([]) == EXIT_FAILED


@pytest.mark.parametrize("argv", [[], ["--dry-run"]], ids=["run", "dry-run"])
def test_a_database_it_cannot_reach_fails_the_command(
    argv: list[str], monkeypatch: pytest.MonkeyPatch
) -> None:
    # Nothing listens on port 1, so the connection is refused at once.
    monkeypatch.setenv("PGHOST", "127.0.0.1")
    monkeypatch.setenv("PGPORT", "1")

    assert main(argv, store=FakeObjectStore()) == EXIT_FAILED

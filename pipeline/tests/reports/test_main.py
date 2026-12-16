import json
from pathlib import Path

import pytest

from clearcare_pipeline.exit_codes import EXIT_RETRY
from clearcare_pipeline.raw_store import FileSystemRawStore
from clearcare_pipeline.reports.__main__ import main
from tests.reports.fakes import UNAVAILABLE, VERIFICATION, html, pdf
from tests.snapshots.fakes import FakeFetcher, no_sleep

PAGE = (Path(__file__).parent / "fixtures" / "centre-34.html").read_bytes()
ELM_HALL = (
    "https://www.hiqa.ie/areas-we-work/find-a-centre/elm-hall-nursing-home"
)
OTHER = "https://www.hiqa.ie/areas-we-work/find-a-centre/other-nursing-home"
ACLARE = "https://www.hiqa.ie/aclare"
REPORTS = "https://www.hiqa.ie/system/files/inspectionreports/34-elm-hall-"
REGISTER = (
    "Centre_ID,Centre_Title,County,URL\n"
    f"34,Elm Hall Nursing Home,Kildare,{ELM_HALL}\n"
    f"35,Other Nursing Home,Kildare,{OTHER}\n"
    f"1,Aclare House Nursing Home,Dublin,{ACLARE}\n"
).encode()


def _data_dir(tmp_path: Path) -> Path:
    sha256 = FileSystemRawStore(tmp_path / "raw").put(REGISTER)
    manifests = tmp_path / "manifests"
    manifests.mkdir()
    line = {
        "source": "older_persons_register",
        "url": "https://www.hiqa.ie/register.csv",
        "fetched_at": "2026-10-02T06:05:32+00:00",
        "sha256": sha256,
        "last_modified": None,
        "error": None,
    }
    (manifests / "register-snapshots.jsonl").write_text(json.dumps(line) + "\n")
    return tmp_path


def _page_without_reports(centre_id: str) -> bytes:
    return (
        '<div class="views-field views-field-field-centre-id">'
        f'<div class="field-content">{centre_id}</div></div>'
        '<div class="view view-display-id-centre_ir_block"></div>'
    ).encode()


def _elm_hall_fetcher() -> FakeFetcher:
    return FakeFetcher(
        {
            ELM_HALL: [html(PAGE)],
            REPORTS + "nursing-home-10-april-2026.pdf": [pdf(b"%PDF a")],
            REPORTS + "nursing-home-25-june-2025.pdf": [pdf(b"%PDF b")],
            REPORTS + "nursing-home-29-august-2024.pdf": [pdf(b"%PDF c")],
            REPORTS + "nursing-home-05-march-2024.pdf": [pdf(b"%PDF d")],
        }
    )


def test_limit_downloads_the_first_centres_of_the_county(
    tmp_path: Path,
) -> None:
    data_dir = _data_dir(tmp_path)
    fetcher = _elm_hall_fetcher()

    code = main(
        ["--data-dir", str(data_dir), "--county", "Kildare", "--limit", "1"],
        fetcher=fetcher,
        sleep=no_sleep,
    )

    manifest = data_dir / "manifests" / "inspection-reports.jsonl"
    assert code == 0
    assert OTHER not in fetcher.calls
    assert len(manifest.read_text().splitlines()) == 1


def test_without_county_downloads_every_centre_in_the_register(
    tmp_path: Path,
) -> None:
    fetcher = FakeFetcher(
        {
            ELM_HALL: [html(_page_without_reports("34"))],
            OTHER: [html(_page_without_reports("35"))],
            ACLARE: [html(_page_without_reports("1"))],
        }
    )

    code = main(
        ["--data-dir", str(_data_dir(tmp_path))],
        fetcher=fetcher,
        sleep=no_sleep,
    )

    assert code == 0
    assert fetcher.calls == [ELM_HALL, OTHER, ACLARE]


def test_failed_download_fails_the_run(tmp_path: Path) -> None:
    fetcher = FakeFetcher({ELM_HALL: [html(b"<html>Busy</html>")] * 3})

    code = main(
        ["--data-dir", str(_data_dir(tmp_path)), "--county", "Kildare"],
        fetcher=fetcher,
        sleep=no_sleep,
    )

    assert code == 1


def test_a_verification_page_is_retried_later(tmp_path: Path) -> None:
    fetcher = FakeFetcher({ELM_HALL: [VERIFICATION]})

    code = main(
        ["--data-dir", str(_data_dir(tmp_path)), "--county", "Kildare"],
        fetcher=fetcher,
        sleep=no_sleep,
    )

    assert code == EXIT_RETRY


def test_a_report_saved_by_hand_is_taken_in_after_a_blocked_one(
    tmp_path: Path,
) -> None:
    data_dir = _data_dir(tmp_path)
    (data_dir / "by-hand").mkdir()
    file_name = "34-elm-hall-nursing-home-29-august-2024.pdf"
    (data_dir / "by-hand" / file_name).write_bytes(b"%PDF by hand")
    fetcher = FakeFetcher(
        {
            ELM_HALL: [html(PAGE)],
            REPORTS + "nursing-home-10-april-2026.pdf": [VERIFICATION],
        }
    )

    code = main(
        ["--data-dir", str(data_dir), "--county", "Kildare", "--limit", "1"],
        fetcher=fetcher,
        sleep=no_sleep,
    )

    manifest = data_dir / "manifests" / "inspection-reports.jsonl"
    report = json.loads(manifest.read_text())["reports"][2]
    raw = FileSystemRawStore(data_dir / "raw")
    assert code == EXIT_RETRY
    assert report["file_name"] == file_name
    assert report["error"] is None
    assert report["size"] == len(b"%PDF by hand")
    assert report["fetched_at"] is not None
    assert raw.path_for(report["sha256"]).read_bytes() == b"%PDF by hand"


def test_hiqa_not_answering_is_retried_later(tmp_path: Path) -> None:
    fetcher = FakeFetcher({ELM_HALL: [UNAVAILABLE] * 3})

    code = main(
        ["--data-dir", str(_data_dir(tmp_path)), "--county", "Kildare"],
        fetcher=fetcher,
        sleep=no_sleep,
    )

    assert code == EXIT_RETRY


def test_county_without_centres_fails(tmp_path: Path) -> None:
    code = main(
        ["--data-dir", str(_data_dir(tmp_path)), "--county", "Atlantis"],
        fetcher=FakeFetcher({}),
        sleep=no_sleep,
    )

    assert code == 1


def test_missing_register_snapshot_fails(tmp_path: Path) -> None:
    code = main(
        ["--data-dir", str(tmp_path), "--county", "Dublin"],
        fetcher=FakeFetcher({}),
        sleep=no_sleep,
    )

    assert code == 1


@pytest.mark.parametrize("limit", ["0", "-3", "three"])
def test_limit_must_be_a_positive_number(tmp_path: Path, limit: str) -> None:
    with pytest.raises(SystemExit) as exit_info:
        main(
            [
                "--data-dir",
                str(tmp_path),
                "--county",
                "Dublin",
                "--limit",
                limit,
            ],
            fetcher=FakeFetcher({}),
            sleep=no_sleep,
        )

    assert exit_info.value.code == 2

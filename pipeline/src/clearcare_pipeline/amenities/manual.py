"""Extract amenities on demand from stored HIQA reports."""

from __future__ import annotations

import argparse
import json
import logging
import os
import sys
from importlib.util import find_spec
from pathlib import Path
from typing import TYPE_CHECKING, Any, cast

import psycopg

from clearcare_pipeline.amenities.catalogue import reports
from clearcare_pipeline.amenities.extractor import (
    EVIDENCE_LOG,
    MODELS,
    already_done,
    log,
    output_file,
    process_centre,
)

if TYPE_CHECKING:
    from anthropic import Anthropic
    from openai import OpenAI

MANIFEST_NAME = "inspection-reports.jsonl"


def latest_reports(manifest_path: Path) -> dict[str, dict[str, str]]:
    """Return the latest stored report of each centre, by centre ID.

    The manifest gets a line per centre every time the pipeline crawls, so a
    centre appears many times. Later lines win. Within a line, the report with
    the latest inspection date that has a stored PDF is used.
    """
    latest: dict[str, dict[str, str]] = {}
    with manifest_path.open(encoding="utf-8") as handle:
        for line in handle:
            if not line.strip():
                continue
            record: dict[str, Any] = json.loads(line)
            reports_on_line: list[dict[str, str]] = record.get("reports", [])
            stored = [
                report
                for report in reports_on_line
                if report.get("sha256") and not report.get("error")
            ]
            if stored:
                latest[str(record["centre_id"])] = max(
                    stored, key=lambda report: report["inspection_date"]
                )
    return latest


def database_reports() -> dict[str, dict[str, str]]:
    """Select the latest parsed report per centre using the API's ordering."""
    with psycopg.connect() as connection:
        return reports(connection)


def centre_ids_from_file(path: Path) -> list[str]:
    """Read centre IDs from a non-empty JSON list."""
    data: object = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, list) or not data:
        raise ValueError("expected a non-empty JSON list of centre IDs")
    items = cast(list[str | int | dict[str, str | int]], data)
    return [
        str(item["centre_id"] if isinstance(item, dict) else item)
        for item in items
    ]


def main() -> None:
    """Run manual extraction from the repository root."""
    if find_spec("dotenv") is not None:
        from dotenv import load_dotenv

        load_dotenv()
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s  %(levelname)-8s %(message)s",
        datefmt="%H:%M:%S",
    )
    parser = argparse.ArgumentParser(
        description="Extract amenities from the latest stored HIQA reports."
    )
    parser.add_argument(
        "--data-dir",
        type=Path,
        default=Path(os.environ.get("CLEARCARE_DATA_DIR", "data")),
        help="the pipeline's data directory "
        "(default: CLEARCARE_DATA_DIR or ./data)",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        help="where to write the JSON files (default: <data-dir>/amenities)",
    )
    parser.add_argument(
        "--centre-id",
        action="append",
        default=[],
        help="only this centre; can be given more than once",
    )
    parser.add_argument(
        "--centres-file",
        type=Path,
        help="only centres in this non-empty JSON list",
    )
    parser.add_argument(
        "--provider",
        choices=list(MODELS),
        default="anthropic",
        help="whose model reads the reports (default: anthropic)",
    )
    parser.add_argument(
        "--report-source",
        choices=["database", "manifest"],
        default="database",
        help="report catalogue (default: database via libpq)",
    )
    parser.add_argument(
        "--limit", type=int, help="maximum homes (positive integer)"
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="extract again even if the output file is up to date",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="list the report that would be used for each home, and stop",
    )
    args = parser.parse_args()
    if args.limit is not None and args.limit < 1:
        parser.error("--limit must be a positive integer")
    wanted = list(args.centre_id)
    if args.centres_file:
        try:
            wanted.extend(centre_ids_from_file(args.centres_file))
        except (OSError, ValueError, KeyError) as error:
            parser.error(f"--centres-file: {error}")

    manifest_path = args.data_dir / "manifests" / MANIFEST_NAME
    if args.report_source == "manifest" and not manifest_path.exists():
        log.error(
            "No manifest at %s. Run the pipeline's reports download first, "
            "or pass --data-dir.",
            manifest_path,
        )
        sys.exit(1)
    output_dir = args.output_dir or args.data_dir / "amenities"

    latest = (
        database_reports()
        if args.report_source == "database"
        else latest_reports(manifest_path)
    )
    if wanted:
        unknown = sorted(set(wanted) - set(latest))
        if unknown:
            log.warning("No stored report for centre IDs: %s", unknown)
        latest = {key: latest[key] for key in wanted if key in latest}
    centres = sorted(latest, key=int)
    if args.limit is not None:
        centres = centres[: args.limit]
    log.info("%d homes to consider.", len(centres))

    if args.dry_run:
        for centre_id in centres:
            report = latest[centre_id]
            done = already_done(
                output_file(output_dir, centre_id, report["sha256"]),
                report["sha256"],
            )
            print(
                f"{centre_id}\t{report['inspection_date']}\t{report['file_name']}"
                f"\t{'done' if done else 'to do'}"
            )
        return

    # Each client reads its key, ANTHROPIC_API_KEY or OPENAI_API_KEY, from the
    # environment or .env.
    client: Anthropic | OpenAI
    if args.provider == "anthropic":
        from anthropic import Anthropic

        client = Anthropic()
    else:
        from openai import OpenAI

        client = OpenAI()
    failed: list[str] = []
    items_kept = items_dropped = evidence_corrected = evidence_dropped = 0
    for centre_id in centres:
        check = process_centre(
            client,
            args.provider,
            centre_id,
            latest[centre_id],
            args.data_dir,
            output_dir,
            args.force,
        )
        if check is None:
            failed.append(centre_id)
            continue
        items_kept += check.items_kept
        items_dropped += check.items_dropped
        evidence_corrected += check.evidence_corrected
        evidence_dropped += check.evidence_dropped

    log.info(
        EVIDENCE_LOG,
        "Evidence check, all homes",
        items_kept,
        items_dropped,
        evidence_corrected,
        evidence_dropped,
    )
    log.info(
        "Done. %d succeeded, %d failed.",
        len(centres) - len(failed),
        len(failed),
    )
    if failed:
        log.warning("Failed centre IDs: %s", failed)
        sys.exit(1)


if __name__ == "__main__":
    main()

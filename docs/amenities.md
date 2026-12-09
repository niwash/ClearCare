# Amenities

The API serves report-derived amenities with their report ID, inspection date,
extractor version and model. The values are model output, not established fact.
Human gold-set evaluation remains separate. Design: [ADR-0021](adr/0021-amenities-read-from-reports.md).

## API versions

- `GET /centres/{centre_id}/amenities` keeps the v1 response. Explicit
  `?version=amenities-v1` does the same, including stored v0/v1 results.
- `GET /centres/{centre_id}/amenities?version=amenities-v2` returns four lists:
  care_types, room_types, activities and facilities. Each entry has an exact
  approved item and evidence objects with quote, page_start and page_end.
- Both use the existing centre_id/amenities envelope and report metadata.
  A centre with no data for the requested version returns amenities: null,
  without falling back to another version. An unknown centre gives 404;
  an unpublished register gives 503. An unsupported version gives 400.
- V2 omission means not confirmed, not absent. Page numbers include the cover
  and blank pages. Structural validation does not verify quote truth.
- Legacy flags remain true/false/null according to what the report states.
  Null does not mean absence. The default v1 fields are unchanged.

## Scheduled extraction

The scheduler runs `clearcare_pipeline.amenities` after report ingestion, text
extraction and commitment splitting, both at startup and after a reports crawl.
It is off unless `CLEARCARE_AMENITIES=on`. On AWS, `amenities_enabled` defaults
to false; enabling it and deploying the task is a separate rollout step.
The stage uses the task's existing `ANTHROPIC_API_KEY` secret.

To inspect work without a model call or database write:

```sh
python -m clearcare_pipeline.amenities --data-dir ./data --dry-run
```

For an authorized local run, set `CLEARCARE_AMENITIES=on` and run the same
command without `--dry-run`. The default limit is 20 reports per invocation;
use `--limit` to change it. Startup and a due reports crawl can each invoke it.
The stage stops after three consecutive extraction failures. SDK requests use
60-second timeouts and at most two SDK retries; the existing single retry for
invalid structured output is retained.

Selection uses each centre's latest parsed database report, then skips reports
already loaded at amenities-v2. It never chooses an older report just because
that report lacks amenities. No key or model client is needed when no work is
pending. Undated sources are logged and skipped.

Local outputs use `scheduled-amenities/amenities-v2/` under the data directory,
separate from manual outputs. With bucket settings configured, successful files
are saved under `amenities/scheduled/amenities-v2/<centre>/<hash>.json` before
loading. A later task reuses that archive if a load failed. The existing task
role already permits reads and writes in the raw bucket; bucket versioning
retains history. Corrupt or mismatched archive files fail visibly and are not
overwritten. In local runs without a bucket, keep the data directory between
retries. Stopping a task before its archive write can require another model call.

Each successful report is loaded transactionally through the existing v2 loader.
Failures never write successful empty results or replace existing rows. Missing
or unreadable PDFs, model refusals, truncation and rate limits leave work pending.
Failures or deferred work return exit code 3, recorded by the scheduler as an
incomplete run; database, storage, key or configuration errors return 1 and fail
the run. Correct the cause and rerun; there is no need to delete stored results.

The shared extractor is packaged in `pipeline/src/clearcare_pipeline/amenities/`.
The manual command uses it too. The prompt, model, PDF page numbering and evidence
rules are unchanged. Stored section text does not cover the full PDF, so the
amenities stage reads whole pages only for pending reports using the same
pdfplumber reader as the manual extractor. It does not copy the section parser
or add About-section storage. Production coverage checks and human evaluation
remain separate from scheduling.

## Manual extraction

Run the manual command from the repository root with `uv`. It reads stored
reports and writes JSON for testing. Loading those files is a separate step.
The pipeline project sets up Python 3.13. Its development dependencies enable
loading the root `.env` and using `--provider openai` for GPT-4o-mini. With an
installation made using `--no-dev`, set configuration in the environment.
Set `ANTHROPIC_API_KEY` for Claude Haiku 5.5 or `OPENAI_API_KEY` for GPT-4o-mini.

By default, the command selects each centre's latest parsed database report.
Configure standard libpq settings (`PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`,
and `PGPASSWORD` or a password file). Selection uses inspection date descending,
nulls last, then report ID ascending. Undated-only centres are logged and skipped.

```sh
uv run --project pipeline python -m clearcare_pipeline.amenities.manual --dry-run --limit 5
uv run --project pipeline python -m clearcare_pipeline.amenities.manual --report-source manifest --dry-run --centre-id 13
uv run --project pipeline python -m clearcare_pipeline.amenities.manual --centre-id 13
```

A dry-run lists the selected reports and checks for existing results without
calling a model. The last command runs extraction and can incur model charges.
Manifest mode reads `<data-dir>/manifests/inspection-reports.jsonl` and can
select a source the database has yet to ingest. Use the database catalogue for
results you intend to load. PDFs must be present in the content-addressed raw
store. The extractor checks the PDF against its recorded SHA-256 before sending
text to the model. The output records the returned model ID and a UTC timestamp.

- Repeat `--centre-id` or use `--centres-file` with a non-empty JSON list of IDs
  or objects containing `centre_id`. Use a positive `--limit` to cap the batch.
- `--data-dir` defaults to `CLEARCARE_DATA_DIR` or `./data`.
  `--output-dir` defaults to `<data-dir>/amenities`.
- Results go under `<output-dir>/amenities-v2/<centre_id>/<sha256>.json`.
  A valid result for the same report is reused. `--force` replaces that file
  atomically after successful extraction. V1 files and distinct hashes have
  separate paths.
- Each failed centre makes the command exit with status 1. Unreadable PDFs,
  refusals, incomplete responses, and invalid outputs preserve existing files.
  Reports over 200,000 characters fail and the model has an output budget of
  16,000 tokens. The extractor retries an invalid Claude response once.

### Manual evidence check

Before writing a result, the extractor looks for each quote on the cited pages,
on the pages immediately before and after, then throughout the report. It updates
the page numbers to where the quote was found. Matching accounts for case,
spacing, punctuation, ligatures, and the footer across a page break. Numeric
boundaries distinguish `2 single rooms` from `12 single rooms`. Quotes that
cannot be matched are logged and dropped, along with items left without evidence.

The [frozen v2 JSON schema](../pipeline/tests/fixtures/amenities-v2.schema.json)
records the file contract. The extractor and loader share the Python validator
for that contract, including category names, duplicate checks, and page bounds.
Pages count from the cover, including blank pages. The generation prompt expects
direct evidence of current provision and excludes future compliance-plan promises.

### Offline extractor checks

```sh
uv run --project pipeline pytest -o addopts= pipeline/tests/test_amenities_extractor.py
```

These tests use local fixtures and mocked providers to check the contract,
evidence, source metadata, and failure handling.

## Load manual outputs

Ingest the source reports into PostgreSQL and apply the Flyway migrations first.
From the repository root:

```sh
docker compose run --rm --build pipeline clearcare_pipeline.load_amenities --input /data/amenities/amenities-v2 --data-dir /data
```

The loader accepts recursive directories or one JSON list file. V2 loads need the exact original PDF in the raw store for
hash/page-bound checks and must match stored centre and PDF hash uniquely.
A differing inspection date is logged, rather than blocking an exact source
match. Original output files are retained; the API date comes from the matched
database report. Ambiguous matches fail the transaction instead of choosing
arbitrarily.
The entire load is transactional. Existing report/version rows are never replaced.

The extractor version names the prompt and the schema, not the model, so a run
with another model writes the same file paths and the same (report_id,
extractor_version) rows. To replace one model's results with another's, extract
with `--force`, which rewrites the output files, and load into a database that
has no amenities-v2 rows for those reports: the loader keeps existing rows, so
an administrator deletes the rows to replace first, for example
`DELETE FROM clearcare.report_amenities_v2 WHERE model LIKE 'gpt-%'`. The model
column on every row says which run it came from.

V2 files require a timezone-aware UTC extracted_at value. The legacy loader
keeps its existing optional timestamp and load-time fallback for files without
one. Existing database rows remain untouched.

Apply migrations through the normal Flyway process before loading v2. V12 adds
a separate v2 table and read-only API view; V11 and existing data are not reset.
Rebuild the API after code changes, then request v2 explicitly:

```sh
curl 'http://127.0.0.1:8080/centres/1/amenities?version=amenities-v2'
```

Both views choose the newest inspection report with matching data, with report
ID ascending for equal dates, then extraction time descending and insertion ID
descending. Version labels do not determine recency. A changed prompt or schema
requires a new extractor version; the model is recorded on every row. V0 was
truncated text, v1 was whole-report free lists/flags, and v2 uses the approved 93
categories and item-level evidence.

Unmatched inputs are reported and skipped; correct source identities and ingestion
before retrying rather than attaching evidence to another report.

## Historical v1 findings

- The first version cut each report to 12,000 characters and missed gardens
  and activities described later on. Some homes were missed (for example
  centres 7785 and 7793), and 13 homes came back with no outdoor space value.
- The three flags came back as only true or null in the 103 Dublin results.
  The prompt describes when to say true, and the model leaves the rest empty,
  so false has not appeared yet.
- `has_transport` first came back true for centre 5 (Annabeg) only because
  its report says the centre is served by the Luas, DART and local buses. The
  field description and the system prompt now say that public transport
  nearby does not count, and centre 5 comes back null.
- The earlier Dublin run (103 homes, on the first 12,000 characters) cost
  about 6 cents. Those results are loaded as `amenities-v0` and give way to
  later runs, because the API serves the newest.
- Of the 103 Dublin PDFs in that run, 97 matched the database's latest report
  for their centre by hash. Centres 7, 22, 183, 5590 and 5880 have a newer
  report in the database, and centre 5307 had a newer one locally.

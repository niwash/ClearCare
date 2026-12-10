# ClearCare

ClearCare is an interactive web application that makes HIQA nursing home inspection reports easier to
search, understand, track and compare. It collects the public inspection reports for
every nursing home in Ireland, reads the judgement given for each regulation, and shows
each home's compliance history in one place, with the inspector's own words and the
source report behind every judgement.

**Live site:** <https://clearcare.ie>

[![ClearCare walkthrough](https://img.youtube.com/vi/cJ_hi0J_wJ4/maxresdefault.jpg)](https://youtu.be/cJ_hi0J_wJ4)

ClearCare is an MSc group project at TU Dublin, built by Likun (Jake) Fang,
Twila Habab, Aswin Remesh, Niwash Acharya and Waseel Chopra between September and
December 2026.

## What ClearCare does

**Find a home**

- Search by name, town or county, and filter by distance, amenities and other
  preferences. The results can be shown as a list or on a map.
- Each county has its own page listing its homes.

**Understand a home**

- Each home has a page with an overview and four tabs:
  - **Inspection History:** every inspection report, with the judgement for each regulation
    and a link to the original HIQA PDF.
  - **Key Issues Found:** each finding the inspector recorded, and what the next
    inspection found for the same regulation.
  - **Nursing Home Responses:** what the provider committed to fix, and by when.
  - **What to Ask:** questions to raise on a visit, based on the home's own record.
- The page also shows registration changes, such as a new provider, a change in beds
  or new conditions, along with amenities read from the reports, Fair Deal prices, a
  map and a photo.

**Compare and keep track**

- Save homes and compare up to five of them side by side.
- With a free account, save a search and get email alerts when a new inspection report
  is published for a home, for a county, or anywhere in the country.

**Learn the system**

- Guides on getting long-term care, the Fair Deal scheme (with a cost-estimate calculator),
  reading an inspection report, and the Long-Term Care Checklist, which covers every step
  from the first talk to moving in.
- National figures on what happens after a home is found not compliant, a glossary,
  the regulations, and support services.
- An **Easier to read** setting, designed for older readers, with larger text, more
  spacing and stronger contrast.

## How it works

```
HIQA website ──► pipeline ──► PostgreSQL ──► API ──► website
HSE price lists   (Python)     (PostGIS)    (Spring   (Next.js)
Google Maps                                  Boot)
```

| Part | Folder | What it does | Built with |
| --- | --- | --- | --- |
| Pipeline | [`pipeline/`](pipeline/) | Downloads the HIQA register and inspection reports every day, and the HSE Fair Deal price lists every week. Parses each report into regulation-level judgements, inspector text and provider commitments. Detects register changes, geocodes homes, extracts amenities, and sends alert emails. | Python, uv |
| Database | [`db/`](db/) | Schema as versioned SQL migrations, applied by Flyway | PostgreSQL, PostGIS |
| API | [`api/`](api/) | Read-only JSON API for search, reports, findings, events, amenities and statistics, plus saved searches and alerts for signed-in users. Contract in [`api/openapi.yaml`](api/openapi.yaml). | Java, Spring Boot |
| Website | [`web/clearcare/`](web/clearcare/) | The public site | Next.js, React, TypeScript, Tailwind CSS |
| Infrastructure | [`infra/`](infra/) | AWS (ECS Fargate, RDS, S3, Cognito) defined in Terraform, plus the PostgreSQL roles | Terraform, Docker |

GitHub Actions checks every pull request, and merges to `main` deploy to AWS. Vercel
builds a preview of the site for each pull request.

## Data sources

- **HIQA:** the register of designated centres for older people, and the published
  inspection reports.
- **HSE:** the Fair Deal (Nursing Homes Support Scheme) Section 40 contract price lists.
- **Google Maps Platform:** geocoding, place photos and maps. Google's terms limit how
  long coordinates may be kept, so they are deleted after 30 days and refreshed
  ([ADR-0027](docs/adr/0027-google-coordinates-refreshed-every-23-days-and-deleted-at-30.md)).

## Running it locally

[CONTRIBUTING.md](CONTRIBUTING.md) covers the repository layout, running the database,
pipeline and API, the checks to run before opening a pull request, and the branch and
commit conventions. [web/clearcare/README.md](web/clearcare/README.md) covers running
the site.

## Project documentation

Find setup, architecture decisions, runbooks, design notes, and project records
in the [documentation index](docs/README.md).

## Licence

The source code is licensed under the [Apache License 2.0](LICENSE). See [NOTICE](NOTICE) for the attribution and for the material the licence does not cover: HIQA reports, HSE and other public sector documents, map data, Google Maps content, and the ClearCare name and logo.

Contributions are accepted under the same licence. See [CONTRIBUTING.md](CONTRIBUTING.md).

---

ClearCare is an independent student project, not affiliated with HIQA or the HSE. It
presents HIQA's published findings and does not rate or recommend nursing homes. Always
check the original report before relying on a judgement.

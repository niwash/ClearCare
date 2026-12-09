# Performance and quality testing report

This report records what was measured on ClearCare's API and web site, the numbers obtained, and what each number means for the service.

Date: 30 November 2026.

## How the tests were run

The API was tested against a copy of the production database restored into a local Postgres instance. The copy held 548 centres, 2,067 inspection reports and 28,055 judgments, with data current to 17 September 2026. Its statistics matched the live `/statistics/re-assessment` response exactly.

The API ran from the same image as production, capped to the production task size: 0.5 vCPU, 1 GB of memory, and a 512 MB Java heap. Its database connection pool was left at the default of 10 connections.

Load was generated with k6, using a browsing pattern: a search, a centre page, and sometimes the findings or statistics panels, with between one and three seconds of think time between actions.

The web site was built with Next.js and served locally against the same API. Browser tests used Playwright on Chromium, WebKit and Firefox. Lighthouse ran with its mobile preset.

## API response times

| Test | Load | p50 | p95 | p99 | Errors |
|---|---|---|---|---|---|
| Smoke | 1 user, 30 seconds | 28 ms | 169 ms | 174 ms | 0% |
| Load | 10 users, 5 minutes | 37 ms | 189 ms | 284 ms | 0% |
| Stress | ramp to 100 users | 73 ms | 535 ms | 815 ms | 0% |
| Spike | 2 to 100 users in 10 seconds | 270 ms | 727 ms | 952 ms | 0% |
| Soak | 15 users, 1 hour | 29 ms | 147 ms | 172 ms | 0% |
| Burst | 100 requests at once | 2.27 s | 3.96 s | 4.05 s | 0% |

The API handled every profile without a failed request. During the hour long soak it served 62,699 requests with flat memory use, from 380 MiB to 385 MiB.

A burst of 100 simultaneous requests took about four seconds to clear, because all of them queue behind a pool of 10 connections. Nothing failed, and the requests were served in about ten waves.

## Response time by route

Twenty samples per route, measured from an idle API.

| Route | p50 | p95 | Response size |
|---|---|---|---|
| `/centres?page_size=50&sort=name` | 133 ms | 141 ms | 44 KiB |
| `/centres?county=Dublin` | 34 ms | 49 ms | 19 KiB |
| `/centres/{id}` | 4 ms | 5 ms | 0.8 KiB |
| `/centres/{id}/findings` | 44 ms | 49 ms | 185 KiB |
| `/centres/{id}/reports` | 12 ms | 15 ms | 1 KiB |
| `/centres/{id}/amenities` | 3 ms | 4 ms | 0.04 KiB |
| `/reports/{id}` | 5 ms | 5 ms | 3 KiB |
| `/statistics/re-assessment` | 2 ms | 3 ms | 1 KiB |

Search is the slowest route and the one used on most page views.

## Where the search time goes

One search request runs three separate queries: the counts, the page of results, and the facet counts. Each of them rebuilds the same summary of all 548 centres, so the same work is done three times per request. Together they account for 140 to 170 ms of database time.

The database plans showed two specific costs:

- The summary is estimated at one row but returns 548, which makes the planner use a nested loop over every centre instead of a hash join.
- The contract price view is rebuilt once per centre. The plan reports 149,688 rows discarded by the join filter, and sorts 1,349 price rows 548 times in a single query.

Adding an index on `contract_price(centre_id)` made no difference. The planner did not use it, so the fix lies in how the view is evaluated rather than in a missing index.

## Query counts

The number of statements per request does not grow with the size of the response. At the time of testing, a search ran four statements whether it returned one centre or fifty, so there are no N+1 queries. The fourth is a one-row read of the register snapshot, which the response returns as its `register_snapshot` date, link and checksum. The other three are the counts, page and facet queries described above.

| Route | Statements |
|---|---|
| `/centres` (any page size) | 4 |
| `/centres/{id}` | 5 |
| `/centres/{id}/findings` | 5 |
| `/centres/{id}/reports` | 4 |
| `/centres/{id}/amenities` | 3 |
| `/reports/{id}` | 4 |

## Behaviour under database failure

With the database stopped for 30 seconds during continuous probing, the API did not return 503. Requests waited for a connection, and one surfaced as a 500. Service returned about 15 seconds after the database came back, while the pool rebuilt its connections.

Separately, when every query was made to wait while 12 clients called the API, 10 requests were served and 2 returned 500 after 30 seconds. The pool reported all ten connections active with more clients waiting, which is the expected behaviour of a fixed size pool.

## Production check

A single user for 30 seconds against `api.clearcare.ie` produced 32 requests, all successful, with no 5xx responses.

| Metric | Value |
|---|---|
| p50 | 169 ms |
| p95 | 413 ms |
| p99 | 789 ms |
| Search route average | 351 ms |
| Centre route average | 74 ms |

This is the only figure in this report measured on production, and it includes the network round trip from the test machine.

## Data coverage

| Field | Populated |
|---|---|
| Address, county, Eircode, occupancy, phone, HIQA link | 100% |
| Registration dates | 100% |
| Chief inspector note | 0.2% (1 centre) |
| At least one inspection report | 97.8% (536 of 548) |
| Amenities extracted | 97.6% (535) |
| Contract price in force | 96.4% (528) |

## Web performance

Lighthouse, mobile preset, one run per template.

| Template | Performance | Accessibility | Best practices | SEO | LCP | Total blocking time | CLS |
|---|---|---|---|---|---|---|---|
| Home | 89 | 100 | 100 | 100 | 3.7 s | 40 ms | 0 |
| Search | 92 | 100 | 100 | 100 | 3.4 s | 10 ms | 0.024 |
| County | 92 | 100 | 100 | 100 | 3.3 s | 10 ms | 0.016 |
| Centre | 90 | 100 | 100 | 100 | 3.6 s | 20 ms | 0 |
| National figures | 99 | 100 | 100 | 100 | 2.0 s | 10 ms | 0 |
| Compare | 94 | 100 | 100 | 69 | 3.1 s | 10 ms | 0 |
| Guide | 94 | 100 | 100 | 100 | 3.0 s | 10 ms | 0 |
| Calculator | 95 | 100 | 100 | 100 | 2.9 s | 10 ms | 0 |

The compare page scores lower on SEO because it is set not to be indexed, which is intended.

## JavaScript and page weight

Measured from the resources actually transferred, compressed.

| Template | JavaScript | All resources | HTML |
|---|---|---|---|
| Home | 187 KiB | 469 KiB | 36 KiB |
| Search | 238 KiB | 406 KiB | 25 KiB |
| County | 236 KiB | 402 KiB | 28 KiB |
| Centre | 190 KiB | 456 KiB | 34 KiB |
| National figures | 161 KiB | 348 KiB | 23 KiB |
| Compare | 162 KiB | 352 KiB | 14 KiB |
| Guide | 161 KiB | 376 KiB | 22 KiB |
| Calculator | 159 KiB | 321 KiB | 15 KiB |

Search and the county page carry about 75 KiB more JavaScript than the static pages.

## Accessibility

Automated checks ran on eight templates in three presentations: default, easier to read, and dark mode. That is 24 runs with axe-core against WCAG 2.0, 2.1 and 2.2 at levels A and AA.

All 24 runs passed with no critical or serious violations.

## Browser behaviour

These checks passed on every template unless stated.

- Keyboard only: the search box is reachable by tabbing, shows a visible focus ring, accepts text and submits with Enter. The display options menu opens with Enter, closes with Escape and returns focus to its button.
- Responsive layout: no horizontal scrolling at 320, 375, 768, 1024 or 1440 pixels.
- Console: no console errors, no page errors and no hydration warnings.
- End to end: a county page opens a centre, and the inspection history tab loads. Typing a town name shows suggestions, and Enter opens the results.
- Fair Deal calculator: a normal case produces a weekly contribution, and extreme values do not break the page.
- State: a shared search link restores its text, a reload keeps it, and the back button returns to the previous page.
- Print: a centre page prints to a PDF with the site navigation hidden.
- Cross browser: the suites also pass on WebKit and Firefox.
- Slow network: a centre page is ready in 2.7 seconds with 400 ms latency and 400 kbit/s.

## Map

The search page map renders with clustered pins. On the Dublin view it shows 8 clusters at the default zoom, each labelled with the number of homes, for example "26 nursing homes. Zoom in to see them." Clicking a cluster zooms in and regroups the pins.

If the visitor refuses location access, the page says "Location access is blocked." instead of failing silently.

## Authentication absent

With the Cognito settings removed, the account controls are hidden, the authentication routes return 503, and the alerts page still renders normally.

## Summary

The API returns every response successfully at every load tested, and the application is not CPU bound at 100 concurrent users. Time is dominated by database work, and one search request repeats the same expensive summary three times, which is the clearest optimisation available.

The web site scores 89 to 99 on Lighthouse performance, 100 on automated accessibility across all tested presentations and browsers, and has no console or layout errors on any template.

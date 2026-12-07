# Changes made after the Phase 2 user evaluation

**Created:** 07 December 2026\
**Modified:** 07 December 2026

This file lists each possible ticket from the Phase 2 interviews, what was changed in response, and the Jira ticket and git branch for each change. It covers the 12 participants in [Phase_2](Phase_2/), interviewed from 16 November to 3 December 2026. P2_12 raised no possible tickets.

## Summary

| Participants | Possible tickets | Done | Partly | Not doing (team decision) | Not taken up |
| --- | --- | --- | --- | --- | --- |
| 11 of 12 | 44 | 29 | 4 | 3 | 8 |

- **Done:** clearer wording across the site ("Support Services", "Maximum occupancy", "See HIQA inspection report", the home's tabs), a redesigned home page and search box, meanings shown when hovering over judgements and regulations, a glossary, Fair Deal made easier to find and explained more clearly, the display settings and sign-in under fewer header buttons, saving homes with a note that says where they are, a way back to the search results, street search, a place search that lists only the homes within a distance, plainer What to Ask questions, and where Compare's amenities were read from.
- **Partly done:** the Inspection History tab now shows each judgement's meaning and date on hover, and links the timeline to the grid, but its layout was not simplified (P2_7, P2_8). The price terms are explained in the glossary but not where they appear on a home's page or on Compare. A home with no price says "No price listed" on the search results, but still "Not available" on its page and on Compare.
- **Not doing (team decision):** "Substantially compliant" was not renamed to "Partially compliant". ClearCare keeps HIQA's term so the site matches HIQA's reports, and its meaning shows on hover and in the glossary. Light mode is not named on the dark mode button, which keeps one button with fewer words for the same function.
- **Not taken up:** the 8 points listed under [Not taken up](#not-taken-up).

Dates are when the pull request merged into `main`.

## Interviews and the site version used

Each interview used the site at a tagged commit, so a point can be read against what the participant saw.

| Participants | Date | Tag | Commit |
| --- | --- | --- | --- |
| P2_1 | 16 Nov | `phase2-evaluation-1` | `0761c49` |
| P2_2, P2_3, P2_4 | 18 Nov | `phase2-evaluation-2` | `e045135` |
| P2_5 | 22 Nov | `phase2-evaluation-3` | `f2d6b5d` |
| P2_6 | 25 Nov | `phase2-evaluation-4` | `b93d074` |
| P2_7, P2_8, P2_9, P2_10 | 28 Nov | `phase2-evaluation-5` | `c22517f` |
| P2_11, P2_12 | 3 Dec | `phase2-evaluation-8` | `f35f766` |

## Possible tickets and the changes made

### P2_1 (16 November)

| Possible ticket | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Make the entire accordion interactable, not just the indicators | On Compare, the whole section bar opens and closes the section | CCARE-258 | 18 Nov | Done |
| Reword "record" on the home page | The search box was reworded to "check what a nursing home offers". The home page now opens with "See what inspectors found at any nursing home in Ireland" (CCARE-327) | CCARE-258, CCARE-327 | 18 Nov, 5 Dec | Done |
| Reword "free beds" to "maximum occupancy" | "Maximum occupancy" on a home's page, on Compare and in its CSV | CCARE-258 | 18 Nov | Done |
| Emphasise dates for latest inspections | The overview shows the latest inspection's result clearly. The inspection timeline marks the latest inspection, with the report link beside its date | CCARE-258 | 18 Nov | Done |
| Rename "contacts" | Renamed "Support Services" | CCARE-258 | 18 Nov | Done |
| Emphasise the Nursing Homes Support Offices and their other purposes (e.g., Fair Deal) | The local offices now sit inside the Fair Deal section of Support Services, with a "Your county" picker in place of 17 accordions. The Fair Deal guide links to the picker | CCARE-258 | 18 Nov | Done |
| Redesign phone numbers on contacts | Each organisation shows its phone, email and website, one per line, with icons. Phone numbers open the dialler rather than calling | CCARE-258 | 18 Nov | Done |
| Change the placement of the HIQA centre ID on Compare | The centre ID row was removed from Compare | CCARE-258 | 18 Nov | Done |
| Redesign the home page | Redesigned search box, a HIQA banner with "What is HIQA?", and a new example card (CCARE-258). Later cut to the search, an example home, the six steps and the Fair Deal band (CCARE-327, which cites P2_1) | CCARE-258, CCARE-327 | 18 Nov, 5 Dec | Done |
| Redesign the search bar on the search page | A bigger search box on a light blue bar | CCARE-258 | 18 Nov | Done |

### P2_2 (18 November)

| Possible ticket | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Reword the folder tabs on a home's page | "What to look at first" renamed "Issues found", and "What happened next" renamed "How the home responded". Renamed again to "Repeating Issues" and "Nursing Home Responses" (CCARE-341) | CCARE-278, CCARE-341 | 20 Nov, 3 Dec | Done |
| Stronger emphasis on the number of compliant regulations | Each inspection row spells out its counts, e.g. "7 substantially compliant · 9 compliant". The compliant list is now "Regulations always found compliant: N" | CCARE-278 | 20 Nov | Done |
| Reword the report link to "See HIQA inspection report" | The timeline's link reads "See HIQA inspection report" | CCARE-278 | 20 Nov | Done |
| Rename "Substantially compliant" to "Partially compliant" | None. The team kept HIQA's term. Recorded in CCARE-318 and in the participant's notes | (CCARE-318) | – | Not doing (team decision) |

### P2_3 (18 November)

| Possible ticket | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Reword "None found in the report" | Names the report it was read from, e.g. "None found mentioned in the 12 March 2026 inspection report", on a home's page, on Compare and in its CSV | CCARE-278 | 20 Nov | Done |
| Make Fair Deal stand out more | A "Paying for nursing home care" band on the home page, and a note under a home's weekly cost that Fair Deal can help pay, with a link to the guide (CCARE-278). The header linked to the Fair Deal calculator (CCARE-318) | CCARE-278, CCARE-318 | 20 Nov, 26 Nov | Done |
| Make the Easier to read and dark mode toggles easier to find | Both moved under one "Display options" button, each with a line saying what it does | CCARE-318 | 26 Nov | Done |
| Explain the price terms on a home's page and on Compare | The glossary explains "Full weekly cost" ("Contract price", "Maximum contract price"). The terms are not explained where they appear on a home's page or on Compare | CCARE-283 | 23 Nov | Partly |
| Show a short explanation when hovering over unfamiliar terms | Hovering over or tapping a judgement or a regulation's name shows its meaning. A glossary of the terms participants stopped at, under Resources | CCARE-278, CCARE-283 | 20 Nov, 23 Nov | Done |

The 999 and 112 point is listed under [Not taken up](#not-taken-up).

### P2_4 (18 November)

| Possible ticket | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Hoverable meaning for the icons on the heatmap | Hovering over or tapping a judgement in the key shows its meaning, and each mark in the grid shows its judgement and date | CCARE-278 | 20 Nov | Done |
| Show a definition when hovering over a regulation | Hovering over or tapping a regulation's name shows what it covers, from HIQA's framework | CCARE-278 | 20 Nov | Done |
| Manual testing on the search (the participant's "South Dublin" search listed homes outside South Dublin) | A search from a place lists only the homes within a distance of it, nearest first: the smallest of 5, 10, 15, 25 and 50 km that holds at least five homes, with a select to change it. The heading says how many and how far, e.g. "6 nursing homes within 15 km of Blessington" | CCARE-342 | 2 Dec | Done |

### P2_5 (22 November)

| Possible ticket | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Rename "Substantially compliant" to "Partially compliant" | None. The team kept HIQA's term. Recorded in CCARE-318 and in the participant's notes | (CCARE-318) | – | Not doing (team decision) |

### P2_6 (25 November)

| Possible ticket | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Find homes by street name (e.g., "Finglas Road") | When the text is no town, county, Eircode or home's name, the search box asks Google for streets. "Finglas Road" lists the homes nearest it. Logged as GitHub issue #253 from this interview | CCARE-334 | 3 Dec | Done |
| Make "Add to shortlist" easier to tell apart from "Your shortlist" | "Add to shortlist" became the main, filled button on a home's page, and the header button became "Shortlist" with its count (CCARE-318). Later replaced by "Save home" with a heart (CCARE-329) | CCARE-318, CCARE-329 | 26 Nov, 30 Nov | Done |
| Reconsider the header layout | Easier to read and Dark mode moved under "Display options", and "Log in" and "Sign up" became one button (CCARE-318, with its subtask CCARE-317) | CCARE-318 | 26 Nov | Done |

The What to Ask point is listed under [Not taken up](#not-taken-up).

### P2_7 (28 November)

| Possible ticket | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Make the judgements clearer on the Inspection History tab, so they aren't misread or looked up in the original report | Hovering over or tapping a judgement in the key shows its meaning (CCARE-278, CCARE-283). Each mark in the grid shows its judgement and inspection date as soon as it is hovered over, focused or tapped, and the key sits directly above the grid and stays in view as it scrolls (CCARE-340). An inspection on the timeline marks its judgements in the grid when pressed | CCARE-278, CCARE-283, CCARE-340 | 20 Nov to 3 Dec | Partly |

### P2_8 (28 November)

| Possible ticket | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Make the Inspection History tab less of a lot to take in at first glance | The meanings are a hover away rather than in a separate key, and the timeline and the grid are linked (see P2_7). The tab's layout and the amount it shows were not changed | CCARE-278, CCARE-340 | 20 Nov, 3 Dec | Partly |

The care types point is listed under [Not taken up](#not-taken-up).

### P2_9 (28 November)

| Possible ticket | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Add a link back to the search results on a home's page | "← Back to results for Co. Laois" under the home's banner. It returns to the same search with its filters, at that home's card | CCARE-332 | 30 Nov | Done |
| Say why a home's price is "Not available", so it isn't read as free | The search result card says "No price listed" and "Ask the home" (the code cites P2_9). A home's page and Compare still say "Not available" with "Ask the home" | CCARE-329 | 30 Nov | Partly |
| Explain the regulation questions on What to Ask in plainer words | Each regulation's question was rewritten as one plain, open question a family would ask on a visit, from HIQA's guidance for inspectors. The tab lists the latest inspection's findings, each with its question (CCARE-343). Two more questions were added (CCARE-359) | CCARE-343, CCARE-359 | 2 Dec, 5 Dec | Done |

P2_9's other point is listed under [Not taken up](#not-taken-up).

### P2_10 (28 November)

| Possible ticket | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Make clear on Fair Deal Explained whether the value of the home goes to the HSE or to the nursing home | The nursing home loan section starts with the two ways to pay the part based on the home: to a private home directly or to the HSE for a public or voluntary home, or through the loan. Checked against the HSE's pages and application form | CCARE-325 | 30 Nov | Done |
| Make clear who carries out the care needs assessment | How to Apply says only a healthcare professional sent by the HSE can do it | CCARE-325 | 30 Nov | Done |
| Show an alert when a home has been added to the shortlist, and where the shortlist is | Saving a home shows a note with the home's name, how many are saved, and "View saved homes" | CCARE-329 | 30 Nov | Done |
| Name light mode too, so it's clear which one is on | None. The button keeps "Dark mode" with On or Off and a sun or moon icon: one button, with fewer words for the same function | – | – | Not doing (team decision) |

P2_10's other point is listed under [Not taken up](#not-taken-up).

### P2_11 (3 December)

| Possible ticket | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Make "Read by an AI tool" on Compare harder to miss, and show where each amenity was read from | The sentence is bold. Each item under "What the home offers" opens the report passages it was read from, with page numbers | CCARE-358 | 6 Dec | Done |

P2_11's other three points are listed under [Not taken up](#not-taken-up).

### Not taken up

| Participant | Possible ticket | Notes |
| --- | --- | --- |
| P2_3 | Reconsider the placement or wording of the 999 and 112 line on Support Services | The line is as CCARE-258 added it |
| P2_6 | Point to a home's What to Ask tab from the general "Questions to ask" guide | Left out to keep the guides simple, as it would add one more link between pages. The guide is now The Long-Term Care Checklist (CCARE-325) |
| P2_8 | Make each type of care hoverable on Compare, showing what it means | The glossary has the 18 care types (CCARE-283). On Compare, hovering over a care type now shows where the report mentions it (CCARE-358), not what it means |
| P2_9 | Explain what the judgement counts mean in the inspection history | No ticket names this point |
| P2_10 | Fix Compare, where a long home name runs into the next column | No ticket names this point. Not checked on the interviewer's laptop since |
| P2_11 | Explain what "Not compliant at the latest inspection: none" means on Compare | No ticket names this point |
| P2_11 | Explain the regulation numbers on Compare | No ticket names this point |
| P2_11 | Show when a home was established, or how old its building is | ClearCare's data doesn't include it. It would need research to find, and possibly several data sources to combine |

## Other changes the interviews led to

These were not in a participant's possible tickets, but the pull request or the code names the interview.

| Participant | What was seen | Change made | Ticket | Date |
| --- | --- | --- | --- | --- |
| P2_1 | Didn't know what HIQA is | A HIQA banner on the home page with "What is HIQA?" | CCARE-258 | 18 Nov |
| P2_1 | Expected a "contact us" | "Questions or comments? Email…" in the footer | CCARE-258 | 18 Nov |
| P2_1 | Went back through Home, as the navigation wasn't evident | The navigation stands out more, with an orange bar under the current page | CCARE-258 | 18 Nov |
| P2_1 | Pressed Easier to read when asked to turn on dark mode | The dark mode button says "Dark mode" with On or Off in words | CCARE-258 | 18 Nov |
| P2_1 | Unsure how many homes were on the shortlist | The shortlist moved into the header with its count | CCARE-258 | 18 Nov |
| P2_1 | Didn't know what to make of National Figures | A short intro saying what the figures show and what they mean for a family | CCARE-258 | 18 Nov |
| P2_5 | Had to search for a way to add a home to the shortlist | "Add to shortlist" became the main button on a home's page | CCARE-318 | 26 Nov |
| P2_5 | Expected Easier to read to simplify the wording | The line under Easier to read says what it changes | CCARE-318 | 26 Nov |
| P2_5 | Confused by "substantially compliant" | The home page's example card opens each judgement's meaning | CCARE-327 | 5 Dec |
| P2_6 | Moved the map out of Dublin and saw no homes before noticing the county filter | The search map draws the searched county's boundary | CCARE-319 | 26 Nov |

## Tickets and branches

Every change above was merged into `main` through a pull request from the branch below. The GitHub repository is connected to Jira: each branch name starts with its ticket key, so the branch, its commits and its pull request show on that ticket in Jira.

| Ticket | Branch | Pull request | Merged |
| --- | --- | --- | --- |
| CCARE-258 | `CCARE-258-address-p2-1-feedback-ux-ui` | #205 | 18 Nov |
| CCARE-278 | `CCARE-278-address-p2-2-4-feedback-ux-ui` | #220 | 20 Nov |
| CCARE-283 | `CCARE-283-glossary` | #232 | 23 Nov |
| CCARE-297 | `CCARE-297-visual-changes` | #242 | 25 Nov |
| CCARE-318 | `CCARE-318-address-p2-5-6-feedback-ux-ui` | #256 | 26 Nov |
| CCARE-319 | `CCARE-319-county-outline` | #257 | 26 Nov |
| CCARE-325 | `CCARE-325-guides-overhaul` | #264 | 30 Nov |
| CCARE-329 | `CCARE-329-shortlist-to-favorite` | #266 | 30 Nov |
| CCARE-332 | `CCARE-332-fix-breadcrumbing-and-redirects` | #267 | 30 Nov |
| CCARE-343 | `CCARE-343-PEUI-what-to-ask` | #272 | 2 Dec |
| CCARE-342 | `CCARE-342-PEUI-search-distance-api` | #273 | 2 Dec |
| CCARE-342 | `CCARE-342-PEUI-search-distance` | #274 | 2 Dec |
| CCARE-340 | `CCARE-340-PEUI-inspection-matrix` | #278 | 3 Dec |
| CCARE-341 | `CCARE-341-PEUI-home-tabs` | #279 | 3 Dec |
| CCARE-334 | `CCARE-334-PEUI-street-search` | #282 | 3 Dec |
| CCARE-327 | `CCARE-327-home-page-shorter` | #293 | 5 Dec |
| CCARE-359 | `CCARE-359-add-what-to-ask-questions` | #294 | 5 Dec |
| CCARE-327 | `CCARE-327-example-card-counts` | #298 | 6 Dec |
| CCARE-358 | `CCARE-358-hoverable-amenities-on-comparison` | #296 | 6 Dec |

## Changes made since, to the same features

- **Shortlist to saved homes (CCARE-329, 30 Nov):** the shortlist that CCARE-258 and CCARE-318 worked on was replaced by saved homes. "Add to shortlist" is now "Save home" with a heart, and any number of homes can be saved, with up to 5 compared. The header's "Shortlist 0/5" is now "♥ Saved homes" with the count. It took the place of the header's Fair Deal calculator link from CCARE-318. The calculator is still linked from Fair Deal Explained.
- **Inspection history key (CCARE-283, 23 Nov):** hovering over a judgement in the key shows the glossary's plain meaning, not HIQA's quoted definition from CCARE-278.
- **Addresses (CCARE-297, 25 Nov):** Support Services moved to `/support-services` and a home's tabs to named addresses. The old addresses redirect.
- **Home page (CCARE-327, 5 Dec):** CCARE-258's home page was cut to the search, an example home, the six steps of getting long-term care and the Fair Deal band from CCARE-278.

## Sources

- Interview notes: [Phase_2](Phase_2/), added in CCARE-257 (#217), CCARE-292 (#230), CCARE-315 (#254), CCARE-331 (#265) and CCARE-316 (#299).
- Pull request descriptions for each ticket above, and the Jira tickets.
- GitHub issue #253 (street search, from P2_6).
- The code on `main` at `c44c1af`, where the comments name the participant behind several changes.

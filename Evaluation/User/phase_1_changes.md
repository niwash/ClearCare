# Changes made after the Phase 1 user evaluation

**Created:** 06 December 2026\
**Modified:** 06 December 2026

This file lists each piece of Phase 1 feedback, what was changed in response, and the Jira ticket and git branch for each change. It covers the 8 participants in [phase_1_responses.md](Phase_1/phase_1_responses.md) and the project mentors' weekly feedback over the same period (21 October to 7 November 2026).

## Summary

| Source | Points raised | Done | Partly | Not taken up |
| --- | --- | --- | --- | --- |
| Participants | 10 | 7 | 1 | 2 |
| Mentors | 6 | 6 | 0 | 0 |

- **Done:** less text, softer wording about the HSE's financial assessment, Compare Homes, What to Ask and The Long-Term Care Checklist instead of an FAQ, amenity icons, "last checked" and "last updated" dates, and a printable visit checklist.
- **Partly done:** the mix of serif headings and sans serif body text was kept on purpose. Easier to read now uses the same heading font as the standard design.
- **Not taken up:** staff qualifications (not possible for legal reasons) and celebration services (no reliable data source; the "Social gatherings & celebrations" amenity filter partly covers it).

"Direct" means the change does what the participant asked for. Dates are when the pull request merged into `main`.

## Participant feedback and the changes made

| Participant | Feedback | Change made | Ticket | Date | Status | Match |
| --- | --- | --- | --- | --- | --- | --- |
| General User 1 | Too many font styles. The ClearCare name changes font in Easier to read | Serif headings with sans serif body text kept on purpose, to be watched in Phases 2 and 3. Easier to read uses the standard design's serif headings, so the header name keeps its font and only gets bigger. The logo shows the name in the heading font beside the house mark | CCARE-185, CCARE-232 | 5 Nov, 13 Nov | Partly | Direct |
| General User 2 (and mentors) | Too much text at once without Easier to read | Tighter spacing, smaller headings and shorter banners (CCARE-164). Fair Deal guide turned into accordions (CCARE-146). Shorter home page hero (CCARE-278). Fair Deal Explained cut to what the HSE booklet supports (CCARE-336). Home page cut to search, an example home and steps (CCARE-327) | CCARE-164, CCARE-146, CCARE-278, CCARE-336, CCARE-327 | 28 Oct to 5 Dec | Done | Direct |
| General User 2 | Show whether staff are qualified | None. Not possible for legal reasons | – | – | Not taken up | – |
| General User 4 | Add Frequently Asked Questions | Each home's What to Ask tab lists one question for each finding from its latest inspection, plus questions to ask any home. The Long-Term Care Checklist sets out the questions for each step | CCARE-298, CCARE-343, CCARE-359, CCARE-325, CCARE-338 | 25 Nov to 5 Dec | Done | Direct |
| General User 5 | "HSE checks your money" sounds scary | Reworded to "HSE assesses your money" in the family guide and both flowcharts (CCARE-208). That guide became The Process for Getting Long-Term Care (CCARE-325), where the step is now "Fair Deal Assessment": "The HSE looks at your income and what you own, and works out what you will pay each week towards your care" | CCARE-208, CCARE-325 | 5 Nov, 30 Nov | Done | Direct |
| General User 6 | Services to celebrate important dates | None. No reliable data source. The "Social gatherings & celebrations" amenity filter and icon partly cover it | (CCARE-163, CCARE-225) | – | Not taken up | – |
| General User 6 | Compare homes side by side, with HIQA summaries and links to the reports | Compare Homes: up to 5 homes side by side, with each home's latest inspection, results by regulation and links to its HIQA reports | CCARE-127, CCARE-189, CCARE-258, CCARE-339, CCARE-340 | 29 Oct to 3 Dec | Done | Direct |
| General User 6 | Say when the information was last updated | Each home's page says "Reports last checked on HIQA" with a date. The inspection timeline says "ClearCare last updated its data on" with a date | CCARE-212, CCARE-258 | 12 Nov, 18 Nov | Done | Direct |
| General User 6 | A practical checklist for visiting a home | The Long-Term Care Checklist can be ticked off and printed, with visit, Fair Deal and moving-in questions. Each home's What to Ask tab has one question for each finding from its latest inspection, and its Repeating Issues tab lists the regulations to read about first, in the inspector's own words | CCARE-325, CCARE-338, CCARE-298, CCARE-343, CCARE-207 | 6 Nov to 2 Dec | Done | Direct |
| General User 8 | Show amenities as icons, as Booking.com does | An icon beside each room type and each of the 35 activities, on a home's page and in Compare Homes. The text label stays beside each icon | CCARE-225 | 9 Nov | Done | Direct |

## Mentor feedback and the changes made

The mentors gave feedback at the weekly meetings (see [week_7.md](../../documentations/meetings/week_7.md)). Five of the six changes were live before 3 November.

| Mentor theme | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Too clinical, not enough warmth | Warmer, family-centred redesign: softer palette, gradient page tops, softer corners and welcoming photos on the home page | CCARE-179 | 30 Oct | Done |
| Too much text, feels cluttered | Raised by General User 2 too: see the participant table | CCARE-164, CCARE-146 | 28 Oct, 29 Oct | Done |
| Too much empty space on wide screens | Wider page column on large desktop screens | CCARE-190 | 2 Nov | Done |
| No clear user flow | A welcome tour for new visitors, also offered to returning visitors and dismissible for the rest of the visit | CCARE-164, CCARE-184 | 28 Oct, 2 Nov | Done |
| Is it legal to process public reports with an LLM? | HIQA's licence terms, GDPR and EU law researched. A privacy notice says how reports are processed and data is stored. The footer says ClearCare is independent and isn't affiliated with or endorsed by HIQA | CCARE-174, CCARE-139 | 29 Oct (research added 4 Dec) | Done |
| Inconsistent search results | Typing a county name applies the county filter in both search boxes. A letter O in an Eircode is read as zero, in the register and in searches | CCARE-219, CCARE-223, CCARE-224 | 8 Nov, 9 Nov | Done |

## Tickets and branches

Every change above was merged into `main` through a pull request from the branch below. The GitHub repository is connected to Jira: each branch name starts with its ticket key, so the branch, its commits and its pull request show on that ticket in Jira.

| Ticket | Branch | Pull request | Merged |
| --- | --- | --- | --- |
| CCARE-127 | `CCARE-127-comparison-grid-with-local-storage` | #120 | 29 Oct |
| CCARE-139 | `CCARE-139-hiqa-llm-legality` | #110 | 4 Dec |
| CCARE-146 | `CCARE-146-fair-deal-ui-overhaul` | #118 | 29 Oct |
| CCARE-163 | `CCARE-163-show-amenities` | #140 | 4 Nov |
| CCARE-164 | `CCARE-164-address-ui-feedback` | #105 | 28 Oct |
| CCARE-164 | `CCARE-164-welcome-tutorial` | #108 | 28 Oct |
| CCARE-174 | `CCARE-174-privacy-notice` | #112 | 29 Oct |
| CCARE-174 | `CCARE-174-contact-address` | #121 | 29 Oct |
| CCARE-179 | `CCARE-179-website-design-changes` | #122 | 30 Oct |
| CCARE-184 | `CCARE-184-visual-bug-fixes` | #126 | 2 Nov |
| CCARE-185 | `CCARE-185-clearcare-logo` | #151 | 5 Nov |
| CCARE-189 | `CCARE-189-comparison-grid-ux-ui` | #147 | 6 Nov |
| CCARE-190 | `CCARE-190-wider-view-for-desktops` | #129 | 2 Nov |
| CCARE-207 | `CCARE-207-inspection-findings-promise-trails` | #149 | 6 Nov |
| CCARE-208 | `CCARE-208-reword-check-money` | #152 | 5 Nov |
| CCARE-212 | `CCARE-212-centre-details-subpages` | #170 | 12 Nov |
| CCARE-219 | `CCARE-219-county-search` | #158 | 8 Nov |
| CCARE-223 | `CCARE-223-eircode-o` | #166 | 9 Nov |
| CCARE-224 | `CCARE-224-eircode-search` | #167 | 9 Nov |
| CCARE-225 | `CCARE-225-amenities-iconography` | #168 | 9 Nov |
| CCARE-232 | `CCARE-232-homepage-ux-ui` | #190 | 13 Nov |
| CCARE-258 | `CCARE-258-address-p2-1-feedback-ux-ui` | #205 | 18 Nov |
| CCARE-278 | `CCARE-278-address-p2-2-4-feedback-ux-ui` | #220 | 20 Nov |
| CCARE-298 | `CCARE-298-regulation-theme-icons` | #243 | 25 Nov |
| CCARE-325 | `CCARE-325-guides-overhaul` | #264 | 30 Nov |
| CCARE-327 | `CCARE-327-home-page-shorter` | #293 | 5 Dec |
| CCARE-336 | `CCARE-336-PEUI-fair-deal` | #271 | 2 Dec |
| CCARE-338 | `CCARE-338-PEUI-update-process-of-long-term-care-diagram-and-checklist` | #275 | 2 Dec |
| CCARE-339 | `CCARE-339-PEUI-compare-homes` | #277 | 3 Dec |
| CCARE-340 | `CCARE-340-PEUI-inspection-matrix` | #278 | 3 Dec |
| CCARE-343 | `CCARE-343-PEUI-what-to-ask` | #272 | 2 Dec |
| CCARE-359 | `CCARE-359-add-what-to-ask-questions` | #294 | 5 Dec |

## Changes made since, to the same features

Some Phase 1 changes were later reworked, mostly after Phase 2 testing. The tables above describe the site as it is on `main` today.

- **"What to look at first" tab.** Built in CCARE-207 from each home's promise trails. Renamed "Issues found" in CCARE-278, then "Repeating Issues" in CCARE-341.
- **Compare Homes.** Started as a shortlist of up to 3 homes (CCARE-127). Up to 5 since CCARE-189.
- **"Last updated" on the home page.** Added to the example home in CCARE-258 and removed when the home page was shortened in CCARE-327 (5 Dec). The date remains on each home's inspection timeline.
- **"Check a nursing home's record".** General User 2 praised this home page band. It became "Inspection reports from HIQA" in CCARE-258, after Phase 2 participants found the word "record" unclear.

## Sources

- Phase 1 responses: [Phase_1/phase_1_responses.md](Phase_1/phase_1_responses.md)
- ClearCare User Evaluation Report, Sections 1.1 and 2.4.1 and Figure 6 (themes from Phase 1 feedback and the team's response)
- Week 7 meeting minutes, 30 Oct 2026: [documentations/meetings/week_7.md](../../documentations/meetings/week_7.md)
- Easier to read design notes: [documentations/designs/easier-to-read-toggle.md](../../documentations/designs/easier-to-read-toggle.md)
- Pull requests and commits on `main`, 21 Oct to 6 Dec 2026, checked against the code at `f9d1449`

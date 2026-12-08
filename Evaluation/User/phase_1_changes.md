# Changes made after the Phase 1 user evaluation

**Created:** 06 December 2026\
**Modified:** 07 December 2026

This file lists each piece of Phase 1 feedback, what was changed in response, and the Jira ticket for each change. It covers the 8 participants in [phase_1_responses.md](Phase_1/phase_1_responses.md) and the project mentors' weekly feedback since the first meeting on Friday 18 September 2026, the day the repository was set up. The meeting notes don't record the date each piece of mentor feedback was given.

## Summary

| Source | Points raised | Done | Partly | Not taken up |
| --- | --- | --- | --- | --- |
| Participants | 10 | 7 | 1 | 2 |
| Mentors | 9 | 9 | 0 | 0 |

- **Done:** less text, softer wording about the HSE's financial assessment, Compare Homes, What to Ask and The Long-Term Care Checklist instead of an FAQ, amenity icons, "last checked" and "last updated" dates, and a printable visit checklist. For the mentors: a warmer design, a wider page, a welcome tour, legal research, search by place with a map and landmarks, the move to AWS, user accounts with saved searches and alerts, and rewritten guides.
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

The mentors gave feedback at the weekly meetings. The first six themes are from the ClearCare User Evaluation Report. The rest are recorded in the meeting notes for [week 6](../../documentations/meetings/week_6.md) and [week 8](../../documentations/meetings/week_8.md), or were confirmed by the team. The guides feedback was given during Phase 2, but is listed here because it came from the weekly mentor meetings, not from a Phase 2 participant.

| Mentor theme | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Too clinical, not enough warmth | Warmer, family-centred redesign: softer palette, gradient page tops, softer corners and welcoming photos on the home page | CCARE-179 | 30 Oct | Done |
| Too much text, feels cluttered | Raised by General User 2 too: see the participant table | CCARE-164, CCARE-146 | 28 Oct, 29 Oct | Done |
| Too much empty space on wide screens | Wider page column on large desktop screens | CCARE-190 | 2 Nov | Done |
| No clear user flow | A welcome tour for new visitors, also offered to returning visitors and dismissible for the rest of the visit | CCARE-164, CCARE-184 | 28 Oct, 2 Nov | Done |
| Is it legal to process public reports with an LLM? | HIQA's licence terms, GDPR and EU law researched. A privacy notice says how reports are processed and data is stored. The footer says ClearCare is independent and isn't affiliated with or endorsed by HIQA | CCARE-174, CCARE-139 | 29 Oct (research added 4 Dec) | Done |
| Inconsistent search results, and a search that doesn't fit how families search: a family may not search by county, and a nearer home can be in another county (weeks 6 and 8) | Typing a county name applies the county filter in both search boxes, and a letter O in an Eircode is read as zero (CCARE-219, CCARE-223, CCARE-224). Each home is geocoded, and a search from a place lists the nearest homes first (CCARE-221, CCARE-226, CCARE-228). Results show on a map, with one box for a name or a place (CCARE-229, CCARE-230). Picking a county's suggestion searches the county (CCARE-280). A town's search is measured from its landmark (CCARE-305, CCARE-320, CCARE-324, CCARE-322). A street can be searched (CCARE-334, GitHub issue #253). A place search lists the homes within a distance of it, whatever their county (CCARE-342) | CCARE-219, CCARE-223, CCARE-224, CCARE-221, CCARE-226, CCARE-228, CCARE-229, CCARE-230, CCARE-280, CCARE-305, CCARE-320, CCARE-324, CCARE-322, CCARE-334, CCARE-342 | 8 Nov to 3 Dec | Done |
| Re-evaluate the system architecture (week 6) | ClearCare moved from the shared OCI VM to AWS: the site and the API on ECS Fargate behind one load balancer, PostgreSQL on RDS, raw files in S3, and the pipeline as scheduled Fargate tasks, all set up with Terraform (part of CCARE-149) | CCARE-151, CCARE-155, CCARE-177 | 27 Oct to 30 Oct | Done |
| Make the site feel more personal, with user accounts (week 6) | Sign up, sign in and sign out with Amazon Cognito (CCARE-166, CCARE-167, CCARE-170, CCARE-178). A signed-in family's search filters are saved and open again on any device (CCARE-210). Email alerts for a home, a county or all homes when a new report is published (CCARE-264 to CCARE-271, CCARE-321). A profile menu and account pages (CCARE-354) | CCARE-166, CCARE-167, CCARE-170, CCARE-178, CCARE-210, CCARE-264 to CCARE-271, CCARE-321, CCARE-354 | 28 Oct to 4 Dec | Done |
| The guides are out of date, confusing and hard to understand (during Phase 2) | Each guide shows when its facts were last checked against its sources (CCARE-310). Six statements that differed from their sources were corrected (CCARE-314). All five guides were rewritten in plainer sections, with numbered citations and step trackers (CCARE-325). Fair Deal Explained was reworked from the HSE's booklet (CCARE-336), and the long-term care steps and checklist were updated (CCARE-338) | CCARE-310, CCARE-314, CCARE-325, CCARE-336, CCARE-338 | 25 Nov to 2 Dec | Done |

## Changes made since, to the same features

Some Phase 1 changes were later reworked, mostly after Phase 2 testing. The tables above describe the site as it is on `main` today.

- **"What to look at first" tab.** Built in CCARE-207 from each home's promise trails. Renamed "Issues found" in CCARE-278, then "Repeating Issues" in CCARE-341.
- **Compare Homes.** Started as a shortlist of up to 3 homes (CCARE-127). Up to 5 since CCARE-189.
- **"Last updated" on the home page.** Added to the example home in CCARE-258 and removed when the home page was shortened in CCARE-327 (5 Dec). The date remains on each home's inspection timeline.
- **"Check a nursing home's record".** General User 2 praised this home page band. It became "Inspection reports from HIQA" in CCARE-258, after Phase 2 participants found the word "record" unclear.

## Sources

- Phase 1 responses: [Phase_1/phase_1_responses.md](Phase_1/phase_1_responses.md)
- ClearCare User Evaluation Report, Sections 1.1 and 2.4.1 and Figure 6 (themes from Phase 1 feedback and the team's response)
- Meeting minutes with mentor feedback: [week 6](../../documentations/meetings/week_6.md) (23 Oct 2026) and [week 8](../../documentations/meetings/week_8.md) (6 Nov 2026)
- Easier to read design notes: [documentations/designs/easier-to-read-toggle.md](../../documentations/designs/easier-to-read-toggle.md)
- Pull requests and commits on `main`, 27 Oct to 6 Dec 2026, checked against the code at `f9d1449`

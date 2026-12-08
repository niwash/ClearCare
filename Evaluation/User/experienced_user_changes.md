# Changes made after the experienced user interview

**Created:** 08 December 2026\
**Modified:** 08 December 2026

This file lists the tasks the team set after the experienced user interview of 1 December 2026, what was changed for each, and its Jira ticket. The interview notes are in [experienced_user_1.md](Experienced_User/experienced_user_1.md).

## Summary

| Tasks | Done | Done differently | Partly | Future work |
| --- | --- | --- | --- | --- |
| 25 | 20 | 2 | 2 | 1 |

- **Done:** street search, the home's type on search cards, only the homes within a distance listed, the map pin named by the town, Compare's search button and column widths, the tabs reordered and renamed ("Issues found" became "Repeating Issues", to clear up the apparent inconsistency the participant found), the inspection grid's hover and key, Fair Deal Explained reworked from the HSE's booklet, the long-term care diagram and checklist, and the profile menu.
- **Done differently:** the county filter is not filled in from the place; instead, a place search lists the homes within a distance of it, whatever their county. What to Ask names HIQA's guidance as the source of its questions, rather than showing an information box.
- **Partly:** the map's zoom-out speed (Google's tiles set it, see CCARE-353), and questions for every regulation (seven regulations still have none).
- **Future work:** how to split, rename or repurpose the timeline within Inspection History, which holds both HSE and HIQA events (team decision).

Dates are when the pull request merged into `main`.

## Tasks and the changes made

### Search page

| Task | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Address issue #253 (street search) | When the text is no town, county, Eircode or home's name, the search box asks Google for streets, and lists the homes nearest the street | CCARE-334 | 3 Dec | Done |
| Show Private or Public/Voluntary on the search result cards | "Public" or "Private or voluntary" beside the price's label on each result, from the HSE's price lists. The map's own card doesn't show it | CCARE-347 | 4 Dec | Done |
| When zooming out, the map takes a few seconds to load | A vector map was tried and dropped, as it made the first map slower. The page now connects to Google's map hosts early. The rest of the time is Google's tiles, which the site may not keep or relay | CCARE-353 | 4 Dec | Partly |
| The drawn boundary doesn't limit the homes listed | A search from a place lists only the homes within a distance of it, nearest first: the smallest of 5, 10, 15, 25 and 50 km that holds at least five homes, with a select to change it | CCARE-342 | 2 Dec | Done |
| Name the landmarks by their place (GPO → Dublin City, Father Mathew Statue -> Cork City), but keep the landmark note on the results list | The pin on the map is labelled with the town ("Dublin City", "Cork City"). The line under the heading still names the landmark the distances are measured from | CCARE-348 | 3 Dec | Done |
| If no filter is used, all nursing homes are listed, even after picking a Google suggestion | Only the homes within a distance of the place are listed, and the heading says how many and how far, e.g. "6 nursing homes within 15 km of Blessington" | CCARE-342 | 2 Dec | Done |
| Fill in the county filter when a suggestion is picked (e.g., "Kells, County Meath" sets Meath) | The county stays a filter of its own. Filling it in from the place would have hidden one of the five nearest homes for 33 of the 115 landmark towns, so the distance limit does this job instead | CCARE-342 | 2 Dec | Done differently |
| Consider bordering counties: homes near the place but in another county | The distance limit lists the nearby homes whatever their county | CCARE-342 | 2 Dec | Done |

### Compare Homes

| Task | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Remove "Compare up to 3 more homes" and put "Search for other homes" somewhere else | The add-more panel is gone. "Search for other homes" sits beside "Clear saved homes", stays available with five homes selected, and returns to the last search with its filters | CCARE-339 | 3 Dec | Done |
| Let the homes fill the full width of the table, adjusting as more are added | The selected homes share the table's width evenly. Phones keep the card layout | CCARE-339 | 3 Dec | Done |

### Nursing home page

| Task | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Reorder and rename the tabs: Overview, Inspection History, Repeating Issues, Home Responses, What to Ask | The tabs are Overview, Inspection History, Repeating Issues, Nursing Home Responses and What to Ask, with the previous and next links in the same order. Old addresses still open the right tab | CCARE-341 | 3 Dec | Done |

### What to Ask

| Task | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Look into the questions for some regulations, in particular the Fire Precautions question about fire drills | The questions were rewritten for 25 regulations: one plain, open question each, from HIQA's guidance for inspectors, tested on whether a family would ask it on a visit and whether the answer helps them choose | CCARE-343 | 2 Dec | Done |
| Some regulations have questions and some don't | 25 regulations have a question. Regulations 4, 19, 21, 30, 31, 32 and 33 still have none (about 9% of findings at homes' latest inspections); their rows show the topic, judgement and date | CCARE-343 | 2 Dec | Partly |
| Make clear that these regulations are repeating issues | The participant saw what looked like an inconsistency between the inspection grid, What to Ask and "Issues found": the tab lists only regulations found not fully compliant more than once. It was renamed "Repeating Issues" to say so (CCARE-341). What to Ask now lists every finding of the latest inspection, each with its judgement and one question (CCARE-343) | CCARE-341, CCARE-343 | 2 Dec, 3 Dec | Done |
| If the questions are LLM-generated, add an information box like the amenities' one | The questions are fixed text, one per regulation, written from HIQA's guidance for inspectors. A line at the foot of the tab names that guidance as their source | CCARE-343 | 2 Dec | Done differently |

### Inspection History

| Task | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Make the grid's marks show their meaning on hover, as the regulations do, rather than the browser's slow tooltip | Hovering over, focusing or tapping a mark shows its judgement and inspection date straight away | CCARE-340 | 3 Dec | Done |
| Place the key so the grid can be understood straight away | The key sits directly above the grid, lines up with it, and stays in view as the grid scrolls sideways | CCARE-340 | 3 Dec | Done |

### Timeline within Inspection History (team decision)

| Task | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Decide how to split, rename or repurpose the timeline, which holds both HSE and HIQA events | None yet. Left for future work | – | – | Future work |

### Fair Deal

| Task | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Rework Fair Deal Explained, led by the interviewer | Based on the HSE's booklet, with each point cited to its page. "How Much Will You Pay?" renamed "Fair Deal Assessment", with the HSE's worked examples. The 3-year cap shown as a single and couple table. The nursing home loan cut to what it is and to talk to a solicitor first. How to Apply starts with getting advice, uses the booklet's checklist, drops the financial assessment step and ends with the outcome, including appeals. An accountant added to Useful Contacts. A card links to the booklet | CCARE-336 | 2 Dec | Done |

### The Process for Getting Long-Term Care

| Task | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Rework the diagram | After "Discuss preferences", the diagram splits into two paths that run at the same time, "Fair Deal can take some time" and "Meanwhile, find a home", which join at "Read and sign the contract", then Move in | CCARE-338 | 2 Dec | Done |

### The Long-Term Care Checklist

| Task | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Add more questions for the Fair Deal Assessment | Questions on what documents to send and how the weekly contribution is worked out, from the HSE's booklet | CCARE-338 | 2 Dec | Done |
| Add Move in questions such as personal belongings, décor, scheduling visits and activities | Questions on what to bring from home, decorating the room, planning visits, and who to talk to about a concern | CCARE-338 | 2 Dec | Done |
| Fix the visual bug on the interviewer's laptop | "Print checklist" lines up again: a hidden "Clear all answers" button was in front of it | CCARE-338 | 2 Dec | Done |

### Top header and account settings

| Task | Change made | Ticket | Date | Status |
| --- | --- | --- | --- | --- |
| Remove the accessibility figure and the sun icon beside Display options | Display options is words only | CCARE-354 | 4 Dec | Done |
| When logged in, a profile icon with Saved preferences, Alerts, Log out and Change password | A profile menu with those four items, and a Change password page | CCARE-354 | 4 Dec | Done |

## Other changes the interview led to

These were not in the task list, but the ticket or pull request names the interview.

| What the participant said | Change made | Ticket | Date |
| --- | --- | --- | --- |
| A small map on the Overview tab would make the site look more complete | A map across the top of a home's overview, with "Show homes nearby" and the three nearest homes beside it | CCARE-337 | 2 Dec |
| A lot of scrolling on the home page | The home page cut to the search, an example home, the six steps of getting long-term care and the Fair Deal band | CCARE-327 | 5 Dec |
| Wished What to Ask had "How long is the waiting list" and "How many beds are kept for the HSE" | Both added under "Good to ask any home" | CCARE-359 | 5 Dec |

## Sources

- Interview notes: [experienced_user_1.md](Experienced_User/experienced_user_1.md)
- The team's task list after the interview
- The Jira tickets and pull request descriptions above

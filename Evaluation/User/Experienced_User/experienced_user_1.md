# ClearCare Experienced User Interview Notes

## Interview details

| Field                        | Value                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------ |
| Participant                  | Experienced user, first interviewed on 10 October 2026 as a potential end user |
| Age group                    | 50-64                                                                          |
| Date                         | 01/12/2026                                                                     |
| Time                         | 1 hour 40 minutes                                                              |
| Session type                 | In person (on-site)                                                            |
| Device used                  | Computer (laptop on a mobile hotspot)                                          |
| Recorded                     | No                                                                             |
| Transcribed                  | Yes (from notes)                                                               |
| Interviewer(s)               | C20361521 - Twila Habab                                                        |
| Relationship to the decision | For a family member                              |
| Experience of the process    | Involved in the decision                                                       |
| GitHub Repository Tag        | Experienced-User-Evaluation                                                    |
| GitHub Commit                | 7cfecde                                                                        |

The participant gave consent to be contacted again on the form they signed at the 10 October interview.

## 1. Welcome, consent and think-aloud

The participant is informed of what the website is, the purpose of the interview, their right to pause or stop at any time, that if they make a mistake it's the website's issue and not theirs, and consent is asked for taking notes. The interviewer explained that the session would consist of tasks such as searching for nursing homes, comparing them, and reading through Fair Deal and the guides, and would close with open-ended questions.

Unlike the Phase 2 interviews, this session was not a fixed list of tasks. The participant went through the site page by page and commented as they went, drawing on their own experience of choosing a nursing home.

## 2. Walkthrough of the website

### Home page

**Observations**

1. The participant scrolled through the home page and noted that there is a lot of scrolling until you get to the bottom of the page. They asked if all the current content has to be displayed.
2. The participant noted that the Fair Deal band repeats the second card of the "What you can do on ClearCare" section.
3. The participant noted that the titles of the "What you can do on ClearCare" cards should be closer to the navigation bar items at the top.

### Searching for homes

**Observations**

1. The participant searched for nursing homes in two locations.
2. When searching for a place in the chosen county and picking one of the suggestions, the county filter isn't filled in automatically. For county towns, they expected the county filter to be set to their county.
3. When choosing a suggestion (e.g., "Drogheda, County Louth"), all nursing homes still appear in the results. Past the red line is County Dublin, so people exploring with the map may get confused and wander into neighbouring counties.
4. The landmarks on the map work well, but could be named by the place searched rather than the landmark itself (e.g., GPO → Dublin City).
5. The boundary drawn around the county or town doesn't limit the homes listed: homes outside the line are still shown.
6. When zooming out, the map takes a few seconds to load.

**Interviewer notes**

- The laptop used for the interview was on a mobile hotspot. The lag may come from the slow connection: on the interviewer's work machine it isn't noticeable.
- From the discussion of public and private homes and their prices, reconsider showing the home's type in the search results.

### Comparing homes

**Observations**

1. The participant used the comparison page well.
2. They suggested spreading the information out more when only a few homes are being compared.

### A nursing home's page

**Observations**

1. The participant found what looked like inconsistencies between the Inspection History grid and Issues Found: "There seems to be inconsistencies within the Inspection History compliance matrix/status grid and the Issues Found. For example, with nursing home `[redacted]`, they were not compliant based on the grid, but only 'one issue' was found (also see `[redacted]`)."
2. The participant discussed the order of the tabs. The order suggested in the session: Overview, Inspection History, Issues Found, How the Home Responded, What to Ask.
3. "How the home responded" could be reworded as "Nursing Home Responses".

**Interviewer notes**

- The difference is deliberate: Issues Found only lists regulations judged substantially compliant or not compliant more than once. Regulations judged compliant or not assessed beforehand are left out. "Repeating Issues" would describe this better than "Issues found". The same applies to the What to Ask tab.

### Inspection History

**Observations**

1. On first landing, the participant was a bit confused and took a minute to get their bearings.
2. The participant suggested putting the key closer to the grid: the key is left-aligned and the grid is right-aligned.
3. The marks on the grid could show more on hover, in a pop-up box. The browser's own tooltip is slow to appear.
4. Check whether "Regulations always found compliant" needs to be a drop-down, and its wording.

**Interviewer notes**

- Although the participant took a minute to get their bearings, they understood and used the grid well, comparing it with the other tabs. This is how they found the visual issues that led to the apparent inconsistencies above.

**Quotes**

- "I'm a bit confused." [on first landing]
- "Takes a minute to get my bearings."
- "Connect the dots."

### What to Ask

**Observations**

1. As with Issues Found, the tab should make clear that these regulations have repeatedly been judged not compliant or substantially compliant, so the question is when they will be fixed.
2. The participant asked how the questions are made, and questioned how useful and relevant they are. In particular, the Fire Precautions question asks how often fire drills are held, including at night, which isn't ideal for elderly residents.

**Quotes**

- "Are the questions here LLM generated?"

### Timeline within Inspection History

**Observations**

1. The timeline under the "Inspection history" heading mixes events from two sources: the price and registration entries come from the HSE, and the inspections come from HIQA. The heading doesn't cover the HSE entries.

### Fair Deal Explained

**Observations**

1. The participant noticed the orange information box and felt its content was "too short". Check the HSE's paragraph for it.
2. Reconsider the design of the accordions ("Show" and "Hide").
3. Add an accountant to the contacts section of the page.
4. The section heading "How much will you pay" is dangerous wording, and should be "Fair Deal Assessment".
5. The "Important" note should say "before **the** approval date".

**How to Apply: step by step**

1. Make the second step "Complete Application Form":
   - consult tax advisors, solicitors, accountants, etc.;
   - show screenshots and refer to the booklet's checklist;
   - **then** send it to the Nursing Homes Support Office.
2. Remove the "Financial assessment" step.
3. Add a note at the bottom: "Fair Deal can take weeks to complete, start looking early/selecting a nursing home." Also say what happens if the application isn't approved.
4. The outcome of the Fair Deal Assessment: acceptance or appeal.

**The 3-Year Cap**

1. The two percentage cards (22.5% for a single person, 11.25% for a couple) are scary and could be less prominent. Make it explicit whether each figure is for a single person or a couple.

**Nursing Home Loan**

1. The participant asked whether the loan should be its own section, as solicitors and other advisors are needed for it.
2. Double-check "If you sell your home while in care".
3. Rename or remove "The nursing home loan (*see above*)".
4. Remove the "This is not a commercial bank loan" box.
5. "Take the nursing home loan" should read "**If** you take the nursing home loan".

**Interviewer notes**

- Give the loan less detail, as expert advice is needed: only mention it. One suggestion was to keep only the 3-year cap, with a note at the bottom to consult an advisor, accountant, solicitor, etc.

**Other advice on the Fair Deal page**

- Keep it short and straight to the point.
- Take a leaf from other websites, how they explained Fair Deal.
- The goal should be a high-level guide.
- CPI?
- Important: make sure the examples are the HSE's.
- Show the booklet.

### The Process for Getting Long-Term Care

**Observations**

1. The participant sketched how the process ideally should be: discuss nursing home preferences first, then Fair Deal and searching for homes as two paths, comparing the homes' terms of service, then reading and signing the contract (and who signs it), then long-term care in the home.

### The Long-Term Care Checklist

**Observations**

1. The Fair Deal Assessment step has only one question.
2. The Move in step has only one question. Add questions about personal belongings, décor, scheduling visits and activities.
3. Check the wording.
4. A visual bug on the interviewer's laptop: "Print checklist" sat away from the left edge of the text above it.

**Quotes**

- "Only one? Also check the wording."
- "Personal belongings, décor, scheduling, visits…"

## 3. Open-ended questions

### Likes

- "Search and compare."
- "The order of the tabs needs adjusting, but they're interesting."
- "The grid is interesting. Could it expand when there are more than 3 inspection reports?"
- "It could be more interesting with information on hover in the grid."
- "Teasing me to know more and click things."

### Dislikes

- Text heavy.
- "There's a lot in it."

### Suggestions

- All discussed above.
- Reconsider the font sizes.
- Check the homes' provider contacts (Director of Nursing and/or Assistant Director of Nursing).

### Comparing the site with what really happened

**Q:** "If you'd had even a day or two, would this site have helped you choose?"

"It might speed up the process a bit more. Having it all together is useful, the integration of the text and icons, rather than having to go through the reports that are usually 20-30 pages."

### Accuracy and trust

**Q:** "Would you trust the website's summary?"

"Some trust, there were inconsistencies with the issues mentioned before [see section A Nursing Home's Page]."

**Q:** "Is it clear the website is independent and not run by HIQA or the HSE?"

"Clear of independence."

**Q:** "Does it matter to you that the inspection summaries and amenities are extracted by an AI?"

"I think most people wouldn't care if it's AI, so it's important what you present is accurate."

### Terms, cost and Fair Deal

See [Fair Deal Explained](#fair-deal-explained) above.

### What's missing

- Extra contacts, photos to make it complete, and a small map on the Overview tab.
- Essentially, making the website look more complete.

**Q:** "What do you wish was in the What to Ask list?"

"How long is the waiting list. How many beds are kept for the HSE."

### Emotion and tone

**Q:** "How does the site feel to read?"

"Colour scheme is fine. Just look at the wording, slightly rephrase and reduce text."

### Value now and later

**Q:** "Did you learn anything here that no one told you at the time?"

"Don't think so."

**Q:** "Would you use it now?"

"Yes, the comparison."

### Closing

**Q:** "Overall, would the website have made a difference for you, even with so little time?"

Participant noted that this might not have helped them at the time because "Circumstances overtook the process."

## Task list after the interview

The tasks the team set after this interview, and the changes made for them, are in [experienced_user_changes.md](../experienced_user_changes.md).

## Standout quotes

- "Using this would help prevent hiring somebody to find a nursing home [third party service]."
- "It might speed up the process a bit more. Having it all together is useful, the integration of the text and icons, rather than having to go through the reports that are usually 20-30 pages."
- "I think most people wouldn't care if it's AI, so it's important what you present is accurate."
- "Some trust, there were inconsistencies with the issues mentioned before."
- "Teasing me to know more and click things."
- "Colour scheme is fine. Just look at the wording, slightly rephrase and reduce text."
- "Takes a minute to get my bearings [inspection history tab]."

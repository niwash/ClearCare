# ClearCare Phase 3 usability survey: results

**Survey period:** 16 November to 3 December 2026  
**Responses:** 14  

The Phase 3 survey tested three hypotheses about whether visitors found ClearCare usable, accessible and worth using. Under the restated criteria, H2 and H3 are supported. H1 is not supported, because one heuristic scored a median of 3, though the evidence on that heuristic is indeterminate rather than clearly negative.

The submitted User Evaluation Report calls the survey Phase 2 and the interviews Phase 3. This report follows the team's current naming: Phase 2 is the interviews and Phase 3 is the survey. The site release tags still use the `phase2-evaluation-*` names.

## Results at a glance

| Hypothesis | Criterion | Result | Verdict |
| --- | --- | --- | --- |
| H1 Usable | Every heuristic's median rating is above 3 | 9 of 10 heuristics above 3; error recognition and recovery scored 3 | Not supported |
| H2 Accessible | More than 50% of participants average 4 or above across the 11 accessibility statements in Q6, Q9, Q10 and Q12 | 10 of 14 participants (71%) | Supported under the restated criterion |
| H3 Worth using | More than 50% agree or strongly agree that they would use and would recommend ClearCare | 14 of 14 (100%) would use and 14 of 14 (100%) would recommend | Supported |

The verdicts apply to the restated criteria shown here. H1's failure rests on one heuristic that most respondents left Neutral, and the original H2 wording also asked for participants aged 65 and over and phone users. Both points are detailed below.

## How the survey was run

The survey was an anonymous Microsoft Forms survey embedded in the ClearCare site at `/survey`. It opened with four single-choice questions about age, relationship to nursing home care, device and whether the Easier to Read setting was on. Ten questions followed, turning Nielsen's ten usability heuristics into 27 statements with two or three statements per heuristic. Three overall statements came next (ease of use, would use, would recommend), then three optional free-text questions.

All rating statements used a five-point scale: 1 strongly disagree, 2 disagree, 3 neutral, 4 agree, 5 strongly agree.

The analysis follows the criteria:

- H1 takes the median of all answers to a heuristic's statements, pooling every respondent and statement.
- H2 takes each participant's mean across the 11 statements in Q6, Q9, Q10 and Q12 and counts participants at 4.00 or above.
- H3 counts participants answering agree or strongly agree to the use and recommend statements.

The source is the Microsoft Forms export `ClearCare Usability Survey-1-14- -1-.xlsx` (14 response rows). All figures in this report were recomputed from that workbook.

## Who answered

| Age group | Responses |
| --- | ---: |
| Under 30 | 8 |
| 30-49 | 2 |
| 50-64 | 2 |
| 65-74 | 2 |
| 75+ | 0 |

Eight of 14 were looking for a nursing home for a family member or friend, and two were care professionals or advocates. One each described themselves as a "Pretendant", testing the website, curious about the process of searching for a nursing home, or having a parent in a nursing home. All 14 used a computer or laptop. Ten turned on the Easier to Read setting and four did not. Nine of the 14 left at least one comment.

## H1 Usable: not supported

**Criterion:** every heuristic's median rating is above 3 (neutral).

Nine of the ten heuristics are above 3. Error recognition and recovery (heuristic 9) has a median of 3.

| # | Heuristic | Statements | Answers | Median | Agree or strongly agree |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1 | Visibility of system status | 3 | 42 | 5 | 39/42 (93%) |
| 2 | Match with the real world | 3 | 42 | 4 | 33/42 (79%) |
| 3 | User control and freedom | 3 | 42 | 5 | 36/42 (86%) |
| 4 | Consistency and standards | 3 | 42 | 5 | 36/42 (86%) |
| 5 | Error prevention | 2 | 28 | 4 | 16/28 (57%) |
| 6 | Recognition rather than recall | 3 | 42 | 5 | 41/42 (98%) |
| 7 | Flexibility and efficiency | 2 | 28 | 5 | 28/28 (100%) |
| 8 | Aesthetic and minimalist design | 3 | 42 | 4 | 38/42 (90%) |
| 9 | Error recognition and recovery | 2 | 28 | 3 | 4/28 (14%) |
| 10 | Help and documentation | 3 | 42 | 4 | 35/42 (83%) |

Across all 27 heuristic statements, 306 of 378 answers (81%) were agree or strongly agree, 66 were neutral, 5 were disagree and 1 was strongly disagree.

### Heuristic 9: error recognition and recovery

| Statement | Strongly disagree | Disagree | Neutral | Agree | Strongly agree |
| --- | ---: | ---: | ---: | ---: | ---: |
| When something went wrong, the website told me | 0 | 1 | 11 | 1 | 1 |
| Error messages told me how to fix a problem | 0 | 0 | 12 | 1 | 1 |

Eleven of 14 respondents answered Neutral to both statements. Only three gave an opinion on the first statement and two on the second.

The survey did not ask whether an error was encountered. A median of 3 cannot tell "no error to judge" from poor error handling, so this result does not show that error handling is poor. H1 fails by its written rule, but heuristic 9 is the one heuristic the survey could not test well.

## H2 Accessible: supported under the restated criterion

**Criterion:** more than 50% of participants average 4 or above across the 11 accessibility statements in Q6, Q9, Q10 and Q12.

Ten of 14 participants (71%) averaged 4.00 or above. The ten passing means ranged from 4.00 to 4.91. The four below 4 averaged 3.64, 3.64, 3.82 and 3.91.

| Question | Heuristic | Statements | Median | Agree or strongly agree |
| --- | --- | ---: | ---: | ---: |
| Q6 | Match with the real world | 3 | 4 | 33/42 (79%) |
| Q9 | Error prevention | 2 | 4 | 16/28 (57%) |
| Q10 | Recognition rather than recall | 3 | 5 | 41/42 (98%) |
| Q12 | Aesthetic and minimalist design | 3 | 4 | 38/42 (90%) |

By age group, as context only (age is not a pass condition in the restated criterion): under 30, 7 of 8 averaged 4 or above; 30-49, 1 of 2; 50-64, 2 of 2; 65-74, 0 of 2.

### Original H2 wording

The User Evaluation Report's H2 also required participants aged 65 and over, phone users, and Easier to Read participants agreeing at least as often as standard design. Those conditions are not part of the restated criterion above. The 65+ condition does not pass and the phone condition cannot be tested; the Easier to Read comparison points the expected way but rests on four people.

- **Aged 65 and over:** 0 of 2 participants aged 65-74 averaged 4 or above (3.64 and 3.91). No participant was aged 75 or over.
- **Phone users:** cannot be tested; all 14 used a computer or laptop.
- **Easier to Read:** 8 of 10 who turned it on averaged 4 or above (mean of participant averages 4.36) against 2 of 4 who did not (4.05). Q4 records only whether the setting was turned on, not whether it was used.

Separately, the report's wording says "five accessibility statements (Q6, Q9, Q10, 12)" while naming four questions. Those four questions hold 11 statements, the count used here.

## H3 Worth using: supported

**Criterion:** more than 50% of participants agree or strongly agree that they would use ClearCare to help choose a nursing home and that they would recommend it to someone looking for one.

| Statement | Strongly agree | Agree | Agree or strongly agree |
| --- | ---: | ---: | ---: |
| I would use this to help choose a nursing home | 9 | 5 | 14/14 (100%) |
| I would recommend it to someone looking for a nursing home | 10 | 4 | 14/14 (100%) |
| ClearCare was easy to use (context) | 9 | 5 | 14/14 (100%) |

## What people wrote

Nine of the 14 respondents left at least one comment. Several answers were "n/a", "nothing" or "none so far".

| Liked most | Disliked | Wished were added |
| --- | --- | --- |
| Comparison table and shortlist ("The table comparison when comparing care homes.") | Compliance wording ("compliant, not compliant or partially compliant") | AI voiceover for people who find reading hard, and making Fair Deal easier to notice |
| Ease of use, design and dark mode | Filter search described as "a little unintuitive" | More detail on GP assessment for Fair Deal |
| Reports and responses for each home | Map search returned no results for "Finglas Road" | Simpler, more interactive tables and consistent information across pages |
| | Compliance section confusing and inconsistent information across pages | |

## Limitations

- **Small, skewed sample.** The 14 responses were recruited mostly through the team's network, not a probability sample. Eight of 14 were under 30, 10 of 14 turned on Easier to Read, and all 14 used a computer or laptop. One response is about 7 percentage points, so percentages are indicative only.
- **Older and mobile users are missing.** Only two participants were aged 65-74, and neither averaged 4 or above on accessibility. No one was aged 75 or over and no one used a phone.
- **H1's failure is indeterminate.** The survey did not ask whether respondents met an error; 11 of 14 answered Neutral to both error statements. Heuristic 9 cannot distinguish "no error to judge" from poor error handling.
- **H2 depends on the restated criterion.** The 65+ condition fails on this sample, the phone condition has no data, and the Easier to Read comparison rests on four people, as set out under H2.
- **Self-reported across several site releases.** Answers record impressions, not observed task success. Responses came between 16 November and 3 December, across six site releases (`phase2-evaluation-1`, `-2`, `-3`, `-4`, `-5` and `-8`), so they refer to slightly different versions of the site.
- **All 14 responses were kept.** One respondent described their role as "testing the website", and one form took about 55 minutes, which suggests it was left open.

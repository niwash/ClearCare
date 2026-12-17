# Appendix P | Amenities evaluation

The archived amenities-v2 predictions achieved **94.81% micro F1** on 270 eligible lists across 80 homes. They matched 175 lists exactly. Among 43 reports with all four lists eligible, six matched in full.

| List | Eligible | TP | FP | FN | Micro F1 |
|---|---:|---:|---:|---:|---:|
| Care types | 64 | 288 | 12 | 20 | 94.74% |
| Room types | 70 | 185 | 6 | 8 | 96.35% |
| Activities | 78 | 447 | 54 | 28 | 91.60% |
| Facilities | 58 | 360 | 2 | 10 | 98.36% |
| Overall | 270 | 1,280 | 74 | 66 | 94.81% |

## Reproduce the scores

Run `python score.py` here with Python 3.9 or later. No packages or network access are required. The script compares the calculated metrics with [results.json](results.json) and all 93 rows in [categories.json](categories.json), which also supplies the category vocabulary. A mismatch raises an error.

[reference.xlsx](reference.xlsx) lists all 320 report/list decisions and 1,346 distinct selections on separate sheets. In [reference.json](reference.json), null means excluded and an empty array means confirmed empty. The hash identifies the source PDF. [predictions.json](predictions.json) contains the distinct category labels from the archived prediction evidence for eligible lists. These files omit quotations and reviewer records.

See the [methodology](methodology.md) and [research ontology](../../Research/Ontology/README.md).

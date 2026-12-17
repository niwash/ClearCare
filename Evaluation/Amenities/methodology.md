# Evaluation method | 17 December 2026

A single reviewer accepted assisted adjudication decisions in batches before scoring. The reference had no independent validation. Of 320 possible lists, 38 were withheld for source or interpretation checks, six for incomplete quality checks and six for unconfirmed empty lists. The remaining 264 positive and six confirmed empty lists contributed to scoring.

Match by centre, report and list. Count each exact category once regardless of passage count. Shared categories are true positives, prediction-only categories are false positives and reference-only categories are false negatives. Micro F1 is 2TP / (2TP + FP + FN). Macro F1 averages the 83 defined category scores, including prediction-only categories. Undefined ratios are null.

Jaccard is intersection size divided by union size, averaged equally across lists. Two empty sets score one. The nonempty variant omits these pairs. Exact matching requires equal sets within a list and, for the overall exact metric, four eligible matching lists in one report.

The archived API snapshot supplies the predictions. Reproduction covers scoring only. The original prompt revision and run times remain unverified. Development exposure is unknown and exclusions may affect the estimates. The results describe this sample and cannot establish held-out or national performance.

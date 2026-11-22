# Where the data came from

Everything in `data/study_results.json` was copied by hand from the published paper and then checked with `scripts/verify_data.py`. No respondent-level data was available. The paper's Data Availability Statement says it can be requested from the corresponding author.

## Sections of the file and their source in the paper

| JSON section | What it holds | Source in the paper |
|---|---|---|
| `source` | Citation, design, sample counts (500 handed out, 365 returned, 361 valid) | Methods 3.1 and 3.2 |
| `constructs` | The four ideas and how many statements each has | Methods 3.3 |
| `demographics` | Counts by gender, age, university, faculty, education level | Table 1 |
| `measurement.items` | The 16 statements, their wording and loadings | Appendix A and Table 2 |
| `measurement.reliability` | Alpha, rho A, rho C and AVE per idea | Table 2 |
| `measurement.htmt` | Discriminant validity ratios | Table 3 |
| `measurement.correlations` | Correlations between ideas | Table 4 |
| `structural.paths` | All seven hypotheses: beta, SD, t, 90% range, f², VIF | Tables 5 and 6 |
| `structural.r2`, `q2_predict`, `srmr` | Explanatory and predictive power, model fit | Results 4.2 and 4.3 |
| `derived_by_us` | Total links (direct + indirect) | **Computed for this project**, not in the paper |
| `flags_for_caveats` | Inconsistencies and limits found while reading | **Our notes** |

## Short names

| Code | Idea | Statements |
|---|---|---|
| DL | Dependency level | DL1 to DL5 |
| AC | Adoption context | AC1 to AC3 |
| UC | User characteristics | UC1 to UC4 |
| CD | Perceived cognitive decline | CD1 to CD4 |

## Derived numbers

- Total link of adoption context with perceived decline: 0.22 (direct) + 0.33 (through user characteristics) = **0.55**
- Total link of dependency: 0.19 + 0.07 = **0.26**
- Share through user characteristics: 0.33 / 0.55 = **60%** and 0.07 / 0.26 = **27%**
- Ratio of the totals: 0.55 / 0.26 = **2.1**

The calculator in "Try the model" multiplies these published, rounded coefficients by the slider settings. It shows how the model's parts add up. It is not a prediction for any person.

## Checking the numbers yourself

```bash
python scripts/verify_data.py
```

To also compare against the paper, convert your own copy of the PDF to text and pass it in (the PDF is not included here because it is copyrighted):

```bash
pdftotext -layout paper.pdf paper.txt
python scripts/verify_data.py --paper paper.txt
```

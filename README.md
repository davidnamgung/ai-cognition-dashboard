# AI habits and perceived cognitive decline

An interactive, plain-language guide to a 2026 survey study of 361 university students in Bangladesh. It shows how relying on AI, how routine AI has become, and students' confidence with AI tools relate to their own sense that their thinking and memory have weakened.

![Preview of the guide](docs/preview.png)

> **Visual Gallery & Overview Presentation:** Browse all Light/Dark/Mobile screenshots in [`docs/previews/`](docs/previews/README.md) or open the interactive slide deck at [`docs/previews/overview.html`](docs/previews/overview.html).

**Source study:** Hoque, M. O., Chowdhury, H. J., and Islam, M. S. (2026). Exploring Potential Cognitive Decline in Future Generations due to Over-Reliance on Artificial Intelligence (AI): The Mediating Role of User Characteristics. *Applied Cognitive Psychology*, 40, e70269. https://doi.org/10.1002/acp.70269

## What it does

- Tells the study's story in the order the research was done: who answered, what they were asked, how the ideas connect, how certain the estimates are, then what the study cannot claim.
- Lets readers point at every arrow, bar and dot for a plain-language explanation, with tables behind every chart.
- Includes a calculator that recombines the published coefficients, and an optional self-rating of the 16 survey statements.
- Has two reading levels (Plain and Detailed), light and dark themes, search across sections, statements and terms, and full keyboard support.
- Flags four places where the published text and tables appear to disagree.

## Run it on your computer

You need nothing installed to view it. Download or clone the folder and double-click `index.html`.

To work on it with a local server (recommended while editing):

```bash
python -m http.server 8000
# then open http://localhost:8000
```

## Project structure

```
index.html              The page: structure and all fixed text
css/styles.css          Every style: colors, type, layout, motion
js/app.js               Charts, search, navigation, accordions, calculator
js/data.js              Generated copy of the data the page reads
data/study_results.json The extracted study numbers (the source of truth)
scripts/build_data.py   Rebuilds js/data.js from the JSON
scripts/verify_data.py  Checks the numbers add up (and against the paper)
docs/WALKTHROUGH.md     The whole project explained step by step
docs/DATA.md            Where every number came from
docs/DESIGN.md          Design decisions and the reasoning behind them
docs/previews/          High-res screenshots and interactive overview presentation
.github/workflows/      Publishes the site to GitHub Pages on every push
```

## Change the data

1. Edit `data/study_results.json`.
2. Run `python scripts/verify_data.py` to check the numbers.
3. Run `python scripts/build_data.py` to refresh `js/data.js`.

## Publish it

Push to a GitHub repository, then in **Settings > Pages** set **Source** to **GitHub Actions**. The included workflow checks the data and publishes the site. Full steps are in [docs/WALKTHROUGH.md](docs/WALKTHROUGH.md).

## Data and licensing

The respondent-level data is not public. Every figure here was redrawn from numbers printed in the paper. Totals and percentage splits are my own arithmetic and are labeled as derived on the page. The paper itself is not included in this repository.

The code is released under the MIT License (see `LICENSE`). The study's findings, questionnaire wording and numbers belong to the original authors and publisher. Credit them when you reuse anything here.

This is an independent portfolio project and is not affiliated with the authors or the journal.

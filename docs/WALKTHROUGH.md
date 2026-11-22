# The whole project, step by step

This guide assumes you have never built a website or used GitHub. It covers what was done, why, and how to do each part yourself.

---

## Part 1: Choose a study and check its data

**Goal:** find a study worth explaining and see what data you can actually use.

1. **Pick a study with a clear story.** A good candidate asks one clear question and has several findings that can be compared. This study asks whether relying on AI relates to students feeling their thinking has weakened.
2. **Read the paper once for the story, then again for the numbers.** On the second pass, list every table and figure.
3. **Look for the raw data.** Search the paper for "Data Availability". Here it says the data is "available from the corresponding author upon reasonable request", which means it is not public.
4. **Decide what you can build.** Without raw data you cannot filter individual answers, but you can show the published results: sample breakdowns, the questionnaire, the model's links and their uncertainty. That is enough for a strong explainer.
5. **Check the license.** A paper being free to read does not always mean you can copy its figures. Redrawing charts from published numbers, with clear credit, is the safe route, and it is what this project does.

> **Optional:** email the corresponding author to ask for the data. Explain that it is for a non-commercial portfolio piece with full credit.

## Part 2: Extract the numbers

**Goal:** turn the paper's tables into one clean data file.

1. **Choose a format.** JSON is a plain text format that both Python and web pages read easily. Open `data/study_results.json` to see its shape: labeled sections that each match a table.
2. **Copy every number carefully**, keeping the paper's rounding. Record where each number came from (see `docs/DATA.md`).
3. **Separate what the paper says from what you computed.** The totals (0.55 and 0.26) are sums we calculated, so they live in their own `derived_by_us` section and are labeled "derived" on the page.
4. **Write down problems as you find them.** Four inconsistencies were found here, for example the abstract saying "fully mediated" while a table shows partial mediation. These became the "details worth verifying" on the page.
5. **Check your work automatically.** `scripts/verify_data.py` confirms that every breakdown adds up to 361, that the derived totals match, and that each estimate sits inside its range. Run it with:
   ```bash
   python scripts/verify_data.py
   ```

## Part 3: Understand the findings before designing

**Goal:** be able to explain the result in one sentence.

The study measured four ideas with 16 statements:

- **Dependency level**: how much a student leans on AI
- **Adoption context**: how routine AI is in study
- **User characteristics**: confidence with and preference for AI tools
- **Perceived cognitive decline**: the student's own sense that their thinking has weakened

The one-sentence result: *routine AI use, more than heavy reliance, tracked students' sense that their thinking had slipped, and most of that link ran through their confidence with AI tools.*

Just as important is what it **cannot** show. It used one survey at one moment, a convenience sample, and self-reported feelings, so it shows patterns and not causes.

## Part 4: Plan the story and the layout

**Goal:** decide the order of sections before writing any code.

1. **Follow the order the research was done.** Method first, then findings, then exploration, then limits. Readers understand a result better when they know how it was produced.
2. **Write headlines as results.** "All seven predicted links held up" tells the reader something. "Structural model" does not.
3. **Decide what stays visible and what folds away.** Findings and limits stay open. Tables, technical checks and the glossary fold into accordions.
4. **Group the navigation.** Sections fall into Method, Findings, Explore and Context. Search goes at the top of the sidebar, and low-priority options (sources, reading level, theme) go at the bottom.
5. **Pick a visual system.** Choose a few colors, two typefaces and one rule for motion. The reasoning is in `docs/DESIGN.md`.

## Part 5: Build the page

A website here is three kinds of files:

| File | Language | Job |
|---|---|---|
| `index.html` | HTML | The structure and fixed text, like the skeleton of a document |
| `css/styles.css` | CSS | How everything looks: colors, fonts, spacing, motion |
| `js/app.js` | JavaScript | What it does: draws charts, runs search, opens accordions |

### How the pieces connect

1. The browser opens `index.html`.
2. It loads the fonts and `css/styles.css`, so the text appears styled.
3. It runs `js/data.js`, which holds the study numbers.
4. It runs `js/app.js`, which reads those numbers and draws every chart into the empty spaces left for them in the HTML (for example `<div id="forest"></div>`).

### Why `js/data.js` exists

Browsers refuse to load a separate data file when you double-click an HTML file on your computer. Wrapping the data in a small script avoids that. You edit the JSON, then rebuild the script:

```bash
python scripts/build_data.py
```

### Key parts of `app.js`

- **Charts** are built from plain HTML and SVG. Each bar's width is its value divided by the axis maximum.
- **The model diagram** draws curved arrows whose thickness follows each link's strength.
- **Accordions** are built from any `<div class="acc" data-title="...">` in the HTML.
- **Search** builds a list of every section, statement, limit and glossary term, then filters it as you type.
- **Scrollspy** watches which section is on screen and highlights it in the sidebar.

## Part 6: Test it

1. **Open it locally.** Double-click `index.html`, or run `python -m http.server 8000` in the folder and visit `http://localhost:8000`.
2. **Click everything.** Every tab, arrow, slider, accordion and search result.
3. **Try the keyboard.** Press Tab through the page. Press `/` to search.
4. **Check other sizes.** In Chrome, press F12, then the phone icon, and try a phone width.
5. **Check both themes** with the button at the bottom of the sidebar.
6. **Re-check the numbers** with `python scripts/verify_data.py`.

## Part 7: Put it on GitHub

GitHub stores your project online and shows it to employers. GitHub Pages turns it into a free website.

1. **Create an account** at github.com.
2. **Install Git**, the tool that sends files to GitHub: git-scm.com/downloads. Or install GitHub Desktop (desktop.github.com) if you prefer buttons to commands.
3. **Create a repository.** On GitHub, click **New**, name it (for example `ai-cognition-dashboard`), keep it **Public**, and do **not** add a README (this folder already has one).
4. **Send the folder to GitHub.** Open a terminal in the project folder and run:
   ```bash
   git init
   git add .
   git commit -m "First version of the AI cognition guide"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/ai-cognition-dashboard.git
   git push -u origin main
   ```
   With GitHub Desktop: **File > Add local repository**, choose the folder, write a summary, click **Commit**, then **Publish repository**.
5. **Turn on GitHub Pages.** In the repository, go to **Settings > Pages**. Under **Source**, choose **GitHub Actions**.
6. **Wait about a minute.** The workflow in `.github/workflows/pages.yml` checks the data and publishes the site. Find the address under **Settings > Pages**. It will look like `https://YOUR-USERNAME.github.io/ai-cognition-dashboard/`.
7. **Every later change** is published the same way: edit, `git add .`, `git commit -m "what changed"`, `git push`.

## Part 8: Present it in your portfolio

1. **Add the live link** to the repository's **About** box (the gear icon on the repository's main page).
2. **Write a short case study** for your portfolio covering:
   - the problem: a dense statistics paper most people cannot read
   - your process: extraction, checking, story planning, design, testing
   - one decision you are proud of, such as surfacing the paper's inconsistencies
   - what you would do next
3. **Ideas for a next version:**
   - Request the raw data and add views of individual answers.
   - Compare this study with similar studies of AI and critical thinking.
   - Add a print-friendly one-page summary.

## Glossary for this guide

| Term | Meaning |
|---|---|
| Repository (repo) | A project folder that Git tracks |
| Commit | A saved snapshot of your changes, with a message |
| Push | Sending your commits to GitHub |
| GitHub Pages | GitHub's free hosting for websites |
| Workflow | An automatic task GitHub runs, here publishing the site |
| JSON | A plain text format for structured data |
| Accordion | A section you click to expand or collapse |

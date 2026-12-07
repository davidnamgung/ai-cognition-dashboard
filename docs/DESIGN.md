# Design decisions

## Who it is for and what it must do

Three readers: a curious person who wants the point in half a minute, a student or recruiter who reads the whole story, and a researcher who wants the statistics. The page serves all three by keeping the story visible and folding the technical detail into accordions and a Detailed reading level.

## Order of operations

The page follows the order in which the research was done, so each section builds on the one before it:

1. **Overview**: the finding in one sentence and one chart
2. **Method**: who answered, what they were asked, how well the questions measured each idea
3. **Findings**: how the ideas connect, the two routes, how certain the estimates are
4. **Explore**: the calculator, then the self-rating
5. **Context**: limits and details worth verifying
6. **Sources and data**: citation, glossary, copy the data

The sidebar mirrors this order under four labeled groups (Method, Findings, Explore, Context). Lower-priority options, namely sources, reading level and theme, sit apart at the bottom of the sidebar. Search lives at the top of the same sidebar, so all navigation is in one place.

## What stays open and what folds away

| Always visible | Folded into an accordion |
|---|---|
| Every finding, chart and explanation | Tables behind each chart |
| The four limits of the design | Measurement quality details |
| | The four details to verify |
| | The self-rating |
| | Glossary |

The limits stay visible because they change how every finding should be read.

## Headlines state results

Each section opens with a short label naming the section (it matches the sidebar), then a headline that states what was found, for example "All seven predicted links held up" rather than "Structural model".

## Visual system

- **Three-tier depth architecture:** Built on primitive → semantic → component tokens separating recessed wells (`--well`, dual inset shadows for search, bar tracks, segmented trays, slider cards, and the dot-grid path stage), elevated porcelain/slate cards (`--surface-grad` with `1px` top specular highlights and contact + ambient shadows), and floating translucent chrome (`backdrop-filter` sidebar and tooltips with `prefers-reduced-transparency` fallbacks).
- **Color:** A cool slate-tinted studio ground (`#e7ecf1` light / `#080b10` dark) gives cards crisp lift. The three data colors (cobalt blue for dependency, vermilion for adoption context, emerald-teal `#0c895d` for user characteristics, ink for the outcome) keep color-blind separation while meeting >= 3:1 contrast on light surfaces; every chart also carries direct numeric labels and an accordion table.
- **Typography (Editorial Tri-Stack):** Source Serif 4 (optical sizing + tightened display tracking) for headlines and reading prose, IBM Plex Sans for UI controls, and JetBrains Mono (`tabular-nums`) for coefficients (`β`), fit indices (`R²`, `SRMR`, `Q²`), confidence intervals, and item codes.
- **Plain vs. Detailed reading levels:** Plain mode keeps narrative charts clean for general readers. Detailed mode progressively reveals path equations, `Q² predict`, `VIF`, `HTMT max`, Cronbach's `α`, `AVE`, item factor loadings (`λ`), `t`-statistics, `f²` effect sizes, and the live scenario regression formula.
- **Icons:** Each navigation item and section label carries a crisp 24px line icon drawn for this project, so groups can be scanned without reading.

## Motion

Motion follows fluid-interface restraint: a single non-uniform choreographed wave on page load, once-only viewport reveals (`10px` rise), and responsive transitions answering direct user input:

| Interaction | Motion | Why |
|---|---|---|
| Hero entrance | Non-uniform shrinking wave (`0 → 260ms`, `--ease-out`) | Reads as one gesture instead of a mechanical queue |
| Open / close an accordion | CSS Grid `grid-template-rows` (`260ms` open / `190ms` close) | Smooth height animation; exit faster than enter |
| Switch reading level or breakdown | Sliding physical pill thumb (`240ms`, `translateX`) + bar `scaleX` (`420ms`) | Continuous spatial tracking across controls |
| Scroll between sections | Sliding sidebar indicator rail (`260ms`) + GPU `scaleX` reading progress | Preserves wayfinding continuity |
| Switch path model route | Active route signal pulses + `160ms` blur-masked explanation crossfade | Connects causal direction and prevents copy flicker |
| Hover data marks | Origin-aware frosted tooltip (`135ms`) with `[data-instant]` neighbor skip | Crisp initial reveal, instant scanning across adjacent marks |
| Move a slider | Sculpted thumb feedback + smooth diverging bar transitions (`200ms`) | Ties parameter changes directly to contribution bars |
| Press a button or chip | `translateY(1px) scale(0.98)` (`120ms`) | Confirms physical press immediately on pointer-down |
| Open the phone menu | Slides in (`320ms`, `--ease-drawer`) | Shows where the drawer lives |
| Jump from search | Target briefly highlights (`1400ms`) | Shows where you landed |

Search results (`/`) appear instantly (`0ms`), with no animation, because keyboard navigation is high-frequency. Under `prefers-reduced-motion: reduce`, movement and stagger collapse into gentle `180ms` opacity crossfades rather than jarring hard cuts.

## Accessibility

- Every chart has a table version, and every mark can be reached with Tab and shows its value on focus.
- Search works with the keyboard: press `/` to focus, arrows to move, Enter to go, Escape to clear.
- Collapsed accordions are removed from the tab order.
- Light and dark themes follow the operating system and can be switched by hand.

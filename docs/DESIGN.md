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

- **Color:** a cool grey ground and slate ink keep the page calm. The three data colors (blue for dependency, orange for adoption context, aqua for user characteristics, ink for the outcome) were checked for color-blind separation with a palette validator. Aqua is below 3:1 contrast on white, so every chart that uses it also has visible labels and a table.
- **Type:** Source Serif 4 for reading text and headlines, IBM Plex Sans for the interface, labels and numbers. Numbers use tabular figures so they line up.
- **Boxes:** only figures sit in boxed panels. The four groups of statements are separated by colored rules instead, so the page does not become a wall of identical cards.
- **Icons:** each navigation item and section label carries a simple line icon drawn for this project, so groups can be scanned without reading.

## Motion

There is one automatic animation: the headline chart's bars grow in once when the page loads. Every other movement answers something the reader did:

| Interaction | Motion | Why |
|---|---|---|
| Open an accordion | Height and opacity, 260 ms, strong ease-out | Shows where the content came from |
| Switch a breakdown | Bars resize, 420 ms | Shows what changed between breakdowns |
| Move a slider | Segments slide, 220 ms | Connects the input to the result |
| Press a button | Scales to 97% | Confirms the press |
| Open the phone menu | Slides in, 300 ms drawer curve | Shows where the menu lives |
| Jump from search | Target briefly highlights | Shows where you landed |

Search results appear instantly, with no animation, because they are used often and from the keyboard. With reduced motion turned on in the operating system, everything settles at once.

## Accessibility

- Every chart has a table version, and every mark can be reached with Tab and shows its value on focus.
- Search works with the keyboard: press `/` to focus, arrows to move, Enter to go, Escape to clear.
- Collapsed accordions are removed from the tab order.
- Light and dark themes follow the operating system and can be switched by hand.

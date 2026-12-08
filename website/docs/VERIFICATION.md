# Verification (claude/consulting-redesign)

Checked December 8, 2026 against the local server (`npm start`) in a Chromium-based browser pane. The previous version's verification notes are in this file's Git history.

## Automated

`npm run check` passes: unique IDs, one `h1`, internal anchors, local assets, image alt text and dimensions, engagement-to-inquiry routing, four pathway tabs with matching panels, phases visible without JavaScript, not-sent notice present, no iframe on first load, no persistence or network calls in `app.js`, no em or en dashes in the page, media 1,024,583 bytes (budget 1.2 MB), HTML/CSS/JS about 18 KB gzip (budget 32 KB).

## Manual, in the browser

| Area | Result |
|---|---|
| Layout at 320, 375, 768 and 1440 px | No horizontal overflow at any width. Screenshots in `docs/screenshots/`. |
| Navigation | Desktop links scroll to their sections and the current section is marked. Below 1088 px the Menu button opens and closes the list, Escape closes it and returns focus to the button, choosing a link closes it. |
| Pathway | Clicking a tab, a week on the ruler, or Previous/Next shows one phase and moves the marker. Right arrow, Left arrow, Home and End move selection and focus between tabs. Status text updates ("Phase 3 of 4"). Previous is disabled on the first phase and Next on the last. |
| Disclosures | FAQ and footer `details` open and close with pointer and keyboard (native elements). |
| Film | Play creates the Vimeo iframe and opens a modal dialog; the official film played. Escape and the Close button close it, the iframe is removed (playback stops), and focus returns to the play button. No iframe exists before play. |
| Speaker bio | `assets/tyler-shephard-speaker-bio.txt` returns 200 as text and the link carries the `download` attribute. |
| Inquiry | "Discuss speaking" preselects "Speaking or a workshop". Submitting empty shows three field errors, marks the fields invalid and focuses the first. A complete draft replaces the form with the prepared message, a "has not been sent" notice, Copy, and the college form link. Copy reported success. "Edit my message" restores the form with its contents. Nothing is sent or stored. |
| Console | No errors or warnings. |
| Touch targets | No link or control outside running text is shorter than 40 px at 375 px; primary controls are 44 px or more. |

## Contrast (computed from the tokens)

| Pair | Ratio |
|---|---|
| Ink on bone | 13.95 |
| Soft ink on bone / paper | 6.64 / 7.24 |
| Deep amber labels on bone / paper | 5.85 / 6.38 |
| Amber on forest ground / on brand green | 5.95 / 5.18 |
| Sage text on forest ground | 7.81 |
| Paper on brand green (buttons, milestone) | 10.99 |
| Forest on amber button | 7.56 |
| Error red on paper | 7.14 |
| Input border on white | 3.61 (control boundary, needs 3) |

## Not verified

- Reduced motion was reviewed in the CSS and script (all animation and reveal hiding sit behind `prefers-reduced-motion: no-preference`; scroll behaviour is `auto` under `reduce`) but was not exercised with the system setting switched on.
- No screen reader pass. Structure was checked through the accessibility tree only.
- No real phone or tablet. Widths were emulated on a desktop browser.
- No Safari or Firefox run. Scroll-driven drift and the progress bar are behind `@supports (animation-timeline: scroll())` and are simply absent where unsupported.
- No Lighthouse or axe run; neither is installed in this project.
- The Formstack contact form was not opened or submitted.
- Windows and Android fall back to Palatino Linotype, Noto Serif or Georgia and Segoe UI or Roboto. Those renderings were not viewed.

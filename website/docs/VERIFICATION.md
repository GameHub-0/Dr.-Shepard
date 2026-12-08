# Verification (claude/consulting-redesign)

Checked December 8, 2026 against the local server (`npm start`) in a Chromium-based browser pane. The previous version's verification notes are in this file's Git history.

## Automated

`npm run check` passes: unique IDs, one `h1`, internal anchors, local assets, image alt text and dimensions, engagement-to-inquiry routing, four pathway cards with none hidden, decorative logo mark, decorative repeat photos marked explicitly, not-sent notice present, no iframe on first load, no persistence or network calls in `app.js`, no em or en dashes in the page, media 1,024,583 bytes (budget 1.2 MB), HTML/CSS/JS about 20 KB gzip (budget 32 KB).

## Manual, in the browser

| Area | Result |
|---|---|
| Layout at 320, 375, 768 and 1440 px | No horizontal overflow at any width. Screenshots in `docs/screenshots/`. |
| Navigation | Desktop links scroll to their sections and the current section is marked. Below 1088 px the Menu button opens and closes the list, Escape closes it and returns focus to the button, choosing a link closes it. |
| Logo and headline | The arch monogram draws in on load at every width; the two headline lines rise from their masks. |
| Shrinking photo | At 1440 px the classroom photo pins under the header and scales toward a rounded card (`--p` 0 to 1). Without the `motion` class it is a static full-width image. |
| Hover photos | At 1440 px with a mouse, a photo follows the pointer over each engagement row and hides on leave. At 375 px the inline thumbnails show instead. |
| Practice cycle | The circle traces and the five numbered nodes appear when scrolled into view. Labels sit clear of the nodes at 375 px and 1440 px. |
| Pathway | Cards are sticky and stack at 768 and 1440 px, each covered card receding slightly. At 375 px they are an ordinary list. All four phases are in the HTML with nothing hidden. |
| Photo strip | Hover and click open one panel at a time and update `aria-expanded`; the open panel shows its credit. At 375 px the panels stack vertically and the open caption has room under its title. |
| Disclosures | FAQ and footer `details` open and close with pointer and keyboard (native elements). |
| Film | The play button (now in the film card, not over a poster) creates the Vimeo iframe and opens a modal dialog; the official film played. Escape and the Close button close it, the iframe is removed (playback stops), and focus returns to the play button. No iframe exists before play. |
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

- Reduced motion was reviewed in the CSS and script, and the no-motion layout was checked by removing the `motion` class, but the system setting itself was not switched on.
- The pointer-following photo can sit over row text while the pointer is there; it moves away with the pointer.
- No screen reader pass. Structure was checked through the accessibility tree only.
- No real phone or tablet. Widths were emulated on a desktop browser.
- No Safari or Firefox run. Scroll-driven drift and the progress bar are behind `@supports (animation-timeline: scroll())` and are simply absent where unsupported.
- No Lighthouse or axe run; neither is installed in this project.
- The Formstack contact form was not opened or submitted.
- Windows and Android fall back to Palatino Linotype, Noto Serif or Georgia and Segoe UI or Roboto. Those renderings were not viewed.

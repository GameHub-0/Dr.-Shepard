# Verification (claude/consulting-redesign)

Checked December 8, 2026 against the local server (`npm start`) in a Chromium-based browser pane, after the Benedictine palette and keystone redesign. Earlier notes are in this file's Git history.

## Automated

`npm run check` passes: unique IDs, one `h1`, internal anchors, local assets, alt text or an explicit decorative marker on every image, image dimensions, engagement-to-inquiry routing, four pathway phases with none hidden, decorative logo mark, not-sent notice, no iframe on first load, no persistence or network calls in `app.js` or `boot.js`, no em or en dashes, media 1,024,794 bytes (budget 1.2 MB), HTML/CSS/JS about 24 KB gzip (budget 32 KB).

## Manual, in the browser

| Area | Result |
|---|---|
| Layout at 375, 768 and 1440 px | No horizontal overflow. Screenshots in `docs/screenshots/`. |
| Curtain and hero | Keystone draws, curtain lifts after about 1.3 s; headline lines rise, red stroke draws, portrait unveils, keystone drops. |
| Classroom photo | Red panel sweeps across and reveals the photo at 1440 and 375; the photo drifts with scroll. |
| Engagements | At 1440 by 900 the four pages travel sideways (3,424 px of travel), the numeral reads I to IV and the bar fills. Pressing Tab through the four "Discuss" links moves the track to each page. At 768 and 375 they are a vertical list with photos. |
| Approach | Manifesto words light in order. At 1440 the cycle pins and steps through all five with the ring drawing; at 375 it draws in place and ends on "then begin again". |
| Framework | At 1440 the four phases move sideways (1,376 px of travel), the ruler fills and reads "Week 1 to 15 of 15", the current phase is outlined. At 375 and 768 they are a vertical list. |
| Film | Frame settles to full size. Play opens the dialog with the Vimeo iframe; Close removes it and returns focus to the film button. |
| Navigation | Menu opens and closes; Escape closes it. Header hides while scrolling down and returns on scroll up or focus. |
| Inquiry | "Discuss speaking" preselects "Speaking or a workshop". Empty submit shows three errors. A complete draft shows the prepared message and the "has not been sent" notice. |
| Speaker bio | Returns 200 as text with the `download` attribute. |
| No motion | With the `motion` class absent: no curtain, phases in a vertical grid, reveals at full opacity, doorway static. |
| Console | No errors. |

## Contrast (computed)

| Pair | Ratio |
|---|---|
| Ink on paper | 17.27 |
| Grey ink on paper / stone / white | 6.39 / 5.80 / 6.84 |
| Red on paper / stone / white | 6.63 / 6.02 / 7.11 |
| White on red (contact) / 85% white on red | 7.11 / 5.42 |
| Grey on ink / 72% white on ink | 7.52 / 9.85 |
| Error red on paper | 9.04 |
| Input underline on paper | 4.14 (control boundary, needs 3) |

## Not verified

- The operating system's reduced-motion setting was not switched on; the no-motion layout was checked by removing the class.
- No screen reader pass; the manifesto keeps its sentence as an `aria-label` and the cycle has an SVG title, but neither was heard.
- No real phone or tablet, no Safari or Firefox. `::details-content` transitions and `backdrop-filter` degrade to instant and opaque where unsupported.
- No Lighthouse or axe run.
- The Formstack contact form was not opened or submitted.

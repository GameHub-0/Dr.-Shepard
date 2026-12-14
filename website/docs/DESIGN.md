# Dr. Tyler Shephard’s consulting site

The site serves educators, school leaders, and university teams. The opening question comes from the original biography section. Tyler’s real portrait shares the opening with that question on desktop and comes first on phones. His classroom photo, Upward Bound photo, and the college film retain their original subjects and credits.

## Visual direction

Benedictine College’s web palette provides the red (#B30838), dark red (#61051E), near-black (#101010), and white (#FFFFFF). The personal TS monogram distinguishes this independent practice from the institution. Upright Georgia headings and a system sans serif keep reading comfortable without external font downloads.

The Reel supplied by the owner identifies 15 common design clichés. The design uses Benedictine red with a halftone print, the original portrait, and a short headline. It omits gradient washes and type, decorative badges or status markers, glass surfaces, repeated icon tiles and card grids, ornamental figures and section numbers, and the previous beige and italic treatment. The service questions describe decisions that educators actually face.

## Experience

- Service summaries open with native disclosure controls. Each action carries its subject into the inquiry draft.
- A coaching scenario introduces the semester guide. The four week ranges represent the program schedule. Native links work independently of the scroll indicator.
- The film loads on request. Closing its dialog stops playback and restores focus.
- Visitors can go straight to the college contact form or prepare a message locally. The site never reports that a draft has been sent.
- The menu, services, FAQ, and timeline support keyboard navigation. With reduced motion enabled, links jump immediately to their destinations.

## Implementation references

The repository’s Frontend Design and Frontend UI Engineering guidance informed the visual hierarchy, layout, and accessibility. Humanizer informed the writing. Scroll Craft informed the semester guide and phone layout. Browser testing, code review, performance, and release guidance informed verification. The runtime remains dependency-free.

## Motion and source

Adaptations in `dist/effects.js` and `dist/styles.css` come from [GameHub’s design-taste-frontend assets](https://github.com/GameHub-0/gamehub/tree/3312a936f6642e962931991ca70d04d8260cc18e/.claude/skills/design-taste-frontend/assets). The MIT notice is preserved in effects.js.

- The opening uses `headline-arrives` with a portrait wipe. A Canvas 2D version of `halftone-screen` uses the original ink coverage formula and `cursor-spotlight` easing. Touch devices move the print with scrolling.
- The classroom image uses the film variant of `picture-develops`. The teaching image uses `window-parallax`. The coaching question uses `word-highlight` with natural text kept in the accessibility tree.
- The navigation and phase guide track reading position. Controls give feedback on focus, press and expansion. Reduced motion skips the effects and keeps the complete text, photos and navigation.
- Design reviews used GameHub's Emil Design Engineering, Charles Polish, Impeccable, userinterface-wiki and Unslop guidance on motion, typography and controls. The accessibility, UX and verification guidance informed the keyboard, layout, state and delivery checks. The site uses plain HTML, CSS and JavaScript and requires no external animation service.

# Dr. Tyler Shephard’s consulting site

The site serves educators, school leaders, and university teams. Tyler’s name and classroom photograph open the page with a question about student growth. His classroom photo, Upward Bound photo, and the college film retain their original subjects and credits.

## Visual direction

Benedictine College’s web palette provides the red (#B30838), dark red (#61051E), near-black (#101010), and white (#FFFFFF). The personal TS monogram distinguishes this independent practice from the institution. Self-hosted variable Manrope sets the headings and body. A custom angular TS ligature identifies the site in the header, footer and favicon.

The Reel supplied by the owner identifies 15 common design clichés. The design keeps the original color photographs and uses crimson for the main action and audience selector. It omits gradient type, decorative badges or status markers, glass surfaces, repeated icon tiles and card grids, ornamental figures and section numbers, and the previous beige and italic treatment. The service questions describe decisions that educators actually face.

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

- The classroom hero pairs `lines-rise` with `photo-chapters`. Scrolling or pressing the photo controls reveals the next image. On short screens the controls work without pinning. The biography includes an expanding gallery of three photographs.
- An `iris-opens` reveal leads to three audience choices. Each changes the message, photo and service destination. Focus exposes the whole panel immediately.
- The approach uses `giant-type-pass`, `word-highlight` and `window-parallax` to move an image within the heading, highlight a coaching question and track the teaching photo. The pinned semester guide follows the active phase across 15 weeks.
- The video poster uses GameHub’s `liquid-hover` shader. The original poster remains usable on touchscreens and without WebGL. The contact panel uses `halftone-screen` and `cursor-spotlight` easing.
- The navigation and phase guide track reading position. Controls give feedback on focus, press and expansion. Reduced motion skips the effects and keeps the complete text, photos and navigation.
- Design reviews used GameHub's Emil Design Engineering, Charles Polish, Impeccable, userinterface-wiki and Unslop guidance on motion, typography and controls. The accessibility, UX and verification guidance informed the keyboard, layout, state and delivery checks. The site uses plain HTML, CSS and JavaScript and requires no external animation service.

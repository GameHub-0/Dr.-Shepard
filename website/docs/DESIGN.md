# Dr. Tyler Shephard’s consulting site

The site serves educators, school leaders, and university teams. The cover pairs Tyler’s portrait with a description of what he helps educators do. His classroom photo, Upward Bound photo, and the college film retain their original subjects and credits.

## Visual direction

Benedictine College’s web palette provides the red (#B30838), dark red (#61051E), near-black (#101010), and white (#FFFFFF). The personal TS monogram distinguishes this independent practice from the institution. Self-hosted variable Manrope sets the headings and body. A serif italic emphasizes the second line of the headline. The header, footer and favicon share a custom TS monogram.

An SVG outline frames Tyler’s actual portrait. The crimson halftone circle, portrait and hand-drawn accents enter independently. The photographs of his work remain in color. The three audience buttons select a scene, example and corresponding service.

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

- The cover uses `lines-rise`. In `photo-chapters`, scrolling or choosing an audience changes the photograph, consulting example and service link together. When space is limited, buttons work without pinning.
- The `iris-opens` transition reveals the biography gallery. Focus reveals the full gallery immediately.
- The approach uses `giant-type-pass`, `word-highlight` and `window-parallax` to move an image within the heading, highlight a coaching question and track the teaching photo. The pinned semester guide follows the active phase across 15 weeks.
- The video poster uses GameHub’s `liquid-hover` shader. The original poster remains usable on touchscreens and without WebGL. The contact panel uses `halftone-screen` and `cursor-spotlight` easing.
- The navigation and phase guide track reading position. Controls give feedback on focus, press and expansion. Reduced motion skips the effects and keeps the complete text, photos and navigation.
- Design reviews used GameHub's Emil Design Engineering, Charles Polish, Impeccable, userinterface-wiki and Unslop guidance on motion, typography and controls. The accessibility, UX and verification guidance informed the keyboard, layout, state and delivery checks. The site uses plain HTML, CSS and JavaScript and requires no external animation service.

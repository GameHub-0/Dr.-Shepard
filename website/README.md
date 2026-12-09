# Dr. Tyler Shephard consulting website

A responsive, dependency-free website for schools, universities, and educators. Visitors can read Tyler's background, compare four engagement starting points, step through the 15-week Character Beyond Competition pathway, play Benedictine College's official Freedom Fellows film, download a speaker bio, and draft an inquiry for Tyler's verified college contact form.

This branch (`claude/consulting-redesign`) is a separate redesign of the version on `codex/consulting-website`. It is not deployed to the live Site. See `docs/REDESIGN.md`.

## Run

```sh
cd website
npm run check
npm start
```

The local preview is http://127.0.0.1:4173. All deployable files live in `dist/`. There is no build step, package installation, API key, or database.

## Edit

- `dist/index.html`: semantic content, engagement descriptions, the four pathway phases, source links, and the film dialog.
- `dist/styles.css`: design tokens (forest, bone, amber), responsive layout, and motion.
- `dist/boot.js`: sets the `js` and `motion` classes before first paint (motion only when reduced motion is not requested).
- `dist/app.js`: menu, header, reveals, the scroll effects (doorway photo, engagement frame, manifesto, pinned practice cycle, horizontal semester, film frame, marquee, footer seal), opt-in film, and local inquiry drafting.
- `dist/assets/`: bundled photographs (each with a smaller resized copy for phones), favicon, and the speaker bio.
- `.openai/hosting.json`: identity of the existing live Sites project. Unchanged on this branch.
- `docs/`: design rationale, provenance, and verification notes.

## Publication and contact

Search indexing stays disabled, matching the existing link-sharing preference. Institutional roles and real media are attributed. Service formats are starting points for a conversation. The site uses no fabricated clients, testimonials, prices, quotes, or outcome statistics.

The inquiry form drafts a message in the browser. It does not send email or store submissions, and the page says so before and after drafting. Visitors copy the message and paste it into Tyler's verified college contact form. Direct delivery needs a confirmed consulting address or booking link and, if a form backend is used, an operated service. Never expose a mail-provider secret in browser JavaScript.

Vimeo loads only after the visitor presses play, and the player is removed when the dialog closes. Playback depends on Vimeo's availability and embedding policy.

## Release checks

`npm run check` validates syntax, anchors, assets, alternative text, image dimensions, engagement-to-inquiry routing, the four pathway cards, the decorative logo, the no-JavaScript safeguards, the not-sent notice, opt-in video, dash-free copy, and size budgets. GitHub Actions runs the same command for website pushes and pull requests. Manual evidence is in `docs/VERIFICATION.md`.

Before publishing a source change, run the checks and review the affected desktop and phone views. To roll back, redeploy the previous saved version; do not rewrite Git history. Deployment credentials must stay in memory and be passed only through the helper's stdin.

The page uses system fonts and has no runtime dependencies. These are performance measures, not a claimed Lighthouse score.

## Repository

Website source lives beside the existing `skills/` collection. The submodule references and root README are preserved. No third-party skill source is copied into the deployable website.

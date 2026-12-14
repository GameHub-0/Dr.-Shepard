# Dr. Tyler Shephard consulting website

A responsive, dependency-free editorial website for schools, universities, and educators. The visitor can explore proposed consulting areas, interact with the 15-week character formation pathway, play Benedictine College's official Freedom Fellows film, and prepare an inquiry for Tyler's verified contact page.

## Run

```sh
cd website
npm run check
npm start
```

The local preview is http://127.0.0.1:4173. All deployable files live in `dist/`; no build step, package installation, API key, or database is required.

## Edit

- `dist/index.html`: semantic content, proposed service descriptions, source links, and dialogs.
- `dist/styles.css`: responsive layout and design tokens.
- `dist/app.js`: navigation, scroll-aware formation timeline, inquiry preparation, and opt-in video.
- `dist/effects.js`: Scroll chapters, WebGL liquid hover, ink, photo and type effects adapted from GameHub. See `docs/DESIGN.md` for provenance.
- `dist/assets/`: locally bundled photographs and favicon.
- `.openai/hosting.json`: Sites project identity and static output configuration.
- `docs/`: design rationale, provenance, and verification notes.

## Publication and contact

The Site is public to anyone with its link. Search indexing remains disabled, matching the existing link-sharing preference. Institutional roles and real media are attributed; service formats are starting points for a conversation. No fabricated clients, testimonials, prices, or outcome statistics are used.

The inquiry form prepares a message locally. It does not send email or persist submissions. Visitors copy the message and use Tyler's verified college contact form. Direct inquiry delivery is pending a confirmed consulting address or booking link and, if needed, an operated backend. Never expose a mail-provider secret in browser JavaScript.

Vimeo is loaded only after the visitor activates the film. Playback depends on Vimeo's availability and embedding policy. All photographs and the downloadable text bio are bundled locally.

## Release checks

`npm run check` validates syntax, anchors, assets, alternative text, image dimensions, service-to-inquiry routing, no-JavaScript safeguards, opt-in video, and size budgets. GitHub Actions runs the same command for website pushes and pull requests; no dependency installation is needed. Manual visual and interaction evidence is in `docs/VERIFICATION.md`.

Before publishing a source change, run checks and review the affected desktop and phone views. Keep the Site's existing audience. Save and deploy the archive produced by the Sites source workflow. To roll back, redeploy the previous saved version; do not rewrite Git history. Deployment credentials must stay in memory and be passed only through the helper's stdin.

The site hosts Manrope locally and has no third-party runtime dependencies. The initial document does not load a third-party player. These are performance measures, not a claimed Lighthouse score or availability guarantee. Production monitoring and direct delivery need their own operating arrangements.

## Repository

Website source lives beside the existing `skills/` collection. The original submodule references and root README are preserved. Relevant design, writing, and engineering skills informed this build; no third-party skill source is copied into the deployable website.

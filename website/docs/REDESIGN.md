# Redesign brief (claude/consulting-redesign)

Self-authored under explicit creative delegation. The user asked for a distinct design, kept the forest-green identity and Tyler's real photographs, and supplied no new facts. Every claim on the page comes from `SOURCES.md` and the previous version's sourced copy. Decisions below are authored, not quotations.

## Brief

- Audience: university presidents, school leaders, student-development leaders, conference organizers.
- The visitor should believe: Tyler has done this work inside an institution, and there is a clear, low-risk way to start talking to him.
- One action, one label: "Start a conversation".
- Character: scholarly, warm, composed. Closer to a university press than a consulting brochure.
- Assets: the four supplied photographs and the official Vimeo film. Nothing generated.

## Grammar and journey

Chaptered editorial (Scroll Craft grammar 2.2). The page is a long-form profile with ordinary vertical scrolling. No pinning, no scroll hijacking, no video scrubbing. Filmic one-shot and continuous world were rejected because there is no footage to scrub and nothing may be generated; working surface was rejected because this is a person, not a tool.

| Beat | Section | Device | Feeling |
|---|---|---|---|
| Recognition | Hero | Layered arch portrait, question headline | "This is about my students" |
| Credibility | About | Full-width classroom photograph, biography, bio download | Trust |
| Relevance | Engagements | Numbered editorial rows, all content visible | "One of these is mine" |
| Turn | Approach | Dark ground, five-step practice cycle, Upward Bound photograph | Conviction |
| Peak | Character Beyond Competition | Week ruler plus phase tabs | Understanding |
| Evidence | Institutional work | Opt-in film and source list | Confidence |
| Clarity | Questions | Native disclosures | Reassurance |
| Commitment | Contact | Draft, copy, send route with the form beside it | Resolve |

The peak is the pathway. It has the only bespoke interaction and the most room.

## Signature move

A 15-tick week ruler sits above four phase tabs. On desktop the tabs share the ruler's 15-column grid, so each tab is exactly as wide as its phase lasts (3, 6, 3, 3 weeks) and a marker slides along the ruler to the selected weeks. The proportions carry information the previous list did not: the practice phase is twice as long as any other. Tabs follow the WAI-ARIA tabs pattern (arrow keys, Home, End, roving tabindex). Without JavaScript all four phases are printed in order and the controls are hidden.

## Design system

- Colour: forest (#12352b ground, #183f35 brand green from the previous site), bone and paper surfaces, one amber accent taken from Tyler's tie in the portrait. Amber has two lightnesses, one per ground, because the page cuts between light and dark sections. All measured text pairs clear 4.5:1 (see `VERIFICATION.md`).
- Type: a system serif stack led by Iowan Old Style and Palatino for display, a system sans stack led by Avenir Next for text. A serif is used because the subject is academic and the page is editorial. No web fonts are loaded, which keeps the CSP at `default-src 'self'` and the page free of font swaps.
- Shape: one recurring arch (the portrait and its outline) as a collegiate motif. Corners are otherwise 4px. One shadow on the page, under the hero caption card.
- Hero layers: forest ground, amber arch outline, arch portrait, caption card, headline. On wide screens with scroll-driven animation support the portrait drifts down 24px and the outline up 24px over the first screen. Tyler is never cut out of his photograph.
- Mobile: portrait first, then the question. Navigation becomes a labelled Menu disclosure with large serif links. The ruler stays; tabs become a two-by-two grid.
- Motion: one entrance on the hero, a short fade-up as sections enter, the ruler marker, hover and focus states. All of it is off under `prefers-reduced-motion`, and content is visible by default if JavaScript does not run.

## Skills read and applied

- `skills/agent-skills/skills/frontend-ui-engineering/SKILL.md` with `references/accessibility-checklist.md`: semantic structure, APG tabs, focus management, tokens and spacing scale, the "AI aesthetic" list to avoid, breakpoints to test.
- `skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/SKILL.md` with `references/taste.md` and `references/uniqueness.md`: brief under delegation, grammar choice, feeling curve with one peak, signature move, layered hero, hard rules (no scroll cue, no section counters, sparse eyebrows, no em dashes, no invented numbers, transform and opacity only). Its paid image-generation toolchain, engine, and screenshot harness were not used: the brief forbids generated imagery and the page needs no scrub video.
- `skills/humanizer/SKILL.md`: copy edited for staging, forced triads, inflation, sales language, and dashes.
- `skills/agent-skills/references/performance-checklist.md`: responsive `srcset`, explicit image dimensions, lazy loading below the fold, a prioritised hero image, deferred script, system fonts, third-party player behind a facade.
- `skills/agent-skills/skills/shipping-and-launch/SKILL.md`: pre-launch checklist headings used for the verification list; rollout sections do not apply to a static draft.

## Content decisions to confirm

- The Freedom Fellows photograph shows three students. The previous alt text said Tyler was in it. The new alt text describes the students only.
- The classroom photograph is captioned "Tyler teaching" with no course or date, because none is sourced.
- "A dean who still teaches" is an authored heading based on his sourced roles, not a quotation.
- The canonical link and `og:image` pointing at the live Site were removed so this draft does not claim to be the live page. Restore them at deployment.

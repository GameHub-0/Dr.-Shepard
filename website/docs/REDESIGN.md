# Redesign brief (claude/consulting-redesign)

Self-authored under explicit creative delegation. The user asked for a distinct design, kept the forest-green identity and Tyler's real photographs, and supplied no new facts. Every claim on the page comes from `SOURCES.md` and the previous version's sourced copy. Decisions below are authored, not quotations.

## Brief

- Audience: university presidents, school leaders, student-development leaders, conference organizers.
- The visitor should believe: Tyler has done this work inside an institution, and there is a clear, low-risk way to start talking to him.
- One action, one label: "Start a conversation".
- Character: scholarly, warm, composed. Closer to a university press than a consulting brochure.
- Assets: the four supplied photographs and the official Vimeo film. Nothing generated.

## Grammar and journey

Chaptered editorial (Scroll Craft grammar 2.2). The page is a long-form profile with ordinary vertical scrolling. Two places pin with `position: sticky` (the classroom photograph and the pathway cards); nothing hijacks the scroll and there is no video scrubbing. Filmic one-shot and continuous world were rejected because there is no footage to scrub and nothing may be generated; working surface was rejected because this is a person, not a tool.

| Beat | Section | Device | Feeling |
|---|---|---|---|
| Recognition | Hero | Layered arch portrait, headline revealed line by line | "This is about my students" |
| Credibility | About | Classroom photograph that shrinks into a framed card as you scroll, biography, bio download | Trust |
| Relevance | Engagements | Numbered editorial rows; a photo follows the pointer on hover, inline thumbnails on touch | "One of these is mine" |
| Turn | Approach | Dark ground, five-step practice cycle drawn as a labelled circle, Upward Bound photograph | Conviction |
| Peak | Character Beyond Competition | Four phase cards that stack as you scroll | Understanding |
| Evidence | Institutional work | Expanding photo strip, opt-in film, source list | Confidence |
| Clarity | Questions | Native disclosures | Reassurance |
| Commitment | Contact | Draft, copy, send route with the form beside it | Resolve |

The peak is the pathway. It has the only bespoke interaction and the most room.

## Signature move

The four phases of the 15-week pathway are cards that pin under the header and stack as you scroll, each a little lower than the last, so the semester builds up into a pile you can see. Each card carries a 15-cell week bar with its own weeks filled in (3, 6, 3 and 3), which keeps the proportion the earlier ruler showed: the practice phase is twice as long as any other. Earlier cards recede slightly as the next one covers them. Stacking runs only at 48rem wide and 40rem tall or more, so a tall card can never hide text on a phone; there the cards are an ordinary list. Without JavaScript or with reduced motion all four are plain, readable cards.

## Effects added after the reel review

Five effects from the reference reels, plus a logo, each tied to real content:

1. Logo reveal: a made-up arch monogram ("TS" inside the hero's arch shape) draws its outline, then the letters and name fade in on load. It is a placeholder mark, not an official brand, and is decorative (`aria-hidden`) beside the real name.
2. Masked headline: the hero question rises line by line from behind a mask.
3. Shrinking photo: the classroom photograph fills the screen, then scales down to a rounded card as the About section scrolls in. The portrait still leads the page, as the brief asks.
4. Hover reveal: on a mouse, a photo follows the pointer over each engagement row. On touch the same photos show inline. They repeat photos described elsewhere, so they are marked decorative.
5. Practice cycle: Notice, Name, Reflect, Practice, Return drawn as a circle that traces itself when it scrolls into view, with an SVG title giving the whole sequence to screen readers.
6. Photo strip: four real photographs as expanding panels (click, focus or hover). Each opens to its credit. Below 40rem they stack vertically.

Rejected from the reels: particle portrait and liquid distortion (they alter Tyler's photograph), before/after (implies outcomes), spiral gallery (too few images), the "venom" button (wrong tone).

## Design system

- Colour: forest (#12352b ground, #183f35 brand green from the previous site), bone and paper surfaces, one amber accent taken from Tyler's tie in the portrait. Amber has two lightnesses, one per ground, because the page cuts between light and dark sections. All measured text pairs clear 4.5:1 (see `VERIFICATION.md`).
- Type: a system serif stack led by Iowan Old Style and Palatino for display, a system sans stack led by Avenir Next for text. A serif is used because the subject is academic and the page is editorial. No web fonts are loaded, which keeps the CSP at `default-src 'self'` and the page free of font swaps.
- Shape: one recurring arch (the portrait and its outline) as a collegiate motif. Corners are otherwise 4px. One shadow on the page, under the hero caption card.
- Hero layers: forest ground, amber arch outline, arch portrait, caption card, headline. On wide screens with scroll-driven animation support the portrait drifts down 24px and the outline up 24px over the first screen. Tyler is never cut out of his photograph.
- Mobile: portrait first, then the question. Navigation becomes a labelled Menu disclosure with large serif links. Pathway cards stop pinning, hover photos become inline thumbnails, and the photo strip stacks vertically.
- Motion: logo draw and masked headline on load, a short fade-up as sections enter, the shrinking photo, stacking cards, pointer photo, cycle draw and strip, plus hover and focus states. Scroll effects run only when JavaScript adds a `motion` class, which it does only when `prefers-reduced-motion` is not set. Content is visible by default if JavaScript does not run.

## Skills read and applied

- `skills/agent-skills/skills/frontend-ui-engineering/SKILL.md` with `references/accessibility-checklist.md`: semantic structure, disclosure buttons with `aria-expanded`, focus management, tokens and spacing scale, the "AI aesthetic" list to avoid, breakpoints to test.
- `skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/SKILL.md` with `references/taste.md` and `references/uniqueness.md`: brief under delegation, grammar choice, feeling curve with one peak, signature move, layered hero, hard rules (no scroll cue, no section counters, sparse eyebrows, no em dashes, no invented numbers, transform and opacity only). Its paid image-generation toolchain, engine, and screenshot harness were not used: the brief forbids generated imagery and the page needs no scrub video.
- `skills/humanizer/SKILL.md`: copy edited for staging, forced triads, inflation, sales language, and dashes.
- `skills/agent-skills/references/performance-checklist.md`: responsive `srcset`, explicit image dimensions, lazy loading below the fold, a prioritised hero image, deferred script, system fonts, third-party player behind a facade.
- `skills/agent-skills/skills/shipping-and-launch/SKILL.md`: pre-launch checklist headings used for the verification list; rollout sections do not apply to a static draft.

## Content decisions to confirm

- The Freedom Fellows photograph shows three students. The previous alt text said Tyler was in it. The new alt text describes the students only.
- The classroom photograph is captioned "Tyler teaching" with no course or date, because none is sourced.
- "A dean who still teaches" is an authored heading based on his sourced roles, not a quotation.
- The arch monogram is invented for this draft. Replace it or confirm it with Tyler before launch.
- The canonical link and `og:image` pointing at the live Site were removed so this draft does not claim to be the live page. Restore them at deployment.

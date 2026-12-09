# Redesign brief (claude/consulting-redesign)

Self-authored under explicit creative delegation. Every claim on the page comes from `SOURCES.md` and the previous version's sourced copy. Decisions below are authored, not quotations.

## Brief

- Audience: university presidents, school leaders, student-development leaders, conference organizers.
- The visitor should believe: Tyler has done this work inside an institution, and there is a clear, low-risk way to start talking to him.
- One action, one label: "Start a conversation".
- Character: scholarly, composed, high craft. Closer to a university press than a consulting brochure.
- Assets: the four supplied photographs and the official Vimeo film. Nothing generated or altered.
- Revision (December 8, 2026): the owner asked for Benedictine College's colours instead of the original forest green, a better logo, and the highest-craft effects that suit the site, placed where they carry meaning.

## Colour

Benedictine College publishes no brand guide that could be found. The two brand colours are taken from the fills in the college's own logo file (`benedictine.edu/wp-content/themes/main/images/logo.svg`): red `#AF1232` and grey `#A5A5A6`, on white. Black completes the Ravens' red and black.

| Token | Value | Use |
|---|---|---|
| Red | `#AF1232` | Keystone, accents, contact section, primary buttons |
| Ink | `#151314` | Dark sections, body text |
| Grey | `#A5A5A6` | Labels on dark grounds |
| Grey ink | `#5C5A5B` | Secondary text on light grounds (the logo grey is too light for text there) |
| Paper / Stone / White | `#F8F7F4` / `#EEECE8` / `#FFFFFF` | Light sections and cards |

Using the college's colours on a personal site raises a confusion risk. The page keeps its existing safeguards: no college logo or wordmark, the "Is this an official Benedictine College website? No." answer, and the footer line "A personal professional website, separate from Benedictine College."

## Logo: the keystone

An arch drawn in two lines, a red keystone at its crown, and a TS monogram beneath. The keystone is the stone that holds an arch together, which is the site's argument about character in education. The arch repeats the hero portrait's shape, the doorway photograph, the engagement photo frame and the Upward Bound frame; the keystone shape is reused for bullets, the marquee separators and the bio card tab. The mark is decorative (`aria-hidden`) next to the real name, and a seal version in the footer sets "Character · Belonging · Whole-person education" around it. It is invented for this draft and needs Tyler's approval.

## Journey and effects

Chaptered editorial grammar. Each effect sits where it explains something.

| Beat | Section | Effect | Why here |
|---|---|---|---|
| Arrival | Curtain | The keystone mark draws itself, the keystone drops in, the curtain lifts (about 1.3 s, once per load) | Introduces the mark and its meaning before anything else |
| Recognition | Hero | A dark cover. The question is set very large across the full width and *becoming?* crosses in front of Tyler's arch portrait. Lines rise, *becoming?* is wiped in and underlined in red, the arch is unveiled, its outline draws and the keystone drops with a ripple. On wide screens each layer shifts by a different amount with the pointer, and scrolling pulls the headline lines apart. On phones the portrait comes first and the question stays on the first screen | The question is the point of the page; the layering puts Tyler and the question in one image |
| Credibility | About | A red panel sweeps across the classroom photograph and reveals it; the photo then drifts slowly inside its frame as you scroll | A deliberate beat before the biography without taking over the page |
| Relevance | Engagements | The four engagements are pages on a pinned horizontal track: each page pairs its photograph in an arch with the offer; a roman numeral and four-segment bar show progress; keyboard focus moves the track to the focused page (wide landscape screens) | Lets each offer have the whole screen in turn; owner asked for this treatment |
| Turn | Approach | The approach sentence lights up word by word as it is read; the practice cycle is pinned and advances Notice, Name, Reflect, Practice, Return with the scroll, the ring drawing in red | Reading pace equals practice pace |
| Peak | Character Beyond Competition | The four phases travel sideways under a 15-week ruler that fills week by week; the current phase is highlighted | A semester is a timeline, so it moves like one |
| Evidence | Institutional work | Full-width film frame settles from inset to full size; the play disc leans toward the pointer | The only motion picture on the site gets the cinematic treatment |
| Pause | Marquee | The six focus areas drift and speed up with scrolling | A breath between proof and practical questions |
| Clarity | Questions | Native disclosures open with a height transition where supported | Calm, predictable |
| Commitment | Contact | Benedictine red ground, magnetic primary button | The one place the colour floods |
| Close | Footer | Seal ring turns with scroll; the name rises in large type | Signature |

Removed: the arch "doorway" zoom on the classroom photograph (owner did not like it) and the sticky engagement photo frame. Also removed from the earlier version: the pointer-following photo (it covered text), the expanding photo strip (it repeated photos), the stacking cards (replaced by the horizontal semester).

## Behaviour by device and preference

- Reduced motion or no JavaScript: no curtain, no pinning, no scroll effects. All content, all four phases and every caption are in the HTML and readable. `boot.js` decides this before first paint.
- Phones and tablets: no pinned tracks or pinned cycle; the engagements and phases become vertical lists and the cycle draws in place. The classroom wipe still plays.
- Mouse only: magnetic button and play disc.

## Type and layout

System serif (Iowan Old Style, Palatino) for display and system sans (Avenir Next, Segoe UI) for text; no web fonts, so the CSP stays at `default-src 'self'`. Headlines are large and tight; labels are small uppercase with wide tracking; one italic accent word per heading.

## Skills read and applied

- `skills/agent-skills/skills/frontend-ui-engineering/SKILL.md` with `references/accessibility-checklist.md`: semantic structure, focus management, tokens and spacing scale, the "AI aesthetic" list to avoid, breakpoints to test.
- `skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/SKILL.md` with `references/taste.md` and `references/uniqueness.md`: grammar choice, feeling curve with one peak, signature move, layered hero, transform and opacity only, no scroll cue. Its image-generation toolchain was not used: the brief forbids generated imagery.
- `skills/humanizer/SKILL.md`: copy edited for staging, inflation, sales language, and dashes.
- `skills/agent-skills/references/performance-checklist.md`: responsive `srcset`, explicit dimensions, lazy loading, prioritised hero image, one scroll loop on `requestAnimationFrame`, third-party player behind a facade.
- `skills/agent-skills/skills/shipping-and-launch/SKILL.md`: pre-launch checklist headings for the verification list.

## Content decisions to confirm

- The keystone logo is invented for this draft. Replace it or confirm it with Tyler before launch.
- Confirm Tyler is comfortable using Benedictine's colours on a site that is separate from the college.
- The Freedom Fellows photograph shows three students. The alt text describes the students only.
- The classroom photograph is captioned "Tyler teaching" with no course or date, because none is sourced.
- "A dean who still teaches" is an authored heading based on his sourced roles, not a quotation.
- The canonical link and `og:image` pointing at the live site were removed so this draft does not claim to be the live page. Restore them at deployment.

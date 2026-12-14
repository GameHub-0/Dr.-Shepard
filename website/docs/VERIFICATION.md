# Verification

Checked November 16, 2026 using the local browser preview and the project's dependency-free check command.

## Passed

- JavaScript syntax, unique document IDs, one primary heading, internal anchor targets, and local asset references.
- Desktop layout at 1440 pixels, intermediate layouts at 1024 and 768, and phone layouts at 390 and 320. No document-level horizontal overflow at these widths.
- Initial version: official portrait, student-conversation image, and generated oak loaded successfully. Hero foreground note moved above the caption after an overlap was found.
- Main mobile navigation opens, navigates to a selected section, and closes.
- All four coaching phases populate the correct panel; ArrowRight changes tabs and transfers keyboard focus.
- Official Vimeo film loads and plays. The player exposes captions, a transcript, volume, and playback controls. Escape closes the dialog and removes the iframe, stopping playback.
- Inquiry service choice carries into the form. An example inquiry produces the expected message and explicitly says it has not been sent. Copy succeeds. No external contact form was submitted.
- Native FAQ disclosure opens and reveals its explanation.
- Reduced-motion emulation leaves content visible, with no hidden reveal sections. The emulation was reset after testing.
- Inquiry helper text contrast fixed after tablet visual inspection. Final computed text color is #5b675e on #f7f6f0.
- No browser error or warning logs were recorded during the checked interactions.
- No-JavaScript safeguard is present: inquiry fields begin disabled, with a direct contact fallback. No local or session storage and no submission fetch are used.

## Limits

This is a tested presentation website, not an enterprise compliance certification. A full assistive-technology audit, automated accessibility audit, multi-browser matrix, operational monitoring, and backend lead-delivery testing were not performed. Hosting must honor `_headers` for those response headers to apply; the static preview uses basic MIME and cache headers. Contact delivery depends on the external college form. Consult the README for the remaining public launch decisions.

The development preview initially used Python's HTTP server. A Node-only preview script is included for future use. Static assets require no compilation or external package installation.

## Photo update — November 16, 2026

- Replaced the oak with the genuine LinkedIn classroom photograph; checked the source post and selected the fourth image.
- Tyler’s official portrait is now first in the hero’s DOM and visual order on desktop and mobile.
- Reviewed desktop (1280px) and phone (390px) screenshots: both images load, Tyler’s face is visible, and captions remain clear. Confirmed no horizontal overflow at 1280px, 390px, or 320px.
- Mobile menu navigates to the approach and closes. No browser warnings/errors during these checks.
- `npm run check` passes after updating image references and source credits. Existing interactive features were unchanged; their earlier verification remains documented above.

## Meet Tyler photo replacement — November 16, 2026

Replaced the second portrait with the user-supplied classroom WebP. Verified the image loads at its original 2000 × 1000 resolution, Tyler remains visible in the desktop crop, and the full landscape is shown on a 390px phone layout. No horizontal overflow at desktop or phone width. `npm run check` passes.

## Consultancy upgrade — December 8, 2026

- Rebuilt services as editorial rows with expandable formats and clear engagement steps. Verified native disclosure opening and the educator-development inquiry selection.
- Sticky navigation tracks the visible section. The semester guide uses real document anchors, sets the active phase, and transfers focus to the selected stage. All four phases are available without JavaScript.
- Retained the official portrait, user-supplied classroom photo, LinkedIn teaching photo, and college film. The downloadable speaker bio uses the sourced professional biography.
- Reviewed the desktop hero, service layout, and timeline. Measured no horizontal overflow at 390, 768, 1024, and 1440 pixels. Corrected the contact area's minimum content width and the 320px header; the final 320px recheck also passed with no horizontal overflow.
- Mobile menu opened, navigated to About, and closed. A local example inquiry produced the correct text and an explicit “not been sent” message. No external form was submitted.
- Vimeo playback displayed successfully. Escape closed the dialog, removed its iframe, and returned focus to the play control. Browser error/warning log was empty during these checks.
- Reduced-motion emulation produced zero hidden reveal elements and automatic (non-smooth) document scrolling. Emulation was cleared after testing.
- The dependency-free check now protects descriptive image alternatives, intrinsic dimensions, engagement routing, opt-in video, and media/code budgets in addition to existing checks. Local media totals 848,227 bytes; compressed HTML/CSS/JS is approximately 17.5 KB. These are file-size measurements, not a Lighthouse score or network benchmark.
- GitHub Actions configuration runs the same check for website changes. Public sharing and the existing noindex policy are retained.

Direct email delivery remains pending a confirmed consulting contact destination. No full screen-reader audit, cross-browser matrix, uptime monitoring, or backend delivery verification is claimed.

## Benedictine color and design review, December 14, 2026

Reviewed the page against all 15 patterns in the referenced Reel. The current design removes the ivory surface, italic headline accents, scattered slogans, raised portrait note, multi-layered image treatment, repetitive labels, and decorative motion. Service questions now open into the relevant options. The four week ranges in the semester guide represent actual program dates.

The local preview had no horizontal document overflow at 320, 390, 768, 900, 1024, 1280, 1440, and 1920 CSS pixels. Visual review covered the opening, phone classroom crop, service disclosures, and teaching section. All four photographs loaded. Checked the mobile menu, keyboard service expansion, inquiry topic selection, local message preview, active semester phase and focus, Vimeo controls, Escape dismissal, and return of focus. No external message was sent. Browser logs showed no errors or warnings during the checks.

The project checks passed with 848,483 bytes of local assets and 13,405 bytes of compressed HTML, CSS, and JavaScript. These file measurements do not predict network speed. The existing limitations on assistive-technology and cross-browser testing still apply.

## December 14, 2026 motion update

Checked the opening and classroom photo before and after the reveal. Tested pointer tracking and scroll-linked photo and text changes at 1190 × 790. The teaching image moved from −0.6 to −33.6 CSS pixels as the highlighted passage advanced from 20 to 23 words. Toggling reduced motion removed the parallax transform and restored unsplit text. Checked 390 and 320 pixel phone widths for overflow, opened the phone menu and expanded the first service. The classroom image now waits for a visible slice of the photo before starting. The delivery check includes effects.js in the 32 KB compressed code budget.

## December 14, 2026 identity and WebGL redesign

Verified the new angular TS mark, monochrome portrait, headline, and shader in the in-app browser. The shader reached its running state, stopped on pause and on scroll away, and resumed on play. Enabling reduced motion restored a still opening. The film button launched the official dialog. Escape removed its iframe and restored focus. No horizontal overflow appeared in the checked viewports from 320 through 1920 pixels. The local asset total is 877,484 bytes including the variable font and license.

## December 14, 2026 classroom and audience update

Checked the scroll and button paths through all three photos and back. Fixed a sticky layout gap by moving scroll space from padding into the hero’s content box. Reviewed the speaking crop at 1280 × 600 and the gallery at 390 × 844. Checked layouts at 320, 390, 1024, 1152 and 1440 CSS pixels. At 320 × 568, enabling reduced motion removed the pin and left photo buttons working.

Tested the three audience links, the expanding Speaking photo, focus on the workshop and school disclosures, the photographic headline, the 23-word highlight, the Weeks 10–12 phase and the WebGL poster canvas. The browser reported no errors during the checks. The automated delivery check measured 28,393 bytes of compressed HTML, CSS and JavaScript and 877,484 bytes of media.

## December 14, 2026 portrait cover and integrated audience chapters

Verified the revised cover at 1440 × 768, the stacked tablet view at 768 × 1024 and small phone layout at 320 × 568. Scrolled through the three audience scenes at 390 × 844 and checked their destinations. Confirmed pointer activation for Schools, Universities and Educators, keyboard navigation to campus advising and focus on the corresponding service summaries. With reduced motion enabled the pinned area released and the audience buttons remained usable. Tested the Speaking panel in the biography gallery. The local delivery check measured 30,280 bytes of compressed HTML, CSS and JavaScript and 877,599 bytes of media.

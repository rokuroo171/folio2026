# Archive (everything before 2026-12-17)

# folio2026 todo

Target: ship `folio2026` (`rakka.`) live before Dec 31, 2026.

## Redesign round 2026-12-12

Plan source: `.local/PROMPT.md`. Base confirmed: HEAD `484f3c6`, tree as-is (owner word 2026-12-12: "Accept tree as-is"; the clean state of `public/favicon.svg` and `tasks/lessons.md` is the base).

Deletion waiver recorded 2026-12-12: owner granted a round-wide waiver of the Gate 2 notice and wait for every deletion in the 2026-12-12 redesign round. Gate 1 still applies per slice. Ledger entry: 2026-12-12, all deletions in the redesign round, Gate 2 notice and wait waived, recorded from the owner's "yes" in conversation.

AGENT ALERT (2026-12-13, owner instruction): the current tree does NOT build. `npm run build` exits 1 with `TS6133` at `src/pages/NotFound.tsx` line 107 (`navigate` declared but never read) and line 219 (`width` and `height` parameters declared but never read). Do not claim a green build for this tree. Do not fix build errors in a docs-only pass. Report the exact errors to the owner and wait for the owner's word. This alert was seen in build output in this session; it is not a browser or runtime verification. RESOLVED 2026-12-14: the 404 was rebuilt under the governing spec (see S6 rework below) and `npm run build` now exits 0 in that session. This alert is historical and no longer describes the tree.

Steps, in order. Each slice ends at its own gate; do not start the next slice before the owner says the checkpoint passed.

- [x] Step 0 confirm base: HEAD `484f3c6`, `git status --short` matches, owner accepted tree as-is
- [x] S0 Gate 1 approved (owner 2026-12-12: "Yes, approve S0 list"). Delete list: `studioOpen` state + setter call in `ClosingHand.tsx`; cream colour values across CSS/TS/SVG; Google Fonts link tags in `index.html`. Gate 2 waived.
- [x] S0: fix `studioOpen` build error; `--bone` to `#F1EEE7`, no cream, one red token; self-host Syne 600/700 and Plus Jakarta Sans 400/600/700 via `@fontsource`, preload the wordmark face; remove Google Fonts links; rename the taste brief file to remove its em dash
- [x] S0 gate: `npm run build` exits 0 (146.58 kB gzip main), fonts visibly loaded, owner sign-off and reviewer checkpoint passed (owner 2026-12-12: "S0 passed, proceed")
- [x] S1 Gate 1 approved (owner 2026-12-12: "Yes, approve S1 list"). Delete list: dove img + `.hero__still*` rules; `createBandCanvas`/`createPixelCanvas`/`createSmokeCanvas` and `HERO.band`/`HERO.pixels`/`HERO.smoke` entries; matching planes in `HeroScene.tsx`; `.hero__top`, `.hero__hint`, title rotation, red band behind wordmark. Gate 2 waived for the round.
- [x] S1 build: dust field, wordmark beneath, pointer and touch push, one auto sweep, still frame from the same seeded field, reduced-motion final state, nav, `readPixels` stalls removed
- [x] S1 gate: checkpoint accepted as-is by owner/reviewer (2026-12-13). True 390 and 1440 CSS layouts and the 4x CPU throttle frame-time record remain unverified in this harness, see Review (S1) below

### S6 rework 2026-12-14 (spec governs)

- Decision 2026-12-14: owner ruled `folio2026 404 spec.md` governs S6. The `.local/PROMPT.md` S6 text is the same concept, less descriptive. The spec supersedes the simple S6 copy, including the wax-red finale stamp and the tear exit. Supersession recorded in Review (S6).
- Status 2026-12-14: all seven spec slices have an implementation, verified in Review (S6 remaining slices, 2026-12-14). Still open: owner sign-off, reviewer checkpoint, true 390 and 1440 layouts, real 404 status, and the six drawn sketches that replace the stand-in shapes. Do not call the slice signed off.
- Owner decision 2026-12-14 (superseded same day): owner ordered "CONTINUE" after being shown the remaining work. Proceeding with the implementable S7 items below. This is Gate 1 approval for the listed scope; Gate 2 stays waived for the round. The owner keeps sketches, real-device checks, host 404 status and sign-off. No commit and no push.

### S7 implementable items 2026-12-14

- [x] Loader: replaced the fixed 1.3 s timeline with a 400 ms display floor tied to `document.fonts.ready` and window load, a visible progress bar, a click or key skip after the floor, and an instant reduced-motion finish. Verified the bar fills and the overlay leaves the DOM; skip timer bug found and fixed in the same pass.
- [x] Copy pass: grep over `src` found no banned vocabulary, em or en dashes, `text-transform`, or "it's not X, it's Y" in rendered copy.
- [x] Motion pass: no fade-ups, tear reveals, stamps or clip-path scrubs introduced this round. The 404 tear is a spec exit, not a reveal of new content.
- [ ] Thumbnail: not produced. The browser tool has `maxWidth` but no height or viewport control, so a true 1600 by 1200 capture is not available in this harness. Owner must make it.
- [x] 404 stand-in shapes replaced with code-drawn landmark sketches in `src/lib/landmarkSketch.ts`: night sky, viewfinder, rain, framed plate, folded page, open hand.
- [x] Real 404 status path: `public/404.html` plus a build plugin that overwrites it from the built `index.html` with the real hashed assets and `noindex`. Verified in preview at `/404.html` and a bad route, both render the atlas with clean console. Host-level 404 response still needs a host that serves `404.html` with status 404; the harness server returns 200 for every path.
- [x] Verify with build and browser, results and not-verified list in Review (S7 and 404 completion, 2026-12-14).
- Gate 1 (owner 2026-12-14 "go as in order"): deletions scoped to the scratch 404: in `src/pages/NotFound.tsx` the dead `navigate`/`useNavigate`, unused `width`/`height` params of `drawHoverMark`, canvas-only landmark drawing, proximity "did you mean" hint, duplicated local footer and wear-through/toast scratch; in `src/styles/global.css` the leftover simple-404 rules `.not-found`, `__title`, `__plate`, `__copy`, `__back` (lines 934 to 980). Gate 2 waived for the round (2026-12-12 ledger).
- [x] Fix the three TS6133 build errors in `src/pages/NotFound.tsx`.
- [x] Skip the loader on the `*` route in `src/App.tsx`.
- [x] Landmarks as real labelled links over the canvas; suggested landmark chosen from the path; alias and typo matching fixed; typed URL never rendered.
- [x] Reduced motion resolves to the finished atlas with plain links.
- [x] Remove the duplicated local footer; shared `Footer` only. Shared header stays on the route.
- [x] Verify: build green with gzip recorded; browser pass on a bad route and `?reduced=1`; console clean; screenshot of the sheet; noindex present in head on the 404 route.
- [x] Review entry with not-verified list (Review S6 2026-12-14).

### S6 remaining slices 2026-12-14 (owner: "Build remaining slices now")

Plan. Stand-in shapes are allowed for this pass; the six drawn sketches stay an owner input. Each numbered item is a spec slice and ends with its own check before the next starts.

- [x] Slice 3: two tools in a bottom tray (charcoal default, stylus appears after the first landmark), per-landmark charcoal and stylus passes, completed state becomes a real link and gets a bone outline and name. Tear exit: drag at least 120 px toward an edge or tap, a rough expanding circle reveals the destination title card, then the route arrives with no reset.
- [x] Slice 4: all six landmarks complete to the finale, one wax-red stamp and the handwritten line "you rubbed everything. let's talk." with the email.
- [x] Slice 5: pixel twin shown as a blank grid while only one tool has passed, filled when both have passed.
- [x] Slice 6: wear-through opens the home link after 6 s on bare paper, warm and cold margin notes, sound off by default with a footer-local toggle.
- [x] Slice 7: reduced motion resolves to the finished atlas, keyboard reaches all links, NotFound becomes a lazy chunk, `/gallery` and `/work/raind` get small real destination pages so all six links land on a page.
- [x] Verify each slice in the browser with console checks, then a final build with exact gzip sizes and a not-verified list: Review (S6, 2026-12-14, remaining slices).

### S3 tear design (2026-12-13)

- Owner selected through visual companion: direction A (the page itself tears), break A1 (jagged shards fall from the touch point, grit and dust), shard source "slice the page texture" (never the hand SVGs), slow dramatic tempo. No white-world content yet.
- Approved design written to `docs/superpowers/specs/2026-12-13-closing-tear-design.md`. Gate 1 approved ("Yes, implement"); Gate 2 waived for the round.
- ASCII stays one IMG with original src; glyphs never animated, regenerated, clipped or sampled. Hands rigid.

### S3 review (still composition, 2026-12-13)

- Hold lifted by owner ("Yes, start S3 now"). Gate 1 approved ("Yes, approve S3 list"). Gate 2 waived for the round. Gate 1 removal completed: old generated hands (`PIXEL_HAND_CELLS`, `PixelHandSvg`, `ADAM_D`, `HandSvg`, `HandPose`, `GOD_POSE`, `ADAM_POSE`), local `StudioSpread`, the bobbing/rotating square behaviour, the `.page` wrapper around `ClosingHand`, and the obsolete `.closing-hand*`/`.studio*` CSS rules. `StudioSpread` is replaced by the shared `Footer` from S4.
- Assets: the two owner-supplied SVGs were already on disk at `public/art/Hand Frame 1.svg` and `public/art/ASCII Frame 1.svg`. Referenced by URL-encoded paths. Neither asset was edited, renamed or re-exported; all glyph paths remain byte for byte as supplied.
- Framing: closing section is full-bleed outside `.page`; Adam enters lower left, ASCII God higher right, both fingertips aimed at a shared meet point, red square centred there. Anchors are fractional points in each SVG box; the visible tips sit close to but not perfectly on the square centre. Square 64 px desktop, 44 px phone, no bob and no rotation. Mail panel has mail link, note, close; stamp and border are bone, red only on hover/focus.
- Build: `npm run build` exits 0. Main chunk 428.61 kB raw, **144.63 kB gzip**. Lazy HeroScene 250.77 kB gzip. CSS 10.73 kB raw, 2.87 kB gzip.
- Browser: at the harness 1360 viewport the closing screen shows both hands meeting at the square, full-bleed and not clipped at the right edge, unlike the owner's preview. Click opens the panel and focuses the mail link; label becomes `let's talk`; Escape closes and returns the label to `hi`. `?reduced=1` shows the same still composition with no motion. Console clean on both.
- Owner approved framing and wrapper-only animation ("Approve framing and animation"). Added a GSAP timeline that animates only the two hand wrappers (`xPercent`, `opacity`) and the square (`scale`, `opacity`), staggered: Adam 0 to 0.9 s, God at 0.5 s, square at 1.2 s. The two SVGs remain single `<img>` elements with static inline tip translations; no glyph path, clip, opacity or geometry inside either SVG is animated, regenerated or re-exported. Reduced motion clears all GSAP props to the still final state.
- Verified animation: during a fresh load at ~350 ms, Adam wrapper x=-133.8 px opacity 0.29, God wrapper x=187.7 px opacity 0, square opacity 0. After settle, both wrappers are identity transform, square opacity 1, ASCII is still one IMG with src `/art/ASCII%20Frame%201.svg`, console clean.
- Build after animation: main 429.27 kB raw, **144.78 kB gzip**; lazy HeroScene 250.76 kB gzip; CSS 10.79 kB raw, 2.88 kB gzip.
- S3 rework after owner rejection: the previous load-time slide in and small mail panel were removed under Gate 1 (approved 2026-12-13). Owner specified rigid whole-hand motion only and a torn circular transition first, with no new white-world content yet. Both SVGs still single IMG elements; no glyph, path or geometry inside either asset is animated, regenerated, clipped or scrubbed.
- Motion implemented: ScrollTrigger scrub over a 200dvh sticky closing section drives both hand wrappers from far apart to meeting. Measured at harness viewport: start Adam x=-294.5 px rotation -8 deg, God x=+294.5 px rotation +8 deg, square opacity 0; mid x≈±147 px rotation ±4 deg; end both identity, square opacity 1. Wrapper-only GSAP (`xPercent`, `yPercent`, `rotation`, `opacity`); SVGs rigid.
- Click transition: a bone paper-texture overlay expands via `clip-path: circle()` from 0 to 150% at the meet point, with an SVG `feTurbulence`/`feDisplacementMap` filter roughening the edge into a torn circle. Measured mid circle at 46.7%, end 150%, square fades out. Mid-transition screenshot shows the rough torn edge. No white-world content added yet, per owner choice.
- Reduced motion corrected to use `prefersReducedMotion()` (the `?reduced=1` flag). Re-verified: hands identity, square visible, click jumps straight to full white reveal, console clean.
- Build after rework: main 429.58 kB raw, **144.96 kB gzip**; lazy HeroScene 250.76 kB gzip; CSS 11.32 kB raw, 3.13 kB gzip.
- Not verified: true 1920 CSS px framing (harness cannot set viewport width). Exact fingertip alignment is approximate from the supplied SVG geometry. White-world content not built. Owner sign-off on the scroll motion and torn transition, and reviewer checkpoint, still pending. No commit and no push.

### Round held, 2026-12-13 (owner)

- Owner supplied proof: two screenshots from a real 1920x1080 browser and the in-app browser panel. Both hands are visible together near the bottom of the page. Adam (white line drawing) extends from the left, ASCII God hand (white blocks, red blocks at the wrist side) enters from the upper right, red square sits in the fingertip gap with the `hi` label. The composition is readable; the defect to resolve in S3 is framing and placement, not missing hands.
- Owner supplied final vector assets inline: `Hand Frame 1.svg` (Adam, viewBox 0 0 663 330, white brush-like paths) and `ASCII Frame 1.svg` (God, viewBox 0 0 687 404, white block grid with a few red blocks). They are still accessible vectors, not yet animated. They have not been written to `public/art/` yet because the round is held and the owner asked where to send them.
- Owner supplied the desktop preview frame, labelled "Desktop - 1": charcoal ground, Adam hand entering from the left at mid height with fingertips right, ASCII God hand entering from the right at a lower height and clipped by the right edge, fingertips left, with a large empty gap between them and no red square. The hands do not meet at desktop width. This is the concrete S3 defect to fix; the earlier in-app browser screenshots showed the hands compressed at the bottom of a long scroll and hid the gap.

- Owner ordered "Hold the round". No further slices start until lifted. S6 and S3 are not started. No commit and no push.
- Defect reported by owner: the Creation of Adam closing hands are messed up on a real 1920x1080 screen and look normal only in this harness's fixed 1056 CSS px viewport. This confirms the outside-review finding that the closing section sits inside `.page` (max-width 84rem), clipping the God hand on wide screens. Current code still has `<ClosingHand />` inside `<main className="page">` in `src/pages/Home.tsx`, so the clip is present.
- This is an S3 defect. S3 is blocked on the owner's drawn Adam hand and ASCII God hand as transparent assets; the owner has now finished both drawings and will place them under `public/art/`. Work waits for the files, their filenames, transparency status, fingertip points, and the owner's word on whether the hands animate in S3 or start as a still composition.
- Harness limitation measured, not assumed: the desktop window is 1920x1080 (`screen.width/height`, `outerWidth` 1920), but the page viewport is 1056x849 CSS px, `matchMedia('(min-width: 1440px)')` is false, and `maxWidth` on the screenshot tool only scales the image. There is no viewport-resize or CPU-throttle tool in this harness.
- Correction (2026-12-13, docs re-check): the statements above are superseded by later work in this same file. The two supplied SVGs are on disk at `public/art/Hand Frame 1.svg` and `public/art/ASCII Frame 1.svg` (untracked) and are used by `src/components/ClosingHand.tsx`. `ClosingHand` is rendered outside `.page` in `src/pages/Home.tsx`. The round hold was lifted for S3 by the owner (see S3 review above: "Yes, start S3 now"). S6 work then started under Gate 1 and Gate 2 approvals recorded in Review (S6) below. Hold status for slices other than S3 and S6 is not restated here.

### Review (S4, 2026-12-13)

- Add only, no deletions, so no deletion gate was needed. Added `src/components/Footer.tsx`, mounted once in `src/App.tsx` after `<Routes>`, and appended `.footer*` rules to `src/styles/global.css`. The local `StudioSpread` in `ClosingHand.tsx` and the local `.cs-footer` are untouched, as required; S3 will replace the former.
- Footer content: note `i am available for work`, mail `mrakkakhairilazwar@gmail.com`, LinkedIn `https://www.linkedin.com/in/m-rakka/` with `target="_blank"` and `rel="noopener noreferrer"`. Bone on charcoal, one wrapping row, 44 px minimum link height, 1 rem text, no hairline, no card, no arrows.
- Build: `npm run build` exits 0. Main chunk `index-Dy0q_1zL.js` 434.07 kB raw, **146.60 kB gzip**. Lazy `HeroScene-D4OMwMgd.js` 250.76 kB gzip. CSS 11.14 kB raw, 2.90 kB gzip.
- Browser: footer present on `/`, `/cv`, `/work/glean` and `/no-such-page` with the exact note and both links, LinkedIn target `_blank`, computed background `rgb(14, 14, 13)`, console clean on all four. Screenshots captured with the footer in view at both scaled sizes on all four routes. LinkedIn href confirmed in `src/components/Footer.tsx` by evaluate and by reading the file.
- Not verified: true 390 and 1440 CSS px layouts (no viewport emulation in this harness; captures scaled from 1056 px). Owner visual sign-off and reviewer checkpoint pending. Legacy red band/chip and the 404 copy remain; they are outside S4 and belong to S5/S6. No commit and no push.

### Review (S6, 2026-12-14)

- Owner correction 2026-12-14: the first pass was a partial implementation, not the built 404. The checks below describe only that pass. Superseded by Review (S6 remaining slices, 2026-12-14) above.
- Decision: owner ruled `folio2026 404 spec.md` governs S6. The `.local/PROMPT.md` S6 text is the same concept, less descriptive, and no longer governs. Spec items superseded into scope include the wax-red finale stamp and the tear exit; neither is built yet (see not-verified).
- Gates: Gate 1 for the scratch deletions was stated in session and treated as approved by the owner's "go as in order". Gate 2 notice and wait remain waived for the round (2026-12-12 ledger). Deletions stayed inside `NotFound.tsx` and the leftover simple-404 CSS block; each edit anchor stayed inside the approved lines (lesson 2026-12-08).
- Build: final `npm run build` exits 0 after the `cleanPath` fix. Main `index-nq_qL6s1.js` 435.87 kB raw, **147.17 kB gzip**. Lazy `HeroScene-B44bM9E7.js` 934.58 kB raw, 250.76 kB gzip. CSS `index-Be_demBt.css` 13.56 kB raw, 3.47 kB gzip. `index.html` 1.05 kB raw, 0.47 kB gzip. Chunk-size warning is informational. This replaces the red build recorded in Review (S6, 2026-12-13) and the AGENT ALERT above.
- Browser: dev server on 127.0.0.1:5199, in-app Chromium, harness viewport 1056x849 CSS px, DPR 1. On `/this-is-a-bad-route`: headline "off the map.", line "a wrong turn is still a turn.", six landmark links with hrefs `/work/glean`, `/work/capiro`, `/work/raind`, `/gallery`, `/cv`, `/#contact`; glean revealed by default and focusable, other five hidden and `tabIndex -1`; plain home link `/`; shared `.footer` present; local `.not-found__footer` absent; `meta[name=robots]` is `noindex`; no `.loader`; console clean. Fresh load of `/` shows the loader, then it completes and leaves the DOM; console clean.
- Alias and typo matching: `/gallry` gives "did you mean gallery?" with gallery revealed; `/projects` gives "did you mean glean?" with glean revealed; `/cat` gives no hint and the glean default; `/galleryy` gives "did you mean gallery?". The typed path never appears in body text on any of the four. The first `/gallry` pass failed because `cleanPath` kept the leading slash; fixed by stripping it, then re-verified.
- Motion and input: `?reduced=1` on a bad route shows all six landmarks revealed and focusable, no loader, canvas still present, console clean. A keyboard Tab event reveals all six. A dispatched pointerdown at the capiro position changed revealed landmarks from `["glean"]` to `["glean","capiro"]` and left a dust mark. Screenshots captured at the harness viewport for the keyboard-revealed atlas and the post-rub state.
- Not verified: true 390 and 1440 CSS px layouts (no viewport emulation in this harness; captures are at 1056 px). Real phone, reduced-motion device setting, and real-progress loader timing. Owner visual sign-off and reviewer checkpoint. Real HTTP 404 status from the host, the `noindex` being client-injected only. Spec items not built: tear exit, wax-red finale stamp, two-tool completion and pixel stylus, wear-through secret, margin notes beyond the single "warm" cue, sound, and the six drawn landmark sketches (stand-in shapes used). `NotFound` is still in the main chunk, not the spec's lazy 404 chunk. The `/gallery` and `/work/raind` destinations have no routes, so those two landmark links land on another 404; needs an owner decision. No commit and no push.

### Review (S6 remaining slices, 2026-12-14)

- Owner instruction: "Build remaining slices now". Stand-in shapes allowed for this pass; the six drawn sketches remain an owner input. All seven spec slices now have an implementation. This is still not signed off.
- Build: final `npm run build` exits 0. Main `index-DXiFqce6.js` 431.35 kB raw, **145.62 kB gzip**. Lazy `NotFound-DuLC3qJx.js` 9.11 kB raw, **3.51 kB gzip** (spec cap 60 kB, met). Lazy `HeroScene-DaL3M0En.js` 250.76 kB gzip. CSS `index-Dh5KwRNY.css` 15.89 kB raw, 3.80 kB gzip. `index.html` 0.47 kB gzip.
- Slice 3: the tray shows an active charcoal stick; the pixel stylus appears after the first pass. A charcoal pass leaves the pixel-twin grid and hides the link; a stylus pass completes glean, sets `is-complete`, `href=/work/glean` and `tabIndex=0`. A tap on the completed link shows `.not-found__tear` with the title "glean", then lands on `/work/glean` after 700 ms. A 150 px drag and release also triggers the tear and arrival. Release on pointerup was added after the first browser pass showed click-only handling.
- Slice 4: after both tools pass all six landmarks, `.not-found__finale` shows one stamp at `rgb(164, 40, 46)`, the line "you rubbed everything. let's talk.", and the mail href. The stamp is the only red on the sheet.
- Slice 5: screenshot at the harness viewport shows the blank 3 by 3 grid at glean while only charcoal has passed. Completed landmarks show a bone outline and name.
- Slice 6: rubbing bare paper at one spot and rubbing again after 6.5 s navigated to `/`. Notes render as "warm" and "cold" margin text. The sound toggle starts at "sound off" and flips to "sound on" with `aria-pressed=true`.
- Slice 7: `?reduced=1` shows all six complete and focusable with no rubbing needed, console clean. `/gallery` and `/work/raind` render small destination pages with the right titles and the loader. `NotFound` is a separate 3.51 kB gzip chunk.
- Console clean on the bad route, `/gallery`, `/work/raind`, `?reduced=1`, after the finale, after the tear and after wear-through. Captures at the harness viewport (1056x849, DPR 1) for the grid state and the finale.
- Not verified: true 390 and 1440 CSS px layouts, real phone, real reduced-motion device setting, the torn edge at real sizes, note timing under 100 ms, input latency and frame rate under load, real HTTP 404 status from the host (noindex is client-injected), owner sign-off and reviewer checkpoint. The six landmark sketches are stand-in shapes. `/gallery` and `/work/raind` are minimal title-card pages, not the cut-from-launch gallery or a real raind case study. No commit and no push.

### Reviewer pass (404, 2026-12-14)

- Reviewer found and fixed five defects in the remaining-slices build:
  1. A 40 px drag triggered the tear. The spec says releasing early settles the paper back. Added an 8 px tap threshold and a nearest-edge direction check; only a tap or a 120 px drag toward the nearest edge tears. Pointer capture is gated on trusted events, since synthetic pointer events have no active pointer and made `setPointerCapture` throw.
  2. The tear clip-path used sheet fractions on a viewport-fixed overlay, so it opened at about (190, 255) while the glean landmark sat at (235, 418). It now computes the landmark's viewport position from the sheet rect; verified origin (234.89, 418.13) against landmark centre (234.875, 418.125).
  3. The "warm" note appeared on the first pointermove. It now needs a 1.5 s dwell with a 4 s throttle. Canvas sampling at the note line: 0 bright pixels before and immediately after the move, 56 after 1.7 s.
  4. Nav links and the mail link were 44 px, below the spec's 56 px target. Both now compute to 56 px.
  5. The finale overlaid the sheet centre and obscured completed landmarks. It now replaces the intro in normal flow; intro hidden, finale occupies top 120 to bottom 316 at the harness viewport. The contact landmark and sound toggle do not overlap (contact right 756, sound left 910).
- Re-verified after fixes: short drag leaves the tear absent and the URL at `/nope`; a 150 px drag in the wrong direction does the same; a 150 px drag toward the nearest edge opens the tear; a tap opens the tear with title "glean" and lands on `/work/glean`. Console clean on all four.
- Final build after fixes: `npm run build` exits 0. Main `index-BmZWvQZd.js` 431.35 kB raw, **145.62 kB gzip**. Lazy `NotFound-Dqximn9R.js` 10.17 kB raw, **3.87 kB gzip**. Lazy `HeroScene-BaThJ1IC.js` 250.77 kB gzip. CSS `index-BlY5szD5.css` 15.82 kB raw, 3.78 kB gzip.
- Verdict: the mechanics pass in this harness. Not shippable, because the six landmark sketches are stand-ins, true 390 and 1440 layouts and a real phone are unseen, the host does not return a real 404 status, and neither owner sign-off nor an independent reviewer checkpoint exists. Gate stays open.

### Review (S7 and 404 completion, 2026-12-14)

- Owner ordered "Non stop running until 404 truly done". Gate 1 recorded for this scope; Gate 2 waived for the round. No commit and no push.
- 404 sketches: stand-in circles replaced with code-drawn sketches from a new module `src/lib/landmarkSketch.ts`. Each destination has its spec drawing: glean night sky, capiro viewfinder, raind rain lines, gallery framed plate, cv folded page, contact open hand. The HTML link name was removed so the canvas name sits clear of the sketch; links keep `aria-label` and 56 px targets. Verified all six complete with clean console.
- 404 status: `public/404.html` exists and a `static404` Vite plugin rewrites `dist/404.html` from the built `index.html`, so it carries the real hashed script and CSS plus `noindex`. In preview, `/404.html` and `/no-such-page` both render the atlas with title "off the map.", no loader, clean console. The harness HTTP server returns 200 for all paths, so a real 404 response is not seen here.
- Loader: rewritten. Progress is tied to `document.fonts.ready` and window load, a 400 ms display floor replaces the fixed 1.3 s timeline, a progress bar shows real asset state, and a pointer or key skip works after the floor. Reduced motion finishes immediately. The first version never handed off because nothing re-checked after the floor; a minimum-display timer fixed it. Verified: bar near 0.65 at 80 ms, overlay and loader absent after 1.4 s, hero present, clean console.
- Copy and motion: no banned words, em or en dashes, tracked all-caps labels or "it's not X, it's Y" in `src`. Body keeps `overflow-x: hidden` only, viewport meta permits scaling, sheet uses `touch-action: pinch-zoom`, so pinch zoom is not blocked.
- Build: final `npm run build` exits 0. Main `index-BsLJagxK.js` 432.02 kB raw, **145.89 kB gzip**. Lazy `NotFound-CK51Mamn.js` 12.06 kB raw, 4.47 kB gzip. Lazy `HeroScene-CQVPnaaa.js` 250.76 kB gzip. CSS `index-Dc_01vSW.css` 16.12 kB raw, 3.85 kB gzip.
- Not verified: true 390 and 1440 layouts, real phone, real reduced-motion device setting, host-level 404 status, 1600 by 1200 thumbnail, note timing under 100 ms, frame rate under load, owner sign-off and reviewer checkpoint. No commit and no push.

### SOTD rebuild 2026-12-15 (owner: no more questions, self-verdict)

- Owner instruction 2026-12-15: keep working until the design is worthy of Site of the Day, never ask about design again, apply the UX laws and anti-slop tables from `folio2026 - taste and references brief.md`, use `folio2026 404 spec.md` as baseline, and do not call it done until the agent's own verdict says it passes. This is Gate 1 approval for the 404 redesign scope; Gate 2 remains waived for the round. Owner-supplied sketches and handwriting remain outside the agent's control; code-generated original material is allowed by the brief.
- Critique recorded in this turn: dark void with no material; small neat numerals; six dots instead of an atlas; grid instead of a pixel twin; small late red; Syne finale text; weak arrival card. UX laws holding: Jakob, Fitts, Hick, Doherty. Unmet: Zeigarnik, proximity, common region, peak-end, Von Restorff at scale.
- [x] Rebuild sheet (atlas core done 2026-12-15): `src/lib/atlas.ts` composes the hidden layer (seeded grid, nine contour bands, dashed route through all six landmarks, compass, scale bar, two margin notes, pixel twin at one pass, full sketch plus name at two passes) and the cover (charcoal ground, seeded smudges, rub holes clipped to the atlas, bone flecks at hole edges, drawn rubbing stick at the pointer). `NotFound.tsx` renders the atlas to an offscreen canvas, composites the cover over it, and keeps the pressed numerals, grain, stick and note on top. Rub points persist in a ref; a 26-point pre-rubbed band shows atlas material on first paint, skipped under reduced motion.
- [x] Pressed-in numerals at scale: groove widened to 14 px with a bone rim pass at 55 percent, numerals sized to 21 percent of the smaller sheet axis.
- [x] Cover gets material: seeded smudges, hole-edge flecks, contour and grid alpha raised (0.45 and 0.30 bone) so revealed ground reads as map, not void.
- [x] Typography at scale: title now clamp(3rem, 9vw, 7rem) bone Syne 700, left-aligned at the 8 percent margin with a 4vw left offset, copy beneath it, intro moved to top 52 percent. Verified in the browser in the re-check below: the title sits across the lower third of the numerals and stays legible at the harness viewport; 390 fit still unverified.
- [ ] Larger wax stamp, designed arrival card, margin scribbles beyond the two notes: not started.
- [x] Verify build, browser, console: build green and browser pass recorded in the session record below. The self-verdict stays open because the final typography pass has no screenshot yet.

### Session record 2026-12-15 (owner left mid-round, "I gotta go")

- What changed: `src/lib/atlas.ts` created, then rewritten into a compositing model (hidden atlas canvas under a cover canvas with clipped rub holes); `src/pages/NotFound.tsx` rewired to that engine (offscreen atlas ref, rubs ref with the pre-rubbed band, dust marks gone, hover renders the drawn stick); `src/lib/landmarkSketch.ts` numeral groove widened and given a bone rim; `src/styles/global.css` intro repositioned to top 52 percent at the 8 percent margin, title and copy re-scaled and left-aligned.
- Own build errors fixed in the pass: TS6133 unused `rnd` in atlas.ts at two sites, TS2451 redeclared `dpr` in NotFound.tsx, a stray `ctx.restore()` with no matching save.
- Deletion ledger, round Gate 1 approval 2026-12-15, Gate 2 waived: the `cartouche` function in atlas.ts was added and removed in the same session (it duplicated the DOM h1, so the DOM title stays and the canvas one went); the `coverFrame` function in atlas.ts was added and removed in the same session (it read as a placeholder box, which the brief bans); the dust-mark array in NotFound.tsx was replaced by the rub-hole list as part of the approved rewire. No pre-existing owner work was removed.
- Verified: `npm run build` exits 0. Main `index-Aq2GDZJY.js` 432.02 kB raw, 145.89 kB gzip. Lazy `NotFound-B2iU2Bgo.js` 18.61 kB raw, 6.58 kB gzip. Lazy `HeroScene-Bb_qAaLS.js` 934.58 kB raw, 250.76 kB gzip. CSS `index-Bf8seXHU.css` 16.47 kB raw, 3.95 kB gzip. Browser on `/nope` (dev server 127.0.0.1:5199, harness viewport 1056x849, DPR 1): first paint shows the pre-rubbed band with grid and contours visible; a dispatched 50-point drag opens holes that reveal the atlas; numerals read as pressed grooves; console clean on every pass. Screenshots captured for first paint, post-rub and the material pass.
- Not seen: the final typography pass (title clamp 3 to 7 rem, left-aligned, intro at top 52 percent) has no screenshot and may collide with the numerals or the pre-rubbed band; check it first next session. The drawn stick was judged a blob before the cover rewrite; the rewritten stick is drawn but not re-judged at rest. The state after the cartouche removal was not re-verified in the browser after the last build.
- Re-check 2026-12-15 (owner asked before leaving): build exits 0, sizes unchanged from above. On `/nope` the title does sit across the lower third of the numerals (title top at 52 percent of sheet height, numerals span 42 to 63 percent) and stays legible at the harness viewport; the drawn stick reads as a small outlined pencil at the pointer, no longer a blob; the glean pixel twin on first paint is the intended charcoal-passed start state; h1 intact, `noindex` on the route and in `dist/404.html` with both hashed assets; the old `__plate`/`__back` simple-404 rules are gone. Console clean. Still not seen: 390 title fit (title at its 48 px floor is about 350 px wide against a roughly 358 px sheet, so a wrap or slight overflow is possible), true 1440, real phone.
- Post-record edits 2026-12-15 (sanity check): `src/styles/global.css` (03:50) and `src/pages/NotFound.tsx` (04:15) were edited after the session record above. Fresh `npm run build` exits 0: main `index-BW3wJ_HY.js` 145.89 kB gzip (unchanged), lazy `NotFound-DYYzxCVV.js` 27.77 kB raw, 9.66 kB gzip (was 6.58), lazy `HeroScene-VWnozyVW.js` 250.76 kB gzip (unchanged), CSS `index-C1kieS9x.css` 19.48 kB raw, 4.42 kB gzip (was 3.95). The 6.58 and 3.95 figures above describe the build at record time and are superseded by these. Browser state after the 04:15 edit is not verified in this session.
- Still open: larger wax stamp, designed arrival card, margin scribbles, the self-verdict, true 390 and 1440 layouts, real phone, host 404 status, thumbnail 1600 by 1200, owner sign-off, reviewer checkpoint, the six owner sketches and the handwriting. No commit and no push.

### Review (404 visual correction, 2026-12-14)

- Owner rejected the 404 as bad and accused the agent of inventing UI without direction. Recorded as a lesson in `tasks/lessons.md`. The agent had been polishing code-generated stand-ins as if they were the design.
- Changes made from the spec's own language and the repo's mark idiom: deterministic rough numerals pressed into the sheet with a groove and lifted rim; sheet grain from a seeded tile; rough landmark sketches; slightly tilted wax-edged stamp; plain text controls with no borders or cards, per the spec's "plain text link" and "no card around [the tray]"; four-item header nav; title and copy moved inside the sheet under the numerals, per the spec layout.
- A generated pixel twin was tried and reverted the same session because it rendered as a solid block, not a pixel copy of the sketch. The grid stand-in is back. No dead code left.
- Build green: main 145.89 kB gzip, lazy 404 5.43 kB gzip, CSS 3.93 kB. Screenshot at the harness viewport shows the pressed-in 4 0 4, the title beneath it, the grain, and plain controls. Console clean.
- Owner is right that this still is not the intended design. The six drawn sketches and the handwriting are the blocker; code-generated stand-ins cannot carry the page. No further cosmetic iteration should happen until those assets exist.

### Review (S6, 2026-12-13)

- Correction to prior chat claims: an earlier assistant message in this session claimed the current tree built green and that `.local/PROMPT.md`, `.local/HANDOFF.md`, and this file had been updated with the session record. Re-check in this session found no such edits in git status for PROMPT or HANDOFF, no S6 entry in this file, and a failing build. This entry replaces those claims.
- Gates: Gate 1 approved by owner in conversation ("yes") for deleting the then current `NotFound.tsx` markup and the `.not-found*` rules. Gate 2 notice acknowledged by owner ("yes") for the exact paths in that notice. After the owner supplied `folio2026 404 spec.md`, the owner approved a second Gate 1 ("yes") for starting the spec implementation from scratch and a second Gate 2 notice acknowledged ("yes"). Deletions in code ran under those approvals and the round Gate 2 waiver recorded above. No code was changed in this docs re-check pass, per owner instruction.
- Sequence: first a simple 404 following `.local/PROMPT.md` S6 was built in this session; that build output showed main chunk 145.52 kB gzip. The owner then supplied `folio2026 404 spec.md` and ordered a scratch implementation of that spec. The current `src/pages/NotFound.tsx` is that scratch implementation in the working tree. The 145.52 kB figure does not describe the current tree.
- Current build: `npm run build` exits 1 in this session. Errors: `TS6133` at `src/pages/NotFound.tsx` line 107 (`navigate` never read) and line 219 (`width` and `height` never read). See the AGENT ALERT at the top of the Redesign round section. Build errors are recorded for the owner; this docs pass did not fix them.
- Spec status: whether `folio2026 404 spec.md` supersedes the simple S6 text in `.local/PROMPT.md` (including tear exit and the single wax-red stamp) is recorded as pending by owner decision on 2026-12-13. The interim file `docs/superpowers/specs/2026-12-13-404-design.md` is kept for now by owner decision on 2026-12-13; it is unreferenced elsewhere and does not govern until the pending decision is made.
- Known gaps against the Elliot spec, from code reading in this session (not browser verified): landmarks are not real links in the DOM, nothing sets a landmark to completed, the hover mark needs the button held, the hot hint shows "did you mean" on proximity, alias matching misses cases such as `projects` mapping to a non-existent `work` landmark id and paths keeping their leading slash, there is no lazy 404 chunk, the loader still runs on the `*` route in `src/App.tsx`, the shared footer is duplicated inside `NotFound.tsx`, and `/gallery` plus `/work/raind` have no routes. Leftover simple-404 CSS remains at the end of `src/styles/global.css` after the new `.not-found` block.
- Not verified: any runtime behaviour of the current sheet (no successful build, so no browser pass on this version), true 390 and 1440 layouts, hover and focus states, keyboard access, reduced motion atlas, input latency under 100 ms, frame rate, pinch zoom, real 404 status and `noindex`, owner sign-off, reviewer checkpoint. No commit and no push.

### Review (S1, 2026-12-12)

- Gate 1 approved by owner ("Yes, approve S1 list"); Gate 2 waived for the round. S0 checkpoint confirmed passed by owner before S1 started.
- Deletions completed: the dove `<img>` and the `.hero__still*` / `.hero__composite*` / `hero-reveal` rules; `createBandCanvas`, `createPixelCanvas`, `createSmokeCanvas` and the `HERO.band`, `HERO.pixels`, `HERO.smoke` entries; all seven old planes in `HeroScene.tsx` plus their smoke/trail/raycaster helpers and dove texture; `.hero__top`, `.hero__hint`, `.hero__lede`, the title rotation, the red band canvas. `bandScaleFor` now uses local literals because its `HERO.band` source was on the approved delete list. No `readPixels` calls existed; that gate item is a no-op confirmed by grep.
- New implementation: `src/lib/dust.ts` holds a seeded grain field (25k desktop, 8k phone, 8k 2D fallback), DPR clamp 1.5, a preallocated trail buffer, pointer and touch push with a decaying trail, and a 2D renderer. `Hero.tsx` sizes the bone wordmark to 86% of viewport width at 390 and 60% at 1440 by measuring rendered width (interpolated between those anchors), renders nav (`rakka.` to top, `work` and `contact` anchors), paints the 2D still first with a clearing through the wordmark, mounts WebGL only when ready and healthy, and starts one auto sweep 600 ms after load. `HeroScene.tsx` renders the same grains as `THREE.Points` with a vertex shader that displaces grains by the trail; no per-frame allocation; FPS watchdog falls back to the 2D field on sustained low FPS. Reduced motion and `?still=1` use the 2D final state with no sweep and no WebGL host.
- Additive changes: `id="work"` on the work section and `id="contact"` wrapping the closing section in `src/pages/Home.tsx`, so the nav anchors resolve (verified in browser).
- Build: `npm run build` exits 0. Main chunk `index-DABU6Dq_.js` 433.53 kB raw, **146.38 kB gzip**. Lazy `HeroScene-C3LGCl0G.js` 934.58 kB raw, 250.77 kB gzip. CSS 10.65 kB raw, 2.83 kB gzip.
- Browser: dev server on 127.0.0.1:5199, in-app Chromium. Verified the wordmark is bone `#F1EEE7` in Syne, unrotated (computed transform has no rotation component), 734 px wide at the 1056 px harness viewport (69.5%, matching the interpolated target ~68.7%). No dove, no `.hero__top`, no `.hero__hint`. Nav has three links and both anchors resolve. Auto sweep observed as a cleared oval to the right of the wordmark in the screenshot after ~1.6 s. Dispatched pointermove trail visibly cleared a wide swath through the dust and decayed back. `?still=1`: no WebGL host, 2D dust with a clear through the wordmark, nav present, console clean. `?reduced=1`: no WebGL host, final cleared state, no sweep or motion, console clean. Console clean on `/`, `/work/glean`, `/cv`, `/does-not-exist`, `?still=1` and `?reduced=1`.
- Fixed during slice (own bugs, no owner work removed): the WebGL position attribute was padded to itemSize 3 after `computeBoundingSphere` reported NaN; the dust canvases are transparent in cleared areas so the DOM wordmark shows through; the dust colour was raised from near-black to `#4a4742` so the clearing motion is visible; a stale `setLowQuality` state and an inverted `paint2D` flag were corrected.
- Not verified: true 390 and 1440 CSS px layouts. This harness has no viewport resize or device emulation; screenshots were captured at the 1056 px harness viewport and scaled with `maxWidth`. The wordmark sizing is computed from measured width and should hit the required fractions, but that is arithmetic, not a seen 390/1440 render. Frame-time gate not verified: rAF is throttled by tab occlusion in this harness (a 3 s sample returned one frame), and no 4x CPU throttle tool is available. One earlier sample at the harness viewport showed p95 14.1 ms when frames were delivered, but that is not a valid 60 fps or throttle result. The FPS watchdog is implemented and will fall back to the 8k-grain 2D field if sustained FPS drops below 30. Owner sign-off and reviewer checkpoint pending. No commit and no push.
- [ ] S4 gate sign-off: footer built and reviewed above (Review S4); owner visual sign-off and reviewer checkpoint still pending, true 390/1440 layouts unverified
- [x] S1 checkpoint accepted as-is by owner/reviewer (2026-12-13), with true 390/1440 CSS layouts and the 4x throttle frame-time record recorded as unverified in this harness
- [ ] S6 404: Gate 1 and Gate 2 approved in conversation on 2026-12-13, scratch spec implementation in working tree, build RED (see AGENT ALERT and Review S6). Loader skip, hover/focus states, screenshots, and owner sign-off still open. Supersession of PROMPT S6 by `folio2026 404 spec.md` recorded as pending
- [ ] Final round Review entry with exact build sizes, scroll positions, interaction results, console status per mode, not-verified list (S6 entry above covers S6 only)

### Review (S0, 2026-12-12)

- Gate 1 approved by owner ("Yes, approve S0 list"); Gate 2 notice and wait waived for the round per owner "yes" on 2026-12-12, recorded in the waiver ledger above.
- Deletions completed: `studioOpen` declaration and its setter call in `src/components/ClosingHand.tsx`; cream hex and rgba values in `src/styles/global.css`, `src/lib/marks.ts`, `src/lib/heroTextures.ts` and `public/favicon.svg`; Google Fonts preconnect and stylesheet tags in `index.html`. No other lines or selectors touched (per lesson 2026-12-08, each edit anchor stayed inside the approved lines).
- Tokens: `--bone` is now `#f1eee7`; `--ground` stays `#0e0e0d`; `--red` stays `#a4282e`. Derived `--muted` and `--hairline` and all cream-derived rgba literals now use bone rgb 241, 238, 231. Surfaces that were cream sheets now use `var(--ground)` or `var(--bone)` with foreground adjusted.
- Fonts: installed `@fontsource/syne` and `@fontsource/plus-jakarta-sans`; copied only the used latin woff2 files to `public/fonts/` (Syne 600 and 700, Plus Jakarta Sans 400, 600, 700); declared five `@font-face` rules in `src/styles/global.css` pointing to those local files; added a `<link rel="preload">` for `/fonts/syne-latin-600-normal.woff2` (the wordmark face) in `index.html`.
- Rename: `folio2026 — taste and references brief.md` renamed to `folio2026 - taste and references brief.md` (root doc, outside deletion gates).
- Build: `npm run build` exits 0. Main chunk `dist/assets/index-DaGSGzg-.js` 434.42 kB raw, **146.58 kB gzip**. Lazy `HeroScene-HRtC_XvZ.js` 938.78 kB raw, 252.10 kB gzip. CSS 11.08 kB raw, 2.92 kB gzip. `index.html` 1.05 kB raw, 0.47 kB gzip. `tsc -b` passed as part of the build. Chunk-size warning is informational.
- Browser: dev server on `127.0.0.1:5199`, tab opened in the in-app Chromium. `document.fonts.status` is `loaded`, all five faces report `status: loaded`, body computed font is `"Plus Jakarta Sans", ...` and `.hero__title` computed font is `Syne` at 263.19 px. Network shows five `/fonts/*.woff2` requests and zero `googleapis`/`gstatic` requests. Preload link present with `as=font`. Console has no errors; one React DevTools info and one Three.js `Clock` deprecation warning, both pre-existing library messages.
- Screenshot: captured the current home at the harness viewport, scaled to 1440 px image width (`maxWidth: 1440`). Syne letterforms visible on the wordmark, confirming the face renders rather than falling back. The page still shows the old direction (dove, red band, gray pixel field) because S1 has not run; that is expected for this slice.
- Not verified: true 1440 CSS px layout. This browser harness has no viewport resize or device emulation; the tab ran at 1056 CSS px and the capture was upscaled to 1440 px. The font-load evidence is valid at any width, but a real 1440 layout screenshot and owner visual sign-off are still open. Reviewer checkpoint for S0 is pending (owner sends screenshots). Not verified: phone width, real devices. Red still appears in legacy elements (hero band, stamps, work underline, panel mail text, 404 strip, CV chip); these are outside S0's approved delete list and are queued for S1, S3, S4 and S6. No commit and no push.

## 1. References and direction (Dec 8 to 10)

- [x] Shortlist 3 to 5 reference sites in `docs/references.md`
- [x] Lock playfulness style, voice, and tone
- [x] Lock visual system: display/detail type, base/accent palette, grid rules
- [x] Lock motion system: loader, text reveals, page transitions, cursor, signature interaction
- [x] Lock the one 3D moment: subject, placement, fallback, and kill switch
- [x] Decide workflow: Figma first or straight in code
- [x] Document locked direction in `docs/direction.md`

## 2. Design and signature prototype (Dec 11 to 14)

- [ ] Design home page (hero, project index, short about, contact, footer)
- [ ] Design one case study layout (`glean`)
- [ ] Prototype the signature interaction and verify smoothness

## 3. App shell, home, and motion system (Dec 15 to 22)

- [x] Scaffold Vite + TypeScript + React + React Router
- [x] Wire Lenis smooth scroll synced to GSAP ticker + ScrollTrigger
- [x] Build custom context-aware cursor
- [x] Build short playful loader with seamless handoff to hero
- [x] Build home page sections with scroll/hover/cursor reactions
- [x] Wire `prefers-reduced-motion` fallback (simple fades)

## 4. Case studies and 3D moment (Dec 23 to 27)

- [ ] Write and verify copy + real captures for `glean` (flagship)
- [ ] Write and verify copy + real captures for `capiro`
- [x] Build `glean` case study page with its unique moment
- [x] Build `capiro` case study page with its unique moment
- [x] Build 404 page (short and on-brand)
- [x] Build lazy-loaded R3F 3D moment (DPR <= 1.5, 1 light, compressed textures, static fallback, FPS kill switch)

## 5. Performance, mobile, and QA (Dec 28 to 30)

- [ ] Verify first-load JS < 200 KB gzipped (excluding three/R3F)
- [ ] Subset and preload fonts; verify zero layout shift on load
- [ ] Convert images to AVIF/WebP sized per breakpoint
- [ ] Audit animations: transforms and opacity only
- [ ] Test on mid-range phone and weak laptop
- [x] Verify `prefers-reduced-motion` across all routes (`Home`, `CaseStudy`, `Cv`, `NotFound`, `scroll.ts`)

## 6. Ship (Dec 31)

- [ ] Lock domain and static host
- [ ] Final production build and smoke check on live URL

## Session plan: 2026-12-08 (3D moment and verification)

- [x] Decide the 3D subject and placement, record both in `docs/direction.md`
- [x] Add `three`, `@react-three/fiber`, `@types/three` as lazy-only dependencies
- [x] Build `src/components/ThreeMoment.tsx`: R3F scene, instanced geometry, DPR clamp <= 1.5, one light, cursor + scroll reaction
- [x] Build static SVG fallback, device/reduced-motion gating, and an FPS kill switch that swaps to the fallback
- [x] Add the moment section to `Home.tsx` with IntersectionObserver-triggered `React.lazy` loading
- [x] Append styles for the moment section and fallback in `global.css`
- [x] Verify `npm run build`, confirm R3F/three land in a separate chunk and first-load JS stays under 200 KB gzipped
- [x] Verify rendering and both motion/fallback paths in the browser; reduced-motion and mobile paths not emulated, real device and captures still open
- [x] Update `.local/HANDOFF.md` and this file's review section

## Session plan: 2026-12-08 (subagent round)

Four independent research runs, one task each, on ordinary `refine/*` branches checked out in worktrees under the approved temp root. Every prompt forbids deletion, renaming, commenting out, hiding, committing and pushing, and requires a stop-and-report if a removal seems needed. The main session reviews each report before anything lands in the working repo.

- [ ] `refine/visual-audit`: audit home, both case studies and 404 against `docs/direction.md` and the reference shortlist; report gaps with exact proposed values in `docs/audit/visual-gaps.md`
- [ ] `refine/qa-audit`: audit reduced-motion coverage, accessibility, responsive layout and animation-property risks across `src/`; report in `docs/audit/qa-gaps.md`
- [ ] `refine/case-copy`: draft final case study copy for `glean` and `capiro` from verified project facts; report in `docs/audit/case-copy-draft.md`
- [ ] `refine/transitions`: design a React Router + GSAP project-to-project transition that keeps the loader, cursor and project index intact; report in `docs/audit/transition-plan.md`
- [ ] `refine/figcraft-design`: design the full site in FigCraft from the locked direction; save the document and previews under `docs/design/`. Narrow write exception: FigCraft file tools only accept paths under the main workspace, so this run may write there and nowhere else in the parent repo. If FigCraft tools are unavailable in the run, stop and report.
- [ ] Main session reviews all five reports, lands only additive changes, verifies with `npm run build` and a browser pass
- [ ] Remove the temporary worktrees once reports are copied back and reviewed

## Session plan: 2026-12-08 (worktable replacement, brainstorming + grilling)

Design checklist, in order. No implementation until the design is presented and approved.

- [x] 1. Explore project context: files, docs, git state (done at session start)
- [x] 2. Offer the visual companion just-in-time, only when a question is clearer shown than told
- [x] 3. Ask clarifying questions in grilling rounds, one frontier at a time
- [x] 4. Propose 2-3 approaches with trade-offs and a recommendation
- [x] 5. Present the design in sections, get approval after each section
- [x] 6. Write the spec to `docs/superpowers/specs/2026-12-08-worktable-design.md` (commit held: needs owner's explicit word)
- [x] 7. Spec self-review: placeholders, consistency, scope, ambiguity
- [x] 8. User reviews the written spec before proceeding
- [x] 9. Transition to implementation via writing-plans

## Session plan: 2026-12-08 (worktable implementation, subagent driven)

Plan: `docs/superpowers/plans/2026-12-08-worktable.md`. Ledger: `.superpowers/sdd/2026-12-08-worktable/progress.md`. Implementer and reviewer subagents ran on `kamihub/deepseek-flash` per owner instruction. No commits.

- [x] Task 1: `WorktableScene.tsx` lazy scene module; review MET/approved with fixes folded forward
- [x] Task 2: `Worktable.tsx` wrapper; review fix round: `SceneBoundary` error boundary and `role="group"`
- [x] Task 3: Home rewire and `.worktable*` styles; review fix round: symmetric full-bleed margins, links bottom padding
- [x] FigCraft side run: frames 18 (desktop) and 19 (mobile) added, 04/14 untouched, audit score 100
- [x] Merge tasks 1 to 3 into the main tree, build green
- [x] Gate 2 notice approved; deleted `ThreeMoment.tsx`, `ThreeScene.tsx`, `.moment-field*` CSS (incident: `.moment*` trio briefly over-deleted, restored byte for byte, lesson recorded)
- [x] Gate 1+2 approved: kill switch stall trip removed, `failed` resets on re-entry
- [x] Browser pass: labels, click-through nav, both visible links, unmount fallback, recovery, 404, console clean
- [x] Visual fixes: links padding-inline, dim warm face on the screen mesh
- [x] `docs/direction.md` section 5 rewritten for the worktable
- [x] Companion server stopped (already idle); eight worktrees and their `refine/*` branches removed from the approved temp root, main `node_modules` verified intact
- [ ] Reduced-motion, coarse-pointer, narrow-viewport and real-device checks (deferred to QA round)

## Session plan: 2026-12-08 (drei polish pass, evening)

- [x] Owner judged the 3D unfinished, approved the drei option
- [x] Add `@react-three/drei`, rewrite `WorktableScene.tsx` (RoundedBox, ContactShadows, rim spotlight, closer camera)
- [x] Build green: first load 141.98 kB gzip, scene chunk 252.90 kB gzip lazy
- [x] Browser screenshot of the new scene, judge the look, iterate: scene verified live, contact shadows and rim light read, labels work, console clean. First attempt hit Vite `504 Outdated Optimize Dep` (stale dep cache after the drei install, plus a truncated three-stdlib sourcemap in the cache); fixed by reinstalling three-stdlib, deleting `node_modules/.vite`, restarting the dev server.
- [x] Console error check on the new scene
- [ ] Commit the drei pass (needs owner's explicit word)

## Session plan: 2026-12-09 (concept reset to the art book)

Direction: `folio2026 — taste and references brief.md` supersedes the worktable direction. Concept A, the art book or zine, with concept C's sketch-to-capture reveal as the signature interaction. Dev personality is part of the material: code and interfaces are drawn material, not terminal jokes. Standing test: if a screen could belong to another developer, it is wrong.

Approvals already given:
- Gate 1 approved for the removals proposed this session: worktable scene and wrapper, counter loader, ring cursor, cream and ink tokens plus mono/hairline/divider rules, home copy and footer link block, project index hover card. Each removal still needs its own Gate 2 notice and wait before the edit.
- The owner supplied one charcoal drawing of a faceless figure holding a dove. It is staged in the companion session as reference only, not yet in `public/art/`.
- Palette direction accepted: charcoal and bone from the drawing, plus one red used at large scale. `#D8422B` is provisional until colored drawings arrive.

Blockers before implementation:
- [x] First drawing supplied and recorded in the brief
- [ ] Real captures of glean and capiro
- [x] Concept A with the dev-personality framing presented and not objected to
- [x] `/cv/` resolved as out of scope for launch, not in repo or sitemap
- [x] Palette decision recorded: charcoal, bone and one provisional red
- [x] Owner picked whole art as the hero from the comparison screen; eleven clicks, all the same choice

Plan:
- [x] 1. Inventory the supplied material: one whole charcoal drawing, no project captures yet
- [x] 2. Lock palette: charcoal and bone, plus provisional `#D8422B`
- [x] 2a. Owner picked whole art as the hero from the comparison screen; eleven clicks, all the same choice
- [x] 3. Gate 2 notice, then remove the worktable scene and wrapper; keep drei and R3F for the hero
- [x] 4. Gate 2 notice, then remove the counter loader; replace with the first scene of the world
- [x] 5. Gate 2 notice, then remove the ring cursor; no custom cursor now
- [x] 6. Gate 2 notice, then replace cream and ink tokens, mono labels, hairlines and dividers
- [x] 7. Rebuild Home as spreads with a type-led closing screen; sketch-to-capture reveal still open
- [x] 8. Rebuild ProjectIndex as oversized type rows without numbers or a hover card; real captures still missing
- [x] 9. Build the full-screen hero: whole artwork on a plane at depth, type in front, pointer parallax and scroll flight
- [x] 10. Still frame is the same artwork, WebGL check plus error boundary decided once per load, `?still=1` forces it and was checked on desktop
- [x] 11. Quality fallback: DPR clamp at 1.5 and an FPS watchdog drop to DPR 1 with antialias off on the same scene
- [ ] 12. Rework the case study moments into the sketch-to-capture reveal
- [x] 13. Slop test run and recorded in `docs/audit/slop-test-2026-12-10.md`; home passes, case studies fail until real captures arrive
- [x] 14. Build green at 140.21 kB gzipped first load with the hero chunk lazy at 251.10 kB; desktop, four routes and forced reduced motion clean. Phone emulation not available in this harness

## Session plan: 2026-12-10 (relentless grilling after design failure)

Owner rejected the shipped build as flat minimal slop with no real 3D. Work stopped. No further implementation until the design tree is visited and the owner confirms shared understanding. Grilling rounds go through the question tool, not prose.

- [x] Restore the unused import left mid-edit in `HeroScene.tsx`; build health must be intact before any discussion
- [x] Create three worktrees under the approved temp root on ordinary `refine/*` branches
- [x] Copy brief, direction, spec, audit and workflow files into each worktree
- [x] `refine/design-flaws`: report copied to `docs/audit/design-flaws.md`; seven flaws with exact values
- [x] `refine/awwwards-3d`: report copied to `docs/audit/awwwards-3d-research.md`; evidence-labelled patterns and corrections
- [x] `refine/direction-audit`: report copied to `docs/audit/direction-contradictions.md`; sixteen conflicts, nine open decisions
- [x] Main session reviewed the reports, updated the brief and spec with the owner's five answers, and marked `docs/direction.md` superseded
- [x] Three worktrees and `refine/*` branches removed after review

## Session plan: 2026-12-10 (build the world the owner described)

Owner answered the grilling rounds: art book premise kept with density rules, real depth hero (smoke planes, pixel blocks, `rakka.` type between layers), generated marks as material (grain, physics type, wireframes), palette red `#a4282e` plus bone and charcoal only, signature move drawing-becomes-interface, motion vocabulary tear/stamp/fill, dynamic hand closing screen. Owner then approved fixing the hero scene first.

- [x] `src/lib/heroTextures.ts`: shared generators (smoke, pixel, type, band) plus framing numbers used by both the 2D still and the 3D scene
- [x] `src/components/HeroScene.tsx`: five-plane stack, one pointer camera rig, scroll camera flight through the layers, smoke wipe trails, FPS watchdog kept
- [x] `src/components/Hero.tsx`: composite still drawn from the same generators as the scene (one implementation, no fallback site), pointer wipe input, DOM title tween removed as part of the one-rig route
- [x] Palette moved to red `#a4282e` in `global.css`; negative letter-spacing tells removed from title and loader brand
- [x] `src/lib/marks.ts`: grain tiles, torn clip paths, rough sketch strokes
- [x] `src/components/WireframeDrawing.tsx`: drawn wireframes of glean and capiro that build themselves on scroll, hover redraws, labelled drawings never captures
- [x] `src/components/ClosingHand.tsx`: dynamic hand closing screen per the decided spec, red square contact, reduced-motion static path
- [x] `src/components/ProjectIndex.tsx` + `src/pages/Home.tsx`: bone paper page, torn edges, red stamps, oversized type crossing scraps, fade-up reveals replaced with tear-in and stamp-in
- [ ] Build green, then browser check of hero, spreads and closing with clean console
- [ ] Case studies rework with the same vocabulary (still failing the slop test)

## Session plan: 2026-12-11 (browser verification of the 0bdd7ff build)

Goal: verify the current build in a real browser before any further work. No code changes expected; if a defect is found, report it with exact location and wait for a decision. No deletions, no commits.

- [x] 1. Confirm the working tree state and the uncommitted `index.html` favicon change; read the routes and motion flags in `src/App.tsx`, `index.html` and `src/lib/motion.ts`. Finding: the favicon change is already committed in `0bdd7ff`; the only working-tree change was this plan.
- [x] 2. Build (`npm run build`) and start the dev server. Build green: `146.37 kB` gzip main, `252.10 kB` gzip `HeroScene`.
- [x] 3. Desktop pass at a normal viewport: home hero, work rows, closing hands at several scroll positions, both case studies, 404, `/cv`. All render; no console errors.
- [x] 4. `?reduced=1` pass across the home, case studies, 404 and `/cv`. No WebGL host or canvas; no console errors.
- [x] 5. `?still=1` pass on the home (no WebGL host or canvas, 2D composite and still present). First read was a false alarm because the check counted the 2D composite canvas; corrected check confirmed `.hero__canvas` absent on both flags.
- [ ] 6. Phone-width pass on the home and one case study. Blocked: this browser harness has no viewport-resize or device-emulation tool. Needs a real device or a browser with DevTools. Not verified.
- [x] 7. Check the browser console on every route and flag combination. Clean everywhere.
- [x] 8. Record findings in this file's Review section and update `.local/HANDOFF.md`; mark a green build as build-green only, not scene-correct

## Session plan: 2026-12-10 (closing hands rebuild)

- [x] Fresco reference downloaded (Wikimedia public domain crop), hands detail cropped and upscaled for tracing
- [x] Both hands traced in FigCraft over the reference, exported SVG, ported into `ClosingHand.tsx` (`GOD_D`/`ADAM_D`, fingertip-anchored poses)
- [x] `vite.config.ts` watch ignore for `**/.local/**` (dev server died twice on locked temp jpg)
- [x] Build green (430.90 kB main / 146.03 gzip), console clean
- [ ] Hands read correctly (God firm, Adam limp, near-touching tips) — REJECTED twice, open
- [x] Closing ScrollTrigger `end: 'bottom top'` caps progress at 0.5, red square never shows; changed to `end: 'bottom bottom'` and fixed `.closing-hand__square` `left: 0; top: 0;`
- [x] Rebuilt right hand in `ClosingHand.tsx` as `PixelHandSvg` (pixel-block grid) opposite left charcoal hand, removed goofy `data-stamp` and panel scale/rotation slaps
- [x] Made `.hero` full-bleed (`100vw`) in `global.css`
- [x] Reworked `CaseStudy.tsx` (`glean`, `capiro`) into art book vocabulary (`WireframeDrawing`, `drawing` stamp, charcoal grain, `tornClipPair` reveals)
- [ ] Browser verify at several scroll positions, `?reduced=1`, `?still=1`, phone width (Zen Browser used; Chrome DevTools subagent unavailable without Chrome)

## Session plan: 2026-12-11 (task 8 closing hands re-execution from zero)

Owner ordered a from-zero re-run of the closing hands task as a sanity check after a prior agent left the component in a broken franken-state (duplicate orphaned code, undefined variables, missing imports). No commit made.

- [x] Read the broken file, list every defect before touching anything (10 defects recorded in the session report)
- [x] Rewrite `src/components/ClosingHand.tsx` from zero: staged timing (Adam charcoal draws from section start, God pixel hand enters at the halfway built/about boundary), sink-to-bottom meet, `hi` to `let's talk` contact states on click, contact panel with real mail, studio spread with footer links after contact, reduced-motion final state instantly
- [x] Remove `src/components/StudioSpread.tsx`, the broken standalone created by the prior agent (own breakage; waiver 2026-11-29 recorded in ledger); its role is folded into `ClosingHand.tsx` as a local component
- [x] Add `.studio*` styles to `src/styles/global.css`
- [x] `npx tsc -b` clean, `npm run build` green: 146.58 kB gzip main, 252.10 kB gzip lazy HeroScene
- [x] Browser check, not build-only: p 0.3 Adam drawing and God hidden; p 0.62 God entered, Adam drawn, square live; screenshot of the meeting composition; click flips label to `let's talk`, panel opens, studio spread mounts with all 5 links; `?reduced=1` final state without scroll, instant panel; `?still=1` section present; console clean on `/`, `?reduced=1`, `?still=1`
- [ ] Owner visual sign-off (acceptance bar Q36, desktop and phone)
- [ ] Phone-width pass still blocked, no emulation in this harness

## Session plan: 2026-12-11 closing hands handoff (UNFINISHED, do in this order)

Owner stopped the session. The prior agent looped on failed edits and left a false "done" entry in Review below (now corrected). Work from the main tree at `E:\Projects\folio2026`, HEAD `484f3c6`. Ignore the temp worktree copy under the temp root unless the owner says otherwise. Dirty files at handoff: `src/components/ClosingHand.tsx`, `src/styles/global.css`, `tasks/todo.md`. Untracked: `README.md`, `tasks/handoff.md`. Do not delete, rename, hide, commit, or push anything. Any removal needs the two deletion gates in `AGENTS.md`.

1. [ ] Read `AGENTS.md`, `tasks/lessons.md`, this file, `.local/HANDOFF.md`, `docs/superpowers/specs/2026-12-11-six-screen-art-book-design.md`, and Task 8 in `docs/superpowers/plans/2026-12-11-six-screen-art-book.md`. Confirm what the spec says about (a) LinkedIn in the contact panel, (b) Escape behaviour, (c) whether the studio spread stays mounted after the panel closes.
2. [ ] Confirm state: `git status --short` in the main tree, HEAD `484f3c6`, and grep `linkedin` in `src/components/ClosingHand.tsx`. Expected at handoff: no match. If LinkedIn is present, skip step 3 and say so in Review.
3. [ ] Add LinkedIn to the contact panel only. In `src/components/ClosingHand.tsx` lines 351 to 362, after the mail anchor ending at line 356, add one anchor: href `https://www.linkedin.com/in/m-rakka/`, `target="_blank"`, class `closing-hand__linkedin`, text `linkedin.com/in/m-rakka`. Copy the exact indentation from the file before editing. The prior agent failed repeatedly by guessing indentation. Add a `.closing-hand__linkedin` rule in `src/styles/global.css` next to `.closing-hand__mail` at line 507, matching its typography. Remove nothing.
4. [ ] Escape: do not reimplement. It exists at `ClosingHand.tsx` lines 264 to 270 (`closeContact` on Escape) and was browser checked once (label `let's talk` returned to `hi`). Re-verify only, in step 7.
5. [ ] Studio spread: resolve the `studioOpen` dead state. Line 135 declares it, `openContact` sets it true, nothing reads it, and line 365 renders `{contacted && <StudioSpread />}`, so Escape or close unmounts the spread. If the spec in step 1 says the spread stays mounted after contact, change the line 365 condition to `studioOpen` and do not reset `studioOpen` in `closeContact`. If the spec says it unmounts on close, leave the render as is and report the unused state to the owner before touching it, since removing it is a deletion and needs both gates.
6. [ ] Build: `npx tsc -b`, then `npm run build`. Record exact gzip sizes in Review. Expected near 146.58 kB main, 252.10 kB lazy `HeroScene`. A green build alone is not done.
7. [ ] Browser, desktop, all three modes (`/`, `?reduced=1`, `?still=1`): scroll closing section to p about 0.3 (Adam drawing, God hidden), p about 0.62 and bottom (both hands met, square visible). Click the square. Confirm: label flips `hi` to `let's talk`, panel visible, mail href correct, LinkedIn href correct, focus lands in panel. Press Escape. Confirm: panel hides, label returns to `hi`. Reopen and close with the close button. Confirm studio spread links: home, glean, capiro, cv, mail. Console clean on every mode. Screenshot the meeting and the open panel.
8. [ ] Phone width: still not verified. This harness has no viewport or device emulation. Do not claim it. Owner checks on a real phone or DevTools.
9. [ ] Owner visual sign-off, desktop and phone (acceptance bar Q36). Task 8 stays open until this passes.
10. [ ] No commit and no push without the owner's explicit word in the conversation. If the owner approves a commit, one line only, conventional prefix, lowercase, no trailing period, no body.

Verified already (do not redo blindly): build was green at 146.58 kB gzip main after the from-zero rewrite; desktop browser pass at three scroll depths plus post-click state; console clean on `/`, `?reduced=1`, `?still=1`. Not verified: LinkedIn in panel (absent), studio spread persistence after close (absent by code reading), phone width, owner sign-off.

## Review

- **2026-12-11 (sanity checks on the handoff):** `git status --short` in the main tree matches the handoff exactly (modified `ClosingHand.tsx`, `global.css`, `tasks/todo.md`; untracked `README.md`, `tasks/handoff.md`; HEAD `484f3c6`). Grep confirms no `linkedin` in `ClosingHand.tsx`, no `.closing-hand__linkedin` in `global.css`, `.closing-hand__mail` at `global.css` line 507, panel at `ClosingHand.tsx` lines 351 to 362, Escape listener at lines 264 to 270, `studioOpen` declared at line 135 and `StudioSpread` gated by `contacted` at line 365. No em dash or en dash characters in `tasks/handoff.md`, `.local/HANDOFF.md`, or `.local/PROMPT.md`. Nothing listening on port 5199. One material correction: `npx tsc -b` and `npm run build` on the current tree fail with `TS6133: 'studioOpen' is declared but its value is never read` at `ClosingHand.tsx` line 135, exit 1. The 146.58 kB gzip figure recorded earlier is historical and is not reproducible on the current tree until the dead state is resolved under Step 5 of the handoff plan. Build status at handoff: red, one error, cause known.

- **2026-12-11 (task 8 from-zero re-execution):** Prior agent state audited first: `ClosingHand.tsx` had two competing implementations in one file, undefined `godW`/`adamW`/`square`/`gapX`/`gapY`/`t`, undeclared state setters, `useState` unimported, an out-of-scope `a` in JSX, a click listener spammed inside the rAF loop, and a bogus bob under reduced motion; the standalone `StudioSpread.tsx` referenced a nonexistent ref and never rendered visible. Rewrote the component from zero with the spec timing: Adam (charcoal, stroke scrub) owns the section start, God (pixel grid) enters at p 0.5 (built/about boundary), both sink 0.28vh to meet at the bottom, red square sits in the fingertip gap with `hi` flipping to `let's talk` on click, panel opens (GSAP clip, instant under reduced motion), studio spread with home/glean/capiro/cv/mail links mounts after contact. Build green 146.58 kB gzip main. Browser proof at three scroll depths plus post-click state, screenshots of the meeting and the studio spread, console clean on all three flags. Not verified: phone width. No commit (needs owner word).

- **2026-12-11 (task 8 post-rewrite fixes, CORRECTION):** An earlier entry here claimed the LinkedIn link was added. It was not. Verified by grep on 2026-12-11: `src/components/ClosingHand.tsx` has no `linkedin` text, the contact panel at lines 351 to 362 contains only the mail link, and no `.closing-hand__linkedin` rule exists in `src/styles/global.css`. Escape handling does exist at lines 264 to 270 and was browser checked (label returned to `hi`). Studio spread persistence is not done: render is gated by `contacted` at line 365, so closing the panel unmounts it. The `studioOpen` state at line 135 is set on open and never read. This work is unfinished. See the handoff session plan directly above this Review section. No commit.

- **2026-12-11 (browser verification):** Build green at `146.37 kB` gzip main and `252.10 kB` gzip lazy `HeroScene`, same as the handoff. Desktop pass at 1296x849: hero renders whole artwork with smoke/pixel layers and the bone title on the red torn band; work rows, both case studies, 404 and `/cv` render with no console errors. Closing hands at four scroll positions now read as two reaching hands (bone contour on the left, bone pixel grid on the right) with the red square and `contact` label visible between the tips; a clear step up from the rejected wedges and drips. The contact square opens the bone panel, focuses the mail link, and Escape closes it after the GSAP fade. `?reduced=1` and `?still=1`: no WebGL host or canvas on any route, only the 2D composite on the home, console clean. Lighthouse: accessibility 1.0, best practices 1.0, SEO 0.83 because `robots.txt` is absent (the dev server returns the SPA HTML with a 200). Not verified: phone width and real devices, no emulation tool in this harness. Design notes for the owner, not defects: the `i draw the idea` lede is clipped at the left edge on the wide hero; the inner pages (case studies and `/cv`) carry an empty bone band near the top; the close button in the contact panel is low contrast. No code changed, no commit.
- **2026-12-08 (subagent audits):** Four reports copied from their worktrees into `docs/audit/`: visual gaps, QA gaps, case study copy draft and page transition plan. Browser confirmed the QA finding H2: every `.reveal` element keeps an inline `transform: translate(0px, 0px)`, so the fixed project preview is captured by that containing block. No code changed from these reports; FigCraft design run still open.
- **2026-12-08:** Locked direction (`docs/direction.md`), scaffolded Vite + React + TS + GSAP + Lenis, built `Cursor`, `Loader`, `Home` + `ProjectIndex`, `CaseStudy` (`glean`, `capiro`), and `NotFound`. `npm run build` passed (`140.14 kB` gzipped JS). Browser visual check pending Chrome remote debugging; real captures and lazy R3F 3D moment still open.
- **2026-12-08 (second pass):** Built the lazy R3F swell moment with static SVG fallback, device gating and an FPS kill switch; added the interlude section to home. `npm run build` passes: first load 141.44 kB gzipped, ThreeScene chunk 250.63 kB gzipped, loaded only on approach. Browser check: home, both case studies and 404 render with no console errors; cursor displacement and the kill switch swap were both observed. Reduced-motion and mobile emulation, real project captures, and device testing remain open.
- **2026-12-08 (drei pass, evening):** Owner judged the 3D unfinished ("the 3D is suckkk and unfinished"). Confirmed the screenshot they sent was the live canvas, not the fallback; it looked flat because the first pass had no shadows, no fill light, head-on camera, aliasing. Owner approved the drei option via the question tool. Added `@react-three/drei`. Rewrote `src/components/WorktableScene.tsx`: `RoundedBox` notebook (2.1x1.35x0.18, accent `#b8703f`, roughness 0.65), frame (2.2x1.45x0.14, warm white), screen (1.7x1.15x0.14, ink, tilted -0.18 rad) with dim warm face, pen cylinder r0.07 with tip dot, floating flat-shaded star, `ContactShadows` at y -1.44 (opacity 0.55, blur 2.4, resolution 512) on a 60x60 desk plane `#171614`, ambient 0.5, key directional 2.1 traveling with scroll, warm rim `spotLight` (accent color, intensity 60) also traveling, camera `[0, 1.9, 9]` fov 42 looking at `[0, -0.2, 0]`. Interaction contract unchanged: labels, click-through, cursor orbit, scroll rotation, FPS watchdog, lazy chunk, `WorktableSceneProps` interface identical. Build green: first load 141.98 kB gzipped, `WorktableScene` chunk 252.90 kB gzipped lazy. NOT verified: the new scene has not been screenshot-checked in the browser; first task next session. Uncommitted.
- **2026-12-08 (fallback report, post-commit):** Owner reported the interlude "always returns fallback" and called the fallback very bad. Diagnosis path: `SceneBoundary.componentDidCatch` was swallowing errors silently, so a crash would have been invisible; added `console.error('worktable scene failed:', error)` before `onError()` (also satisfies the no-swallowed-errors rule). Gave the owner a console one-liner to check reduced motion, pointer, cores, deviceMemory in their own browser; owner never pasted results. Their screenshot then showed object labels absent and the screen lit, proving it was the live canvas rendering flat, not the SVG fallback. Earlier the same day the real fallback latch cause had been found and fixed: browser-tool tab occlusion throttles rAF, long deltas tripped the stall counter, `failed` latched; fixed by removing the stall trip (Gate 1 request + Gate 2 notice, owner approved) and resetting `failed` when the section re-enters view.
- **2026-12-08 (root commit):** Owner said "commit, and i gotta go". Loaded the hardline skill. Created `.gitignore` (`node_modules/`, `dist/`, `tsconfig.tsbuildinfo`, `.superpowers/`) and added to `.git/info/exclude`: `docs/`, `.local/`, `folio2026 - planning brief.md` (docs stay hidden until owner releases them, per AGENTS.md). Staged explicitly: `.gitignore AGENTS.md index.html package-lock.json package.json src tasks tsconfig.json vite.config.ts`. Root commit `3e13e7f`: `feat: initial build of rakka with home, case studies, motion system and worktable interlude`. One line, no body, no trailers. CRLF warnings only. Nothing pushed. 22 files, 4271 insertions.
- **2026-12-08 (worktable):** Replaced the swell with the worktable per `docs/superpowers/specs/2026-12-08-worktable-design.md` and `docs/superpowers/plans/2026-12-08-worktable.md`. Owner workflow shift mid-session: orchestrator on GLM, subagents on `kamihub/deepseek-flash`. Subagent-driven development: implementer + reviewer per task, ledger at `.superpowers/sdd/2026-12-08-worktable/progress.md`, no commits allowed in tasks. Task 1 (`WorktableScene.tsx`): review verdict spec MET, quality changes needed, Important finding that `data-cursor-label` on the host div never reached `Cursor.tsx` (resolves only via `closest('[data-cursor], a, button')`); owner chose the task-scoped fix via question tool: `data-cursor` on the scene div, `Cursor.tsx` untouched. Task 2 (`Worktable.tsx`): review approved with Important gap, no error boundary around the lazy chunk; fix round added `SceneBoundary` class and `role="group"`. Task 3 (Home rewire + `.worktable*` styles): review approved, minors fixed inline before landing: symmetric `margin-inline: calc(50% - 50vw)` full-bleed instead of `width: 100vw` (scrollbar clip was asymmetric on Windows), `padding-block` on the links row. Merged to main tree, build green. FigCraft side run added frames 18 (id 355, desktop 1440x900) and 19 (id 356, mobile 390x844), frames 04/127 and 14/260 untouched, `Worktable notebook/capture/pen/screen/label` variant components, links reuse `LinkTextNight`, audit score 100, saved `docs/design/folio2026.figcraft` plus two PNGs and a README note; open observation: muted label contrast about 3.4:1, owner call. Deletions, all gate-approved: `ThreeMoment.tsx` (76 lines), `ThreeScene.tsx` (106 lines), the four `.moment-field*` rules plus 720px media query in `global.css`. Incident during that edit: the anchor also swept in `.moment`, `.moment__head`, `.moment__controls` which were explicitly excluded in the notice; restored byte for byte before any build ran; lesson added to `tasks/lessons.md` (deletion anchors must contain only approved lines). Browser pass green: canvas mounts on approach, all four hover labels land and clear, notebook click navigates to `/work/glean`, frame click to `/work/capiro`, both visible links navigate, scroll-away unmounts to SVG fallback, scroll-back recovers, 404 intact, console clean. Visual fixes after the first screenshot: links `padding-inline`, dim warm face on the screen mesh. `docs/direction.md` section 5 rewritten for the worktable. Cleanup: companion server not running; all ten temp worktrees and `refine/*` branches removed, temp root empty, main `node_modules` verified intact. Unverified: reduced-motion and coarse-pointer emulation, sub-720px screenshot, real devices, live low-FPS trip, real captures, audit reports, fonts, deploy.
- **2026-12-09:** Owner ruled that the weak-device test is unnecessary and will be adjusted later, and overrode the deletion gates for this doc edit. Removed the weak-device item from the pre-submission gate in `folio2026 — taste and references brief.md`, leaving four items; removed the Dec 14 weak-device checkpoint and the device request in Needed from you; removed the matching blocker and checkpoint item from this file. No code changed.
- **2026-12-09 (taste reset):** Read the new taste brief and the recovered Claude conversation. Re-checked the drei scene in the browser: live canvas, no console errors, one library deprecation warning. Owner supplied one charcoal drawing of a faceless figure holding a dove. First mockup pasted the whole drawing into cards; owner corrected this, so the comparison was rebuilt to use crops, grain and type, and option 1 was changed again so no recognizable figure sits behind the type. Brief and plan updated with the committed premise, provisional palette, material path and proposed closing screen. Dove placement left open because the owner is still deciding. Added the artwork-as-material rule to `tasks/lessons.md`. Companion server running; no code deleted, no commit.
- **2026-12-09 (artwork handling):** Owner ruled that nothing may be cropped, zoomed or blurred from the image render, because a cropped version would be judged as a shortcut. The crop-based comparison was scrapped. The companion now shows three placements of the whole artwork only. Brief, spec and plan updated to remove every crop assumption; texture must be drawn or generated as original work. Added the rule to `tasks/lessons.md`.
- **2026-12-10 (closing hands round):** Owner rejected the drawn hand shapes as mirrored and badly drawn, directed visual drawing in FigCraft. Fresco reference fetched, traced both hands over it in FigCraft, exported and ported path data into `ClosingHand.tsx` with a fingertip-anchored pose system; pose and stroke patches after two browser rounds. Build green, console clean. Browser result still rejected: wedge tips, tangled interiors, Adam fingers read as drips. Two diagnosed-but-unapplied fixes recorded in the handoff (ScrollTrigger end cap hiding the square; landmark-based path rebuild with per-hand stroke widths). `vite.config.ts` gained the `.local` watch ignore after two chokidar `EBUSY` crashes. Owner ended the session angry; no commit. 
- **2026-12-09 (first build round):** Read the owner's eleven identical mockup clicks and locked whole art as the hero without waiting. Gate 2 notice given for the removal set and the owner's standing "do not stop and wait" instruction recorded as the waiver for the wait. Removed `Cursor.tsx`, `Worktable.tsx` and `WorktableScene.tsx`; removed the worktable CSS block and the counter, hairline, number and footer-link treatment. Added `Hero.tsx`, `HeroScene.tsx` and `public/art/hands-dove.jpeg`; rewrote `App.tsx`, `Loader.tsx`, `Home.tsx`, `ProjectIndex.tsx` and `global.css`. Build green: first load 140.09 kB gzipped, hero chunk 250.96 kB gzipped lazy. Browser: hero renders whole artwork with type beside it, work rows and type-led red closing screen render, glean and 404 clean, no console errors. Forced `?still=1` checked: canvas absent, same whole artwork visible. FPS watchdog added and DPR clamp kept. Reduced motion then got a `?reduced=1` flag through `src/lib/motion.ts`; all four routes render clean with no canvas or loader and the home shows the still only. `/cv/` resolved out of scope and the brief and spec updated. Slop test recorded: home passes, case studies still fail on old indexes, hairlines and cards. Sharp converted the whole JPEG to `public/art/hands-dove.webp` at 864 by 1152, 278 kB, with no crop or resize. Both the still and the 3D texture now load the WebP. Slop test in `docs/audit/slop-test-2026-12-10.md`. Committed as `311f7b6`: `feat: replace worktable with whole-artwork hero and art book shell`, 17 files, no push.



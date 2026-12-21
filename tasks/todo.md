# todo (2026-12-17 round)

See tasks/board.md for the live board. Old records: tasks/archive.md.

## Current wave

- [x] Check shared project contract and case content against SITE-CONTRACT.
- [x] Verify responsive Work layout at 390, 1024, 1152 and 1440, including reduced motion. QA reported clean geometry.
- [x] Run typecheck and a solo production build. Typecheck exited 0. Build exited 0 with 159.07 kB gzip JavaScript and 8.73 kB gzip CSS.
- [x] Record QA inspection of `shots/qa-section-{390,1024,1152,1440}.png`. Owner visual sign-off remains open.
- [ ] BLOCKED on owner asset `public/work/app-placeholder.webp`. Preserve protected artwork and leave visual approval open.


## Next wave

- [ ] Check for newly supplied owner assets and reference HTML.
- [x] Audit hero, closing, navigation and shared styles against the contract.
- [x] Check reduced-motion closing height in normal, query and system modes at 390 by 844.
- [ ] Run a solo build after any changes and record screenshot inspection at 390 and 1440.
- [ ] Leave owner visual approval and missing artwork open.

## Active review wave

- [x] Review hero note placement and projection at phone width. QA viewed the note on the paper.
- [x] Check motion parsing, plate fallback, navigation, routing and loader.
- [x] Check closing, studio, case study and 404 behavior.
- [x] Run solo build and inspect changed screens at 390 and 1440 in both motion modes. Build exited 0, with 159.45 kB gzip main JS and a lazy hero size warning. QA reported no page or console errors.
- [x] Confirm A4 and Letter CV pagination. Both rendered on one page and both renders were viewed. CV print CSS corrected duplicate URLs, contrast and print background. Final solo build exited 0 and generated CV exists. Home and CV smoke passed at 390 and 1440 in both motion modes.
- [ ] Verify production 404 HTTP status on the deployment host.
- [x] Check hero alignment and fallback at 390 and 1440. QA viewed still, WebGL and curl, confirmed note alignment and reported no shader errors. Forced 2D fallback stopped when idle and woke on pointer input. Latest solo build exited 0 with 159.56 kB gzip main JS and the existing lazy hero size warning.
- [ ] Obtain owner assets and visual approval. Keep protected artwork unchanged.

## Loader to hero redesign

- [ ] Implement the transition under SITE-CONTRACT sections 3 and 6.
- [ ] Check motion modes, first paint, route exclusions and cleanup.
- [ ] Run solo build and view transition and hero at 390 and 1440.
- [ ] Record QA evidence and keep owner approval open.

## Owner correction on plates and closing

- [ ] Obtain owner project captures and `public/work/app-placeholder.webp`.
- [ ] Obtain owner-authorized rigged artwork for true articulated hand movement.
- [x] Check transition boundaries and studio composition at 390 and 1440 in both motion modes. Viewed screenshots showed composed hands at sticky onset, separated labels and no overlap after studio decode.
- [x] Run solo build and record viewed screenshots. Build exited 0 with 161.60 kB gzip main JS. QA reported no blank frames, duplicates, overflow or errors. Earlier loader profiling measured 2.58 to 2.87 seconds and headless screenshot runs took 4 to 5 seconds.
- [ ] Keep owner visual approval open. A Site of the Day result is not guaranteed.

## Current verification and redesign pass

- [ ] Record independent references and identify principles without copying assets or layouts.
- [ ] Inspect the current tree and assign disjoint file ownership before edits. Keep protected owner art unchanged.
- [ ] Repair the reported inverted action and verify the actual hand motion at multiple times. Record whether fingers articulate or only whole hands move.
- [ ] Review loader to hero continuity, hero composition, work plates, studio boundaries, and all routes against the contract.
- [ ] Independently inspect changed screens at 390 and 1440, including scrolled sections and intermediate widths. Check keyboard, touch, reduced motion and error output.
- [ ] Run typecheck and a solo production build. Record exact output, measured sizes and any warnings.
- [ ] Record page scores with reasons and separate verified, partial and broken findings. Leave owner inputs and production-only checks open.

## Hero art direction rework

- [x] Add an original code-drawn charcoal study to the hero sheet, with a clear note area and whole responsive composition. (charcoalSheet.ts faceted relic; 390/1440 shots/final hero parity viewed.)
- [x] Render the same sheet texture in WebGL and the 2D fallback. Keep the curled edge, note, dust, touch and handoff aligned. (Removed sRGB decode mismatch in HeroScene paper/note textures; unified curl max angle 2.75 and two-line note at 150px; still ink threshold matches shader.)
- [x] Inspect 390 and 1440 screenshots in resting, pointer and curl states. Check shader output and console. (shots/final 390/1440 hero, hover, curl-open, still rest/open/closed; only R3F THREE.Clock warning.)
- [x] Run typecheck and solo production build, record measured sizes and any warnings. (tsc 0; build 0; index JS 170.52 kB gzip, CSS 7.22 kB gzip, 404 12.90 kB gzip, lazy HeroScene 254.39 kB gzip; Vite chunk size warning only.)

## Continued high detail pass, 2026-12-19

- [x] Replace crossed strokes with one legible original focal illustration; keep the upper-right note area clean. (Detailed cracked rock with hole, hatching, base, pebbles; note clear of rock at 390 and 1440.)
- [x] Remove the visible triangle mesh grid in reduced motion and verify the 2D fallback against WebGL. (shots/final 390/1440 still, reduced and WebGL match.)
- [x] Recheck desktop dust direction, pointer curl and the forced-still curl affordance after scene changes. (tools/check-interactions PASS at 390/1440/1152; forced-still button present, Enter opens and closes, ring hidden at rest.)
- [x] Fix and independently verify `/work/this-site`; keep `/work/rakka` compatibility behavior intentional. (shots/solo case shots 390/1440 viewed; routes 200 in solo QA log.)
- [x] Fix Work and About headings colliding with the fixed header at phone and wide viewports. (shots/solo and shots/final 390/1152/1440 viewed.)
- [x] Keep scrolled About copy from visually competing with the transparent fixed navigation. (Header ground is opaque; scrolled shots viewed.)
- [x] Inspect the updated hero at 390 and 1440 in normal, reduced and still modes; inspect and score every route independently. (All screens viewed; owner scoring and sign-off remain open, agent scores not self-approved.)
- [x] Run a solo typecheck and production build after all writers finish; record exact output and measured bundle sizes. (2026-12-21 tsc 0; build 0; sizes above.)
- [x] Report missing owner captures and rigged hand artwork as blocked inputs. Do not mask them with generated substitutes.

## Work editorial rework

- [x] Audit the current Work and ProjectPlate structure, route links, copy, and available owner captures.
- [x] Recompose the rows with strong editorial hierarchy and project-specific rhythm without adding fake project imagery or claims. (Text-only editorial rows while captures are missing.)
- [x] Keep phone, tablet, desktop, hover, keyboard, touch, and reduced-motion states legible and non-overlapping. (390/1152/1440 geometry checked; hover and keyboard focus red fill with 2px bone stroke; reduced clean.)
- [x] Capture and inspect the complete Work section at 390, 1152, and 1440 after the route and style changes land. (shots/final 1152 top/mid, hover/focus 1440, reduced 390/1440, solo 390/1440 viewed.)

## Closing and Art Space rework

- [x] Audit the cutscene-to-studio timeline and remove opacity fades from its entrance and exit. (No opacity in closing/studio CSS or components; notfound keyframes are transform-only.)
- [x] Rebuild the arrival as a continuous page/action reveal with gentle, legible motion and no overlay crossing the studio. (Burst hole opens onto studio; shots/final cut 1150/1650/2000 and studio 390/1440 viewed.)
- [x] Recompose Art Space as an editorial layout around the whole protected dove artwork, captions, study pair, note, and contact. (shots/final 390/1440 studio and reduced studio viewed.)
- [x] Preserve owner hand and ASCII SVGs byte-for-byte; report whether the existing path structure supports finger articulation. (public/art untouched; whole-path and band animation only, true finger articulation blocked on rigged artwork. Phone hands resized to 43vw so both whole hands fit inside 390: 8..176 and 209..377.)
- [x] Check reduced motion, keyboard, touch, and 390/1440 screenshots of the full transition and settled Art Space. (Reduced closing and studio, cutscene frames and composed closing viewed.)

## Fade removal across routes

- [x] Remove opacity-based entry/exit and hover fades found in Loader, Hero, About, Closing, and the 404. (Grep: only static material alpha and instant still/scene swap remain.)
- [x] Replace scene handoffs with visible movement or stroke actions; keep non-transition material alpha and particle lifetimes distinct.
- [x] Keep the About line drawing as a stroke action, then switch to its fill without an opacity fade. (GSAP set switches fillOpacity; reduced shows fillOpacity 1 and strokeOpacity 0 on all 23 paths.)
- [x] Search again for opacity animations after edits, then check each changed interaction in normal and reduced motion. (check-interactions PASS 390/1440/1152; shots/final viewed.)

## Case study rework

- [x] Audit the published project facts and existing page structures before changing presentation.
- [x] Give each case page its own editorial hierarchy and original diagram where confirmed facts support one.
- [x] Do not substitute code diagrams for project screenshots or invent metrics; preserve route links and source facts.
- [x] Inspect all four case pages at 390 and 1440, then run typecheck after integration. (shots/solo top/mid/bottom viewed; tsc 0.)

## Visual polish pass, 2026-12-21

Scope chosen by the owner: further visual polish. No owner-supplied art stand-ins are iterated; loader animation stays as specified in SITE-CONTRACT section 6.

- [x] Inspect settled About, closing, studio, Work and 404 renders at 390 and 1440 for concrete polish targets. (About settled 390 shows full drawn line; 1440 scrub reaches 23 of 23 paths filled at its trigger end, verified in `tmp/probe-about-complete.mjs`; before trigger end it is still drawing by design. Closing, studio, Work, 404 and case pages show no layout defect. Loader handoff frames captured in shots/final/trans; wordmark scales and lands on the hero mark rect without a jump.)
- [x] Deepen the hero charcoal study in `src/lib/charcoalSheet.ts`: rubbed planes, charcoal tooth bands, deeper fissure with branching cracks, slab occlusion shadow, slab face drag and shaded fragments. Keep the upper-right note area clear and the silhouette unchanged. (Lit and shadow facets added to the relic, ten tooth bands with a lower pale-stroke share, branching cracks off the fissure, contact shadow and occlusion on the slab, inner slab drag clipped to the slab face, shaded inner facets on fragments, three faint paper smudges.)
- [x] Improve note ink contrast in the still and WebGL note texture without moving or resizing the note. (Ink fill darkened: `#211f1c` in `heroTextures.ts`, `#1f1e1b` in `still.ts`, shader mix `vec3(0.12, 0.11, 0.095)`; note crop viewed at 390 and 1440, two lines legible and clear of the rock.)
- [x] Re-shoot hero parity, still rest/open, curl, reduced and 390/1440 to confirm WebGL and 2D still match and the note stays clear of the rock. (shots/final/polish 390/1440 webgl, still rest/open, reduced viewed plus rock and note crops; no page errors.)
- [x] Run typecheck, interaction checks and solo production build; record sizes and warnings. (`npx.cmd tsc -b` exit 0; `npm.cmd run build` exit 0: index JS 171.70 kB gzip, CSS 7.22 kB gzip, 404 12.90 kB gzip, lazy HeroScene 254.39 kB gzip, index.html 0.66 kB gzip; Vite chunk-size warning only; Astro CV 1 page, copy-cv 367.1 KB. `node tools/check-interactions.mjs --widths 390,1440,1152` PASS 9/9.)
- [x] Update board and report what changed, what was looked at, and what remains open.

## Owner correction, 2026-12-21: ember particles, cutscene quality, studio curation

Owner reports: misaligned particle swarm around the closing ember; janky cutscene that reads like a torn-off SVG; Art Studio feels empty and not art directed, with the word "studio" too small and no space for art curation.

- [x] Remove the spark and mote swarm from the closing ember; keep breathing, pointer lean and brightening; verify the gap is clean at 390 and 1440. (Ember.tsx rewritten with CSS halo/core only; shots/rework/closing-390 and closing-1440 viewed, ember DOM has 0 canvas and 1 child; hit box 56x56 at both widths.)
- [x] Rebuild the cutscene for fluid motion and clean visuals:
  - Preload assets before click; replace the 2507-node ASCII band DOM and per-band clip animation with the whole ASCII artwork on a single composited reveal; use layout-time setup so no frame flashes. (Whole owner SVGs; charcoal and ASCII each get one feathered CSS gradient mask driven by `--reveal`; `hands-dove.webp` preloaded and burst front warmed on approach.)
  - Make the hand reach one continuous eased arc around wrist origins; remove stage shake, the editorial clip-path wipe and studio y slide so the studio stays still behind the ash. (Single eased arc, stage push 1.02, hands blown off-screen at power3.in, studio stays fixed; Cutscene owns no studio markup, ClosingHand renders the same ArtStudio peek beneath.)
  - Optimize the ash canvas: cached charcoal front, one hole cut, tone-batched flecks, canvas shockwave rings, no abrupt hand hide; remove DOM rings. (Cached grain tile and front, irregular hole, tone-batched flecks, two canvas rings, hands hidden after exiting.)
  - Measure cutscene frame timings and inspect frames at 390 and 1440. (`node tmp/probe-cutscene-perf.mjs 390,1440 v6`: 390 avg 7.5 ms, p95 7.1, max 125, 3 frames over 34; 1440 avg 7.5 ms, p95 13.8, max 34.8, 1 frame over 34; no errors, no overflow. Frames v6-390/1440 at 180, 500, 850, 1150, 1450, 1650, 1800, 2000, 2300, 2600, 2900, 3200 and studio viewed.)
- [x] Redesign Art Studio as an art-directed curation wall: huge "studio" masthead, large whole dove plate with caption, larger labelled study pair with dialog, charcoal wall ground, centred contact, shared footer; keep peek and final layouts identical. (Masthead clamp(5.5rem, 31vw, 29rem), two-column curation wall, radial charcoal washes; `/gallery` renders the same studio with an h1 masthead and no duplicate gallery heading. `tmp/qa-studio.mjs`: peek and final rects identical at 390 and 1440.)
- [x] Verify studio at 390, 1152 and 1440, normal and reduced, peek-to-final continuity, study dialog keyboard and Escape, no overflow. (shots/rework studio-390/1152/1440, dialog, reduced, gallery viewed; overflowX 0; ascii dialog opens, focus lands on close, Escape, Enter and backdrop click close; `check-interactions` 9/9 PASS.)
- [x] Run typecheck, interaction checks and production build; view screenshots; update board and report. (tsc 0; build exit 0: index JS 170.16 kB gzip, CSS 7.43 kB gzip, 404 12.90 kB gzip, lazy HeroScene 254.39 kB gzip; `public/art` untouched; banned word and dash grep clean.)

## Case study figure and hygiene pass, 2026-12-21

- [x] Fix case study figures so every drawn part uses the charcoal/bone/smoke palette and diagram labels stay legible on phone, tablet and desktop. (case.css rules for stars, halos, machine, weather glyphs, sheets, fold, labels; 390/1024/1440 shots in shots/fix-figures and figure crops in shots/recon8 viewed.)
- [x] Remove stale and dead files: public/404.html (build plugin still emits dist/404.html with noindex), src/pages/Destination.tsx, src/styles/cv.css, unused .gallery__title and .cs-figure__line rules, stale lane comment in work.css.
- [x] Point sitemap and CV links at the canonical /work/this-site route and add /gallery to the sitemap. (dist and public/cv grep verified after build.)
- [x] Run typecheck, solo production build, interaction checks and route sweep; record sizes, warnings and viewed screenshots on the board. (tsc 0; build 0: index JS 170.16 kB gzip, CSS 7.63 kB gzip, 404 12.90 kB gzip, lazy HeroScene 254.39 kB gzip; check-interactions 9/9 PASS; all 8 routes 200 at 390 and 1440, no overflow.)
- [ ] Owner visual approval on the case figure styling.
- [ ] Owner assets still blocked: public/work captures and app-placeholder.webp, rigged hand artwork, 404 reference HTML, handwriting scans.
- [ ] Owner-side checks still open: production 404 HTTP status, physical phone checks, Awwwards scoring and submission.

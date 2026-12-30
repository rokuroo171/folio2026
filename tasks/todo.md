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

## Visual sign-off sheet, 2026-12-21

- [x] Capture fresh screens at 390 and 1440 into shots/signoff and view hero, loader handoff, work, about, closing, cutscene, studio, gallery, 404, four case pages, CV, reduced motion. (38 images loaded in the contact sheet; errors []; ember 56x56; cutscene completes to studio; reduced skips the cutscene overlay.)
- [x] Open the contact sheet in the owner's browser (`shots/signoff/index.html` served through 5173).
- [ ] Owner visual sign-off on the sheet, or list of screens to change.
- [ ] Owner-side assets and checks remain open: captures and app-placeholder.webp, rigged hand artwork, 404 reference HTML and landmark sketches, handwriting scans, production 404 status, physical phone checks, Awwwards submission.

## Hero redesign: Dev Studio first, 2026-12-21 (brainstorming)

- [ ] Clarify direction with the owner through grilling rounds: scope, first-impression feeling, borrowed reference behaviors, live data, what stays of the wordmark, sheet and art side.
- [ ] Offer the visual companion when layout choices need pictures rather than words.
- [ ] Write the approved direction into docs/SITE-CONTRACT.md and a design spec under docs/superpowers/specs.
- [ ] Plan implementation in tasks/todo.md, build, check 390 and 1440, reduced motion and still, view every changed screen, get owner sign-off.

## Hero redesign, 2026-12-21

- [x] Round 1 answered by owner: live dev console, all five reference mechanisms, dev plus proof in first three seconds, live visitor-local clock, command rail with prompt, stack/build strip, keep mark, rock sheet, dust and ember. Clock is computed from each visitor's own device time and zone.
- [x] Visual companion running, opened in the OpenCode desktop side panel with the three-composition board (A dev studio console recommended, B build room, C studio window). Round 2 questions sent with the question tool.
- [ ] Settle composition, headline statement, scope, prompt behavior, work deck behavior and clock format in Round 2.
- [ ] Next rounds: phone composition, loader handoff, state and fallback details, then write approved direction into docs/SITE-CONTRACT.md and a spec.

## Hero redesign Round 2 decisions, 2026-12-21

- [x] Owner picked A Dev Studio console, working mini shell, preview switch with art default, visitor-local 24h clock with seconds and zone.
- [x] Owner scope: whole site. Dev Studio becomes the complete front section covering the developer career, Art Studio stays the back. 404 blends art and dev.
- [x] Owner rejected drafted giant-statement lines as unnatural. Round 3 asks for owner-authored headline or structural alternative.
- [ ] Clarify what the CoA scene means and how it stays.
- [ ] Define Dev Studio sections, career facts and 404 fusion in Round 3 before any spec or code.

## Hero redesign Round 3 decisions, 2026-12-21

- [x] Owner locked section order: Dev Studio console, Work, Dev profile, CoA hands, Art Studio.
- [x] CoA is the Creation of Adam closing hands, drawing plus ASCII, kept as the entrance to the Art Studio.
- [x] Headline approved from owner words: "self-taught developer who draws". CV lede needs trimming and loses the project list.
- [x] Owner wants always-on instruments across the Dev Studio front with Ethiack-level energy, not a calm editorial body.
- [x] Owner approved adding one self-hosted mono and one new self-hosted mono only for terminal output; contract font rule needs update.
- [x] Companion board round3-404-fusion.html shows three 404 fusion sketches (A terminal frame, B split sheet, C code grid).
- [ ] Round 4 asks owner to pick 404 sketch, extra section candidates, mono face, persistent HUD behavior, How I work content source and CV lede trim.

## Hero redesign Round 4 decisions, 2026-12-21

- [x] 404 fusion B split sheet locked (terminal left, rubbed atlas right, tear exit across).
- [x] Dev Studio front extra sections locked: work with me, now.md, lab / experiments, dev log / notes. Not selected: under the hood, uses and setup, timeline, standalone CV/contact section.
- [x] Always-on instruments locked: persistent HUD rail plus working section readouts.
- [x] Mono locked: JetBrains Mono self-hosted for shell, logs and HUD readouts.
- [x] Copy method locked: owner interview. CV lede trim locked to "self-taught developer who draws."
- [ ] Round 5 owner interview: dev story and education, how i work, work with me, now.md, lab experiments, dev log notes.

## Hero redesign Round 5, interview deferred, 2026-12-21

- [ ] BLOCKED on owner: final copy for dev story and education, how i work, work with me, now.md, lab choice, dev log entries. Owner asked to keep these questions open until he returns. Never generate slogans or story prose in the meantime.
- [ ] Continue non-copy work: full Dev Studio spec, page map board, section shells on confirmed facts only, JetBrains Mono sourcing, QA plan, contract update for approved decisions.

## Session exit record 2026-12-21: Dev Studio redesign handoff

Owner left with "i gotta go, no summary, and make this entire round locks and open questions continue by the next handoff note". Top `.local/HANDOFF.md` and `.local/PROMPT.md` hold the full handoff. This bottom record is current state; earlier unchecked boxes in the 2026-12-21 brainstorming sections above are superseded where they were answered in later rounds.

Locks:

- [x] Whole-site scope: Dev Studio becomes the complete front, Art Studio stays the back, 404 fuses art and dev.
- [x] Front order: Dev Studio console hero, Work, Dev profile, CoA Creation of Adam hands, Art Studio.
- [x] Hero composition A Dev Studio console, more alive, working mini shell, visitor-local 24h clock with seconds and zone, status strip from actual facts, work tabs preview switch with rock sheet default and code-drawn schematics, no fake captures.
- [x] Headline from owner words: "self-taught developer who draws". No drafted slogans.
- [x] Dev profile sections: dev story and education, stack and tools, open source and releases, how i work, now.md, lab / experiments, dev log / notes, work with me.
- [x] Persistent Dev Studio HUD rail plus section readouts, Ethiack-level always-on energy.
- [x] Self-hosted JetBrains Mono added for functional dev text only.
- [x] 404 fusion B split sheet: terminal error console left, rubbed atlas right, tear exit across, typed URL never rendered.
- [x] CV lede trimmed to "self-taught developer who draws." and rest unchanged.
- [x] Keep current loader; keep CoA hands, rock sheet and note, dust material, ember red.

Open and next:

- [ ] BLOCKED on owner: copy interview for dev story and education, how i work, work with me, now.md, lab selection, dev log entries. Owner deferred; ask again via question tool when he returns. Never generate copy.
- [ ] Write full-page design board for 390 and 1440 and spec under docs/superpowers/specs; get owner approval before code.
- [ ] Update docs/SITE-CONTRACT.md for new direction and approved exceptions (clock, shell, HUD, mono font, mono labels, dev/art roles).
- [ ] Decide internal order and grouping of the 8 Dev profile sections.
- [ ] Detail hero behavior, loader handoff, shell command set and error copy, preview schematics, mobile layout, reduced motion and still.
- [ ] Detail HUD rail placement, phone form, readouts per section, hide behavior at CoA, reduced motion and performance budget.
- [ ] Detail 404 B split sheet layout and interaction, including phone stacking and tear exit.
- [ ] Source JetBrains Mono self-hosted with license note; update tokens.
- [ ] Blocked section shells: use confirmed facts only, no invented prose; decide visual waiting states with owner.
- [ ] Implement CV lede trim when edits start.
- [ ] Existing blockers stay: project captures and app-placeholder.webp, rigged hand art, 404 reference HTML and landmark sketches, handwriting scans, production 404 status, physical phone checks, Awwwards review and submission.

Verification this session: companion boards rendered in the OpenCode side-panel browser (3 composition options, 3 404 fusion options); question tool answers recorded; no product code, build, typecheck, tests or product screenshots were changed or run; dev server 5173 returned HTTP 200 earlier in session, not rechecked at exit. Last product baseline remains commit 087254f with earlier build and 9 of 9 interaction pass.

## Hero redesign Round 5 resumed, 2026-12-22

- [x] Owner returned; copy interview re-asked through question tool.
- [x] Lab locked to two pieces: ASCII glyph weather and raind browser demo (rain, thunder, snow, meteor shower).
- [x] Dev profile order locked proof first: stack and tools, open source and releases, lab / experiments, dev story and education, how i work, now.md, dev log / notes, work with me.
- [ ] BLOCKED on owner: words for dev story and education, how i work, work with me, now.md, dev log entries. Build layout only, confirmed facts only, no drafted prose.
- [ ] Decide with owner how empty copy slots render (hidden, facts-only, or a quiet waiting state) before code.
- [ ] Build full page map board for 390 and 1440 (hero console details, Work, 8 profile sections with readouts, HUD rail, CoA, 404 split sheet) and get approval.
- [ ] Write redesign spec under docs/superpowers/specs and update docs/SITE-CONTRACT.md for locked decisions and approved exceptions.

## Dev Studio implementation checklist, 2026-12-22

- [x] Add self-hosted JetBrains Mono files, token and contract exception. (`public/fonts/jetbrains-mono-latin-wght.woff2` plus OFL license, `--font-mono`, preload, contract section 2 and 10.)
- [x] Build console hero: visitor-local clock rail, headline, working shell, work tabs, preview switch, status strip, dust background, reduced/still paths, loader handoff. (`Hero.tsx`, `hero.css`, `localTime.ts`, `siteFacts.ts`, loader lands on `[data-hero-wordmark]`.)
- [x] Build persistent HUD rail with clock, section route, availability, prompt access, hide at CoA. (`Hud.tsx`, `hud.css`; hidden at closing and gallery, prompt jumps to shell.)
- [x] Build Dev profile sections proof first: stack filter, open source filter, lab (raind browser demo + ascii glyph weather), story facts, how i work facts, now.md empty layout, dev log empty layout, work with me contact and copy email. (`DevProfile.tsx`, `Lab.tsx`, `dev.css`; blocked prose left as confirmed facts and an explicit empty state.)
- [x] Update Work section with Dev Studio framing and readout. (Readout, HUD hooks, confirmed fact meta; this-site tagline synced.)
- [x] Rebuild 404 as split sheet fusion B keeping rubbing, landmarks, wax stamp, tear exit, noindex, no typed URL, reduced path. (`NotFound.tsx`, `notfound.css`; terminal left, atlas right, tear fixed across both, stacks at 960.)
- [x] Trim CV lede to approved line. (`cv/src/pages/index.astro` lede is `self-taught developer who draws.`; rest unchanged.)
- [x] Write redesign spec and update SITE-CONTRACT for new direction and exceptions. (`docs/superpowers/specs/2026-12-22-dev-studio-direction-design.md`, `docs/SITE-CONTRACT.md`.)
- [x] Update interaction tests, build, run checks, capture and view 390 and 1440 screenshots. (tsc 0; check-interactions 12/12 PASS at 390, 1440, 1152; build 0, main JS 163.66 kB gzip, CSS 10.34 kB gzip, 404 13.12 kB gzip; shots/dev3 viewed at 390, 1152, 1440 incl. still and reduced; no console errors, no overflow; `public/art` untouched.)
- [x] Remove dead old-direction code and three.js packages; wrap hover rules in `@media (hover: hover)`; fix HUD hero label, story fact order, dev log empty state.
- [ ] BLOCKED on owner: copy for dev story and education, how i work, work with me prose, now.md notes and dev log entries. Build state shows confirmed facts and an explicit empty state only; ask through question tool when he returns.
- [ ] BLOCKED on owner assets: project captures and `public/work/app-placeholder.webp`, rigged hand artwork, 404 reference HTML and landmark sketches, handwriting scans.
- [ ] Owner visual sign-off on the Dev Studio redesign; agent does not self-approve.
- [ ] Owner decision on CV this-site row still listing three.js; left unchanged under the rest-of-CV lock.
- [ ] Owner-side checks: production 404 HTTP status, physical phone touch and frame rates, Awwwards review and submission.

## Reference additions checklist, 2026-12-22

- [x] Add project type and role facts to `siteFacts.ts` and case study facts; set this site year to 2026. (gl / capiro desktop app, raind terminal app, website; developer.)
- [x] Add work type filter chips (all, work, open source, lab), six work rows and filter-following readout. (`Work.tsx`, `work.css`; facts split into two lines so a wrapped line never starts with a separator.)
- [x] Add current line above the profile with status, location and updated date; add updated date to story facts and now.md. (`CURRENT`, `DevProfile.tsx`, `dev.css`.)
- [x] Extend interaction tests and update contract and spec. (`checkWorkIndex`; `docs/SITE-CONTRACT.md` sections 3 and 5; spec.)
- [x] Verify at 390, 1152 and 1440 and run build. (tsc 0; check-interactions 15/15 PASS at 390, 1440, 1152; build 0; `shots/dev4` viewed, no console errors, no overflow; `public/art` untouched.)
- [ ] Owner visual sign-off on the reference additions and the Dev Studio build; copy and owner assets remain blocked as listed above.

## Owner hero feedback checklist, 2026-12-23

- [x] Rebuild loader wordmark handoff: ASCII mark scatters out, typeset wordmark letters rise from a mask, wordmark flies to `[data-hero-wordmark]` on a curved path with a 0.1 s crossfade, hero entrance fires at landing; reduced motion skips the loader. Brush code removed (`src/components/loader/brush.ts` deleted). `shots/loader-v2` frames viewed at 390 and 1440 plus the desktop sheet.
- [x] Remove availability spam and red dot from hero rail, HUD, footer, profile current line, now.md status and whoami; keep contact areas (work with me, Art Studio contact, 404 ContactPanel) and CV; CV wording is "Available for new opportunities." in `cv/src/pages/index.astro` and the rebuilt `public/cv/index.html`.
- [x] Remove shell command chips; users type commands, placeholder "type help", ArrowUp/ArrowDown history, error hint "command not found: ... type help". Tests and contract updated.
- [x] Replace the 2D hero dust with one WebGL shader point field following the owner correction: no 2D fallback; when WebGL is unavailable the hero has no dust. (`dustShader.ts`, `heroDust.ts`, `dust.ts`; 5600 desktop / 2400 phone points, DPR cap 1.5, swirl, pointer trail, warm tint, offscreen pause, enter settle, still and reduced one static frame.) `tmp/probe-dust.mjs` all checks passed; `shots/dust` and `shots/final2` viewed.
- [x] Hero entrance tied to loader handoff; dust settles in on the hero enter event.
- [x] Refresh rule: every reload of home returns to the hero top and replays loader plus entrance; reload strips the hash. Fresh hash links skip the loader and land on their target. (`index.html`, `App.tsx`; `checkRefreshReset` PASS at 390, 1152, 1440; deep link screenshots in `shots/final2` viewed with y=900 at 1440/1152, y=981 at 390, loader false, boot null.)
- [x] Whole-site polish pass: lab panels stack below 1180px so the weather modes stay on one row at 1152; inspected work filters, stack, open source, lab, story, how i work, now.md, dev log, contact, closing, gallery, 404, case pages and CV at 390, 1152 and 1440. No owner copy invented.
- [x] Verify: `npx.cmd tsc -b` exit 0; `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1152,1440` 18 of 18 PASS; `npm.cmd run build` exit 0 (index.html 2.98 kB gzip 1.14, CSS 53.90 kB gzip 10.44, lazy NotFound 36.83 kB gzip 13.12, main JS 494.71 kB gzip 165.89; Astro CV 1 page, copy-cv 367.1 KB); built CV has "Available for new opportunities." and no lowercase availability line; `public/art` untouched; dash scan clean after replacing old dashes in the 2026-12-09 spec and archive; contract and spec updated.

## Owner hero feedback pass, 2026-12-23, open items

- [ ] Owner visual sign-off on the loader transition, shader dust, refresh replay, availability placement and CV wording.
- [ ] BLOCKED on owner copy: Dev story and education, How i work, Work with me, now.md, Dev log entries. Shells show confirmed facts and explicit empty states only.
- [ ] BLOCKED on owner assets: `public/work/app-placeholder.webp` and project captures, rigged hand artwork, 404 reference HTML and landmark sketches, handwriting scans.
- [ ] Owner decision on the CV this-site row still listing three.js.
- [ ] Owner-side checks: production 404 HTTP status, physical phone touch and frame rates, Awwwards submission.

## Art Studio gallery pass, 2026-12-23

Owner called the single-plate studio minimalism slop and pointed at arcmarumo.com as the gallery reference: CRT device frame, scrubbable fan of works in depth, readout bar and key hints. Build one gallery presentation section holding every available owner artwork whole as mounted plates in a scrubbable fan, then the studio note and availability. Keep /gallery and the cutscene peek identical.

- [x] Write `src/data/artworks.ts` with the only supplied gallery work (`held, still`, `public/art/hands-dove.webp`); closing hand SVGs stay cutscene material and are never gallery entries.
- [x] Rebuild `ArtStudio.tsx` around one gallery stage: CRT glass, fan support for extra works, single work mounted large, active plate opens detail dialog with Escape, backdrop and focus handling, readout and view control, input hints only when more than one work exists.
- [x] Restyle `studio.css` for the full-width masthead, full-scale CRT frame (stage 648px tall at 1152 and 1440, 525px at 390), large single plate, compact rest and footer, reduced motion and dialog.
- [x] Update `tools/check-interactions.mjs` studio flow: one dove plate only, no hand art in the gallery, drag and arrows keep the single work steady, dialog and view open and close.
- [x] Update `docs/SITE-CONTRACT.md` section 4 and `tasks/lessons.md` for the gallery direction and artwork count.
- [x] Verify typecheck, build, interactions at 390, 1152 and 1440, view screenshots normal, reduced, dialog and rest, and keep `public/art` untouched.
- [ ] BLOCKED on owner: more gallery artwork files; only the dove (`public/art/hands-dove.webp`) is an artwork under `public/art`. The hand SVGs belong to the closing and cutscene only.

## Editorial reset checklist, 2026-12-24

Owner rejected the Ethiack-style Dev Studio console, HUD rail, mono readouts and eight-section profile as AI slop and Linux-nerd styling, and pointed at duplicated sections (raind listed three times, repeated contact blocks, repeated facts). Keep editorial typography everywhere; delete the bloat.

- [x] Remove the Dev Profile: deleted `src/components/dev/DevProfile.tsx`, `src/components/dev/Lab.tsx`, `src/styles/dev.css` and the empty `src/components/dev/` folder; dropped from `Home.tsx` and `global.css`.
- [x] Remove the HUD rail: deleted `src/components/Hud.tsx`, `src/styles/hud.css`; removed from `App.tsx`, `global.css` and hero boot selectors.
- [x] Rebuild the hero as an editorial cover with no shell, deck tabs, status strip or mono text: giant stacked Bricolage headline capped by viewport height, hairline colophon with local time, work/cv/contact links and based/languages/tools facts, handwritten studio note link to `/gallery`. Dust shader, loader handoff, reduced motion and `?still=1` kept.
- [x] Cut Work to four project rows: numbered editorial index, oversized display names, tagline and two fact lines in a right column, hairline rules; filters, readout and lab rows removed.
- [x] Single contact area: shared footer carries `i am available for work` plus email and LinkedIn once (`id="reach-me"`); studio contact note removed; 404 contact landmark points to `/#reach-me`; closing section ids are `closing` and `studio`, not `contact`.
- [x] Clean stale copy: `caseContent.ts` this-site text, `App.tsx` and `index.html` descriptions, unused `siteFacts.ts` exports removed.
- [x] Update `docs/SITE-CONTRACT.md` sections 1, 2, 3, 4, 5, 7, 10, 12, 13, `tasks/lessons.md` and `tools/check-interactions.mjs`.
- [x] Verify: `npx.cmd tsc -b` exit 0; `npm.cmd run build` exit 0 (main JS 155.1 kB gzip, CSS 8.2 kB gzip, NotFound 12.8 kB gzip, Astro CV 1 page, copy-cv 367.1 KB); `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1152,1440` 18/18 PASS; fresh `shots/editorial` screenshots at 390, 1152, 1440 normal and reduced viewed (hero, work, closing, footer, gallery, gallery end, case, reduced hero/closing/studio); server 5173 HTTP 200; `public/art` unchanged; no commit, no push.
- [ ] Owner visual sign-off on the editorial reset and the SOTD baseline (Awwwards SOTD Surya Aditya, 2026-12-24).

## Paper print front checklist, 2026-12-24 (second owner correction)

Owner verdict: giant wordmark alone is not enough; research FWA, CSSDA and Godly as well as Awwwards, take concrete devices. Direction: bone paper print front with ink type, Bodoni Moda italic accent, red swash and grain, charcoal back for closing, studio and 404.

- [x] Research references beyond Awwwards: CSSDA WOTM nominees Nov 2026 (aengel.io, katiasmet.com, daikifujita.com, sadok.mx, solisestudio.com, unhued.4wide.jp/en), FWA latest winners feed, Godly.design gallery; captured screenshots in tmp/refs and tmp/refs2 and recorded sources in docs/SITE-CONTRACT.md section 2.
- [x] Self-host Bodoni Moda italic (`public/fonts/bodoni-moda-latin-italic-wght.woff2` plus `bodoni-moda-OFL.txt`), add `@font-face` and `--font-serif`, preload it in index.html, and switch the loader font stage from JetBrains Mono to Bodoni Moda.
- [x] Two-surface token system in `tokens.css` (`.theme-paper` ink on bone, `.theme-dark` bone on charcoal), grain tile via `--grain` in `marks.ts`, paper theme-color in index.html.
- [x] Header follows the surface under it: paper over hero, work and case pages, dark over closing, studio, 404 and the dark footer.
- [x] Rebuild the hero as a composed paper cover: print grid, grain, ink-dust shader retuned for paper, Bodoni italic `draws` with red swash draw-in, italic lede, pinned whole dove print with caption, Caveat studio link, colophon row, ink ticker strip; ticker hidden while boot pending.
- [x] Rebuild Work rows with original line glyphs per project, red Bodoni numerals, full-row ink wipe on hover and focus, paper type flip; four rows only.
- [x] Rebuild case pages as paper editorial spreads: folio nav, title, italic tagline, facts, ink figure, drop cap, pull quote, next project, paper footer.
- [x] Restyle Art Studio as a charcoal exhibition page with masthead side note and wall label beside the stage; keep the single whole dove plate and future fan slots.
- [x] Keep loader odometer ink on paper, ticker hidden during boot, reduced and still paths intact.
- [x] Verify: `npx.cmd tsc -b` exit 0; `npm.cmd run build` exit 0 (main JS 160.56 kB gzip, CSS 10.18 kB gzip, lazy 404 chunk 13.12 kB gzip, Astro CV 1 page, copy-cv 367.1 KB); `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1152,1440` 18/18 PASS; screenshots in shots/editorial, shots/editorial2, shots/editorial3 viewed at 390, 1152, 1440 normal and reduced; dev server 5173 HTTP 200; `public/art` unchanged; no commit, no push.
- [x] Update `docs/SITE-CONTRACT.md`, `tasks/lessons.md`, `tasks/todo.md`, `tasks/board.md`.
- [ ] BLOCKED on owner: more gallery artwork under `public/art` (dove only), project captures and `public/work/app-placeholder.webp`, rigged hand artwork, 404 reference HTML and landmark sketches, handwriting scans, studio note edit.
- [ ] Research gap: FWA winner live pages and Godly featured sites not individually captured; CSSDA WOTD The BrAIn blocked by bot challenge in capture.
- [ ] Owner visual sign-off on the paper print front and charcoal back; owner-side checks: production 404 HTTP status, physical phone touch and frame rates, Awwwards and CSSDA submission.

## Handoff checkpoint 2026-12-24 (before compaction, work continues)

Owner asked for a handoff checkpoint in `.local/PROMPT.md` and `.local/HANDOFF.md` without ending the session. Written. Active work: owner flagged the raind icon figure as slop ("i still see slop outcomes from this"). Removing all line-icon figures and 4-point sparkles. Replacements: real raind mode frames from the owner's repo GIF previews, real capture of the live glean site, real captures of this site for its case page, typographic epigraph for capiro, dotted-leader work rows with no glyphs, plain red ink dot in place of every sparkle. Not implemented yet at checkpoint time.

## De-iconify, natural dust and mega design pass 2026-12-24

- [x] Remove `StarMark`, `ProjectGlyph`, `InkDot` and every dot usage. Real capture plates: glean live site, four raind repo frames, three captures of this site; capiro typographic epigraph. Labelled spec table on cases. Printed contents index with dotted leaders.
- [x] Delete the hero ink ticker (markup, keyframes, boot and reduced rules).
- [x] Rework pointer dust as a narrow velocity wake: no ring, void, wake or big glow.
- [x] Update favicon, OG capture and head meta to the paper palette.
- [x] Mega pass: cover dateline rail, staggered headline, taped print; work index proof print trailing the pointer with real captures or the confirmed capiro line; case title swash, mounted plates with shadows, sticky section heads, larger pull quote and next project; wider studio stage with ambient light drift and larger plate; large handwritten footer; sheet-turn route transition with view transitions.
- [x] Verify mega pass: `npx.cmd tsc -b`, `npm.cmd run build`, `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1152,1440`, capture and view all shots at 390, 1152, 1440, normal and reduced; fix defects seen.
- [x] Update `docs/SITE-CONTRACT.md` (third and fourth overrides, sections 2, 3, 4, 5, 6, 7, 10, 13) and `tasks/lessons.md`.
- [x] Record mega pass evidence in `tasks/board.md`; scan changed copy for dashes, banned words and mojibake; confirm dev server 200 and `public/art` unchanged; no commit, no push.

## Mega pass verification and hygiene, 2026-12-25

- [x] Restart dev server on 5173 (was down), HTTP 200; confirm `public/art` unchanged.
- [x] View the mega pass screenshot set (`shots/mega/`) at 390, 1152 and 1440 in this session (cover, work, work hover proof print, closing, studio, studio foot, case tops, raind 2x2 figure, capiro epigraph, this-site triptych, 404, sheet-turn frames, reduced).
- [x] Fresh `shots/verify-1224/` capture run (`tmp/shoot-verify.mjs`): loader, gallery and dialog, 404 rub, home foot, CV, reduced home and reduced this-site case; errors [] at 390, 1440 and reduced; dialog opens and Escape closes.
- [x] Hygiene: rename `CLICK_QUIET_MS` to `CLICK_SUPPRESS_MS` in `ArtStudio.tsx`; remove unused tokens from `tokens.css` (`--ground-2`, `--muted`, `--paper`, `--space-*`, `--section-pad*`); reword proof print comment in `work.css`; refresh the measured budget line in `docs/SITE-CONTRACT.md`.
- [x] Verify after edits: `npx.cmd tsc -b` exit 0; `npm.cmd run build` exit 0 (main JS 159.45 kB gzip, CSS 10.55 kB gzip, lazy 404 13.12 kB gzip; Astro CV 1 page, copy-cv 367.1 KB); `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1152,1440` 18 of 18 PASS; copy scan over `src`, `cv/src`, `public/cv`, `index.html` 0 hits; `dist/404.html` has noindex; `dist/cv/index.html` present.
- [ ] Owner visual sign-off on the paper print front, charcoal back and mega pass (agents never self-approve).
- [ ] BLOCKED on owner: more gallery artwork under `public/art` (dove only), capiro capture, `public/work/app-placeholder.webp`, rigged hand artwork, 404 reference HTML, landmark sketches, handwriting scans, studio note edit, CV this-site row decision (still lists three.js).
- [ ] Owner-side: production 404 HTTP status, physical phone touch and frame rates, Awwwards and CSSDA submission.

## Unblocked track, 2026-12-25 (owner asked for unblocked work in order)

- [x] Step 1: critique every screen at 390, 1152, 1440 against the contract and references, record findings, fix the weakest points that stay inside the locked paper-print language.
  - Findings from the full-page and section shots: hero, index, cases, studio, 404, CV, gallery and reduced views hold the paper-print language with no overflow. The one weak point was the closing hold: `.closing` was 200dvh with a sticky stage, so after the hands met the visitor scrolled one full viewport with nothing changing before the footer arrived. Phone closing hands, the 55 px phone hero spill at 844 high and the CV header are acceptable or owner-locked and were left alone.
  - Fix: `.closing` height set to 100dvh and the now redundant reduced-motion height overrides removed. The hands still compose over the approach (`top bottom` to `top top`); the footer now follows immediately. Confirmed at 390, 1152 and 1440 with fresh `shots/verify-1224/*-closing-meet.png` and `390-closing-into-footer.png`; `check-interactions` 18 of 18 PASS after the change.
- [x] Step 2: close the research gap. Captured and viewed 12 live pages (6 FWA winners, 6 Godly featured sites), stored frames in `docs/audit/reference-shots/live-2026-12-25/` and wrote `docs/audit/award-references-live-2026-12-25.md`. No new device adopted: every candidate conflicts with the ban list (scrub timeline, scroll counters, terminal boot, callout boxes and edge ticks) or duplicates an existing device (proof print, plate fan, sheet-turn header hold, loader wordmark gate, mounted case plates). Contract sections 2 and 13 updated.
- [x] Step 3: production preview verification of dist/ (routes, assets, CV, 404 fallback, view transition, console), plus copy and accessibility sweep.
  - Preview of final `dist/` on 4173: 32 route checks (home, four cases, gallery, 404, cv at 390 and 1440, normal and reduced) with zero console errors, failed requests, broken images, missing alt, nameless controls, duplicate ids, overflow or copy hits; all fonts loaded; axe-core 4.10.2 zero violations; built-app view transition probe called `startViewTransition` once and landed on `/work/glean`.
  - Defects found and fixed: axe moderate landmark violation on home and gallery (inner `<aside>` wrappers changed to `<div>` in `Hero.tsx` and `ArtStudio.tsx`); cold-preview fresh `/#work` deep link landed at y 0 (hash landing in `App.tsx` now runs in `useLayoutEffect` before first paint); one moderate copy scan hit in docs was only the pre-existing contract wording.
  - `check-interactions` on the restarted cold preview 18 of 18 PASS at 390, 1152, 1440; dev rerun 18 of 18 PASS. Production-host caveats recorded on the board: Vite preview returns 200 for unknown paths and bare `/cv`; `dist/404.html` has noindex and all site links use `/cv/`.
- [x] Final: `npx.cmd tsc -b` exit 0; `npm.cmd run build` exit 0 (CSS 10.53 kB gzip, main JS 159.41 kB gzip, lazy 404 13.12 kB gzip; Astro CV 1 page, copy-cv 367.1 KB); check-interactions 18/18 on preview and dev; production screenshots in `shots/preview-1225/` and closing captures in `shots/verify-1224/` viewed; board and contract updated; `public/art` unchanged; dev server 5173 HTTP 200; no commit, no push.
## Independent juror review, 2026-12-25 (owner request: Awwwards and CSSDA)

- [x] Start production preview on 4173 (dev 5173 stays alive); confirm both return 200 and dist is current.
- [ ] Spawn independent Awwwards juror (fresh context, no app edits): review the built site at 390, 1152 and 1440, normal and reduced; score design 40, usability 30, creativity 20, content 10; write own report and shots. Running in background.
- [ ] Spawn independent CSSDA juror (fresh context, no app edits): same viewport and motion matrix using CSSDA WOTD judging criteria; write own report and shots. Running in background.
- [ ] Read both reports, reconcile findings with the contract, and fix concrete usability and design defects that stay inside the locked paper-print language.
- [ ] Re-verify after fixes: tsc, solo build, check-interactions at 390, 1152 and 1440, fresh screenshots viewed, board record, public/art unchanged, dev 5173 alive, no commit, no push.

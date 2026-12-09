# folio2026 todo

Target: ship `folio2026` (`rakka.`) live before Dec 31, 2026.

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

## Review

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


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
- [ ] Verify `prefers-reduced-motion` across all routes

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

## Review

- **2026-12-08 (subagent audits):** Four reports copied from their worktrees into `docs/audit/`: visual gaps, QA gaps, case study copy draft and page transition plan. Browser confirmed the QA finding H2: every `.reveal` element keeps an inline `transform: translate(0px, 0px)`, so the fixed project preview is captured by that containing block. No code changed from these reports; FigCraft design run still open.
- **2026-12-08:** Locked direction (`docs/direction.md`), scaffolded Vite + React + TS + GSAP + Lenis, built `Cursor`, `Loader`, `Home` + `ProjectIndex`, `CaseStudy` (`glean`, `capiro`), and `NotFound`. `npm run build` passed (`140.14 kB` gzipped JS). Browser visual check pending Chrome remote debugging; real captures and lazy R3F 3D moment still open.
- **2026-12-08 (second pass):** Built the lazy R3F swell moment with static SVG fallback, device gating and an FPS kill switch; added the interlude section to home. `npm run build` passes: first load 141.44 kB gzipped, ThreeScene chunk 250.63 kB gzipped, loaded only on approach. Browser check: home, both case studies and 404 render with no console errors; cursor displacement and the kill switch swap were both observed. Reduced-motion and mobile emulation, real project captures, and device testing remain open.
- **2026-12-08 (worktable):** Replaced the swell with the worktable per `docs/superpowers/plans/2026-12-08-worktable.md`. New `Worktable.tsx` + `WorktableScene.tsx` (four objects, one light, DPR [1, 1.5], error boundary, cursor labels via `data-cursor`), Home interlude rewired, full-bleed ink section styles. Deletions, all gate-approved: `ThreeMoment.tsx`, `ThreeScene.tsx`, `.moment-field*` CSS, and the kill switch stall trip (replaced by a skip guard plus re-entry recovery). FigCraft frames 18/19 added for the new interlude. Build: first load 141.95 kB gzipped, scene chunk 250.64 kB lazy. Browser verified: hover labels, object click-through to both case studies, visible links, unmount fallback and recovery, 404, console clean. One over-deletion incident during the CSS edit, restored immediately and recorded in `tasks/lessons.md`. Unverified: reduced-motion and coarse-pointer emulation, sub-720px screenshot, real devices, live low-FPS trip.


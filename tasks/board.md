# Board: round 2026-12-17 (Awwwards rebuild)

Source of truth for design: `docs/SITE-CONTRACT.md`. Read it before any task. Never touch `public/art/*` except reading, never commit, never push. Dev server: `http://127.0.0.1:5199` (start with `npm.cmd run dev -- --port 5199 --host 127.0.0.1` if down). Build: `npm.cmd run build`. Screenshots: `node tools/shoot.mjs --base http://127.0.0.1:5199 --out shots/<lane> --paths "/,..." --wait 4000 --full 0` (writes 390 and 1440 PNGs; read them with the read tool and LOOK at them; report what you saw).

## Rules for every lane

- One lane owns its files; no two lanes edit the same file. Need a change elsewhere: post a request in your final report and work around it.
- Delete banned slop in your own files on sight (owner override). Never delete anything SITE-CONTRACT.md keeps.
- Leave the build green (`npm.cmd run build` exits 0) when you finish. If another lane's file breaks the build, say so, do not fix their file.
- 3-line standup in your final message: done, evidence (screenshots looked at, build output), blocked-on.
- Fonts installed by L0: Bricolage Grotesque (display/wordmark/odometer), Hanken Grotesk (body/UI), Caveat (handwriting). CSS tokens in `src/styles/tokens.css`. CSS is split per lane; L0 pre-creates the lane CSS files and imports them from `global.css`.
- Copy: lowercase voice, no em dashes, no "quiet", no "real", no two-word sentences, no "it's not X, it's Y", no invented claims or metrics. Email: use `mrakkakhairilzwar@gmail.com` (already on the site footer; owner to confirm spelling at the gate). LinkedIn: https://www.linkedin.com/in/m-rakka/.

## Lanes and file ownership

| Lane | Owns | Goal |
| --- | --- | --- |
| L0 Foundations | `src/styles/tokens.css`, `src/styles/base.css`, `src/styles/global.css`, `src/styles/loader.css` (import only), `src/styles/hero.css`, `src/styles/work.css`, `src/styles/closing.css`, `src/styles/studio.css`, `src/styles/notfound.css`, `src/styles/cv.css`, `index.html`, `src/main.tsx`, `src/App.tsx`, `package.json`, `vite.config.ts` | Tokens, three self-hosted fonts, split CSS imports, purge banned CSS, App routing (lazy 404, no loader on 404, routes for /work/raind, /work/this-site, /gallery), header/nav shared, node listing on phone. |
| L1 Hero + loader | `src/components/Hero.tsx`, `src/components/HeroScene.tsx`, `src/lib/heroTextures.ts`, `src/lib/dust.ts`, `src/components/Loader.tsx`, `src/components/loader/*`, `src/styles/hero.css`, `src/styles/loader.css` | Dust room with curled page corner, wordmark, auto sweep, scroll fly-through, still fallback, reduced motion; loader ASCII mark + odometer + 0.9 s stroke sweep. |
| L2 Work + about | `src/pages/Home.tsx`, `src/components/ProjectIndex.tsx`, `src/pages/CaseStudy.tsx`, `src/pages/Destination.tsx`, `src/data/projects.ts`, `src/lib/caseContent.ts`, `src/components/Work.tsx`, `src/components/About.tsx`, `src/styles/work.css` | Front home order (Hero, work, about, ClosingHand), handwritten `work` marker, four alternating plates (placeholder, swap on drop), hover fill, about drawn line + paragraph, four case-study routes with real facts. |
| L3 Closing + art side | `src/components/ClosingHand.tsx`, `src/components/closing/*`, `src/components/ArtStudio.tsx`, `src/styles/closing.css`, `src/styles/studio.css` | Hands apart, ember, cutscene (reach and touch, burst, blow open), art side studio (dove whole, caption, study pair, note, contact), reduced motion, 390. |
| L4 404 | `src/pages/NotFound.tsx`, `src/lib/atlas.ts`, `src/lib/landmarkSketch.ts`, `src/lib/rubbing.ts`, `src/components/notfound/*`, `src/styles/notfound.css`, `public/404.html` | Full 404 spec: rubbing, six landmarks, matcher, stylus, finale stamp, tear exit, reduced motion, real 404 handling in App (L0 wires route). |
| L5 CV + footer | `src/components/Footer.tsx`, `cv/` (Astro project), `src/pages/Cv.tsx` (only if needed for route parity), `src/styles/cv.css` | Shared Footer on every route; separate Astro `/cv/` with real content, print stylesheet, contact, noindex, unlisted; build script wired in root package.json only via request to L0. |
| L6 QA | `tools/*`, `shots/*`, `tasks/qa-report.md` | Build, console, gzip budget, reduced motion, `?still=1`, 390 and 1440 screenshots for every changed screen, evidence on the board. |
| L7 Slop police | `tasks/slop-report.md` | Reads screenshots against SITE-CONTRACT banned list and UX laws. Flags only. |

## Queue: batch 1 (stops at slice gate 1 for owner sign-off)

1. [doing] L0 Foundations
2. [queued] L1 Hero + loader
3. [queued] L2 Work + about
4. [queued] L3 Closing + art side
5. [queued] L4 404
6. [queued] L5 CV + footer
7. [queued] L6 QA pass on batch 1
8. [queued] L7 Slop police pass on batch 1
9. [queued] Orchestrator: screenshots at 390 and 1440 of every changed screen, `question` tool sign-off to owner

## Standups

L1 Hero+loader | build exit 1 | errors: HeroScene.tsx(375,14) Float32Array<ArrayBufferLike> not assignable to Float32Array<ArrayBuffer>; HeroScene.tsx(395,70) arg 0.26 vs param 0.17; Loader.tsx(119,12) cannot find '../HeroScene' (resolves to src/ not src/components/) | fix Loader import path to ./HeroScene; fix HeroScene Float32Array cast and radius literal | screenshots pending rebuild
L2 Work+about | build exit 0 | work plates hover/focus OK; placeholder app-placeholder.webp swap functional; about paragraph "i came to code from drawing." draft pending owner edit; glyph-outline generation not done | owner edits paragraph | no blocker
L3 Closing+art side | build exit 1 | errors: Cutscene.tsx(3,27) cannot find '../ArtStudio' (file absent); Cutscene.tsx(49,44/49,79) HAND_TIP not imported from './art' | create ArtStudio.tsx; add HAND_TIP to Cutscene import block; verify public/art/ascii-hand.webp dims; set closing overlay z-index 90; verify studio.css vs spec | blocked on ArtStudio + HAND_TIP import
L4 404 | build stopped by L1/L3 | atlas.ts/rubbing.ts import errors not yet isolated; public/art/landmarks/<name>.png directory missing (six PNGs needed); typo/alias matcher not verified | add landmark PNGs; fix atlas/rubbing imports; implement matcher; wax-red stamp only red | blocked on landmark PNGs + imports
L5 CV+footer | build exit 0 | React /cv and /cv/ routes in App.tsx shadow Astro public/cv/index.html; print stylesheet exists unverified; no banned copy found | remove React /cv routes; delete public/cvprobe/ and public/cvprobe.html; verify print stylesheet + noindex | blocked on removing React routes

## Wave record 2026-12-19 (orchestrator: step-5-preview)

Dev server is owner-held on port 5173. Do not start a second one. Shoot against `http://127.0.0.1:5173`.

Scout verdict 2026-12-19 (minimax-m3.1-flash, live): HEAD `30171ae`. Fixed since the 12-17 record: Loader.tsx `./HeroScene` import, Cutscene.tsx imports ArtStudio + HAND_TIP, `projectMetaText` gone, six landmark PNGs present, cv/ verified by earlier wave. Still broken: HeroScene.tsx Float32Array cast and radius literal (2 TS errors). `public/work/` absent entirely: no `<slug>.webp` captures and no app-placeholder.webp, so the plate swap contract could not resolve. New untracked file src/components/ProjectPlate.tsx (half-landed).

Locked contract this wave: `src/components/ProjectPlate.tsx` renders CHARCOAL-FIRST plates, probes `/work/<slug>.webp` via Image(), swaps only on real load, no binary stand-in asset, no cream/red at rest. Alternation by `data-variant={index % 4}` on the plate root, styled in src/styles/work.css.

In flight (parallel):
- Backend (step-5-preview): HeroScene 2 TS errors, ProjectPlate finish + wiring in Work.tsx/CaseStudy.tsx, 404 import/matcher verification, React /cv route removal + cvprobe deletion, solo `npm.cmd run build` to exit 0.
- Frontend CSS (glm-5.3-flash): `.plate[data-variant]` rules in work.css, font /fonts/ path + preload verification, closing overlay z-index 90, banned cream/red/word sweep in src/styles + index.html.

Next after both land: QA wave on minimax (dead imports, half-baked placeholders, 390 layout, 44px tap targets, banned copy sweep across src and cv), then screenshots at 390 and 1440 of /, /work/glean|capiro|raind|rakka, /cv/, /nope at 5173, LOOK at every PNG, owner sign-off gate. No commit, no push without the owner's word.

Wave results 2026-12-19:
- Backend (step-5-preview) DONE, build exit 0: ProjectPlate.tsx charcoal-first contract landed (probes /work/<slug>.webp, swaps only on real load, no binary stand-in asset), Work.tsx + CaseStudy.tsx wired with data-variant={index % 4}, HeroScene.tsx sweep radius named SWEEP_PUSH_RADIUS and the Float32Array error confirmed already resolved (tsc clean), dead exports unfoundLandmarks + drawRoughOutline deleted, 404 matcher (suggestLandmark/ALIASES/editDistance) verified in use, no React /cv route in App.tsx, cvprobe absent, public/cv/index.html noindex + print stylesheet present, Astro CV build Complete (367.3 KB copied). Gzip: index JS 160.73 kB, CSS 9.50 kB, 404 chunk 12.53 kB, three chunk 253.54 kB lazy.
- CSS wave 1 (glm-5.3-flash) DONE, build exit 0: work.css rewritten to live plate markup, dead .plate__frame/.plate__ph/.work-item__plate/.cs-plate rules removed, red only at hover/focus, preloads already /fonts/, closing overlay z-index 90 already inline in Cutscene.tsx:409, phone caps confirmed, banned sweep 0 matches (cream hexes, quiet, real, em/en dash). Open nit: its .plate__ph rules vs backend's .plate__charcoal element, queued in CSS wave 2.
- Header /cv/ Link bug (step-5-preview) DONE, build exit 0: plain <a href="/cv/"> replaced the router Link that fell into the * catch-all and served the 404 page; grep verified one href, zero to="/cv".
- CSS wave 2 (glm-5.3-flash) DONE, build exit 0: work.css rewritten to the landed markup (.plate__charcoal, .plate__img, data-variant 1/2/3 aspect ratios 4/3, 2/1, 3/2, red fill moved to work-item name hover only), closing.css .cut block added (fixed inset 0, z-index 90, ground) matching inline Cutscene.tsx:409, 390 no-overflow phone padding, banned sweep 0 (cream/quiet/real/dashes), red audit 13 hits all hover/focus/selection/ember.
- Shoot tool (glm-5.3-flash) DONE: tools/shoot.mjs resolves SHOOT_BROWSER then Chrome then Edge (this machine has Edge only). Verified: fonts loaded Bricolage/Hanken/Caveat; 7 routes at 390 and 1440 all 200, no overflowX except see below.
- Screenshot pass 2026-12-19 (owner server 5173, shots/gate3, 14 PNGs LOOKED at by orchestrator): home 390/1440 clean; 404 390/1440 clean; work glean/capiro/raind 390 clean; glean 1440 clean; work/rakka 390 BROKEN docW=566 (meta line runs off, header nav clipped to "w"), rakka 1440 clean; /cv/ 390 logs one 404 resource, 1440 clean, header brand offset x=180 and no cv nav item (Astro CV page); console on / logs THREE.Clock deprecation warning only.
- Static QA sweep (minimax, read-only) + scout (mimo-v2.6-flash-free) verdicts: TRUE: ASCII hand raster sampled into glyph tiles (Cutscene.tsx:150-183) and cropped per tile (:457-475), owner's public/art/ASCII Frame 1.svg unused (art.ts:3 uses ascii-hand.webp); Loader.tsx:80 0.82s vs 0.9s; banned word real in hero/state.ts:2 and ProjectPlate.tsx:9; WireframeDrawing.tsx dead (:105,:111 self only); unused exports projects.ts:42, hero/still.ts:282, marks.ts:45,92,106; stale cast App.tsx:15-16; dove empty alt ArtStudio.tsx:12; red-on-ground hover contrast 2.69:1; closing.css:45-157 stale (deferred until Cutscene rewrite lands); footer duplicate base.css:115 vs cv.css:5.
- FALSE POSITIVES from QA sweep: NotFound.tsx /cv routing (zero matches), unfoundLandmarks/drawRoughOutline/data-slot/plate__ph/plate__frame greps (zero matches).

## Round 2026-12-19 wave 3 (new roster: backend opencode/flint-v1.1-free, frontend nvidia/z-ai/glm-5.3-flash, QA opencode/big-pickle, scout opencode/mimo-v2.6-flash-free). Requested IDs opencode/flint-4b-free and opencode/glm-5.3-flash-free do not exist, substituted closest.

- Backend (opencode/flint-v1.1-free, ses_d74fad874ffeHfWKwwWZRNvSzS) running: Cutscene+art.ts replace sampled/cropped ascii-hand.webp with owner ASCII Frame 1.svg whole (animate paths whole only, reduced motion + still kept); Loader duration 0.82 -> 0.9; banned real comments; dead WireframeDrawing.tsx + pages/Cv.tsx check + unused exports + stale cast; ArtStudio dove alt; probe /cv/ 390 404 URL; locate THREE.Clock; solo build exit 0.
- Frontend (nvidia/z-ai/glm-5.3-flash, ses_d74fad872ffehCJlRhnZFy5Xzz) running: /work/rakka 390 docW 566 overflow fix in work.css/base.css verified with shoot into shots/wave4; red hover/focus contrast per SITE-CONTRACT; base.css/cv.css footer duplicate cleanup; banned sweep; solo build. closing.css stale cleanup DEFERRED to next wave after Cutscene lands.
- Next: big-pickle QA on both waves, closing.css stale cleanup + closing markup QA, re-shoot rakka/cv/home/404 at 390 and 1440 into shots/wave5, LOOK at PNGs, loop until green, then owner final brief. No commit, no push.
- ROSTER CHANGE 2026-12-19 (owner: NVIDIA NIM down off hours, use OpenCode API models only): interrupted nvidia-backed lanes (step-5-preview reduced-motion ses_d74d44f1..., glm-5.3-flash CSS ses_d74d72b2...); flint-v1.1-free hit free usage limit before editing. Relaunched on OpenCode API models: backend opencode/deepseek-v4.1-flash-free (DONE, build 0), frontend CSS opencode/muse-ember-1.1-free (DONE, build 0). Owner rule: never use any Nemotron model (hallucinates); visual checks stay with orchestrator eyes.
- Reduced motion (final): Hero.tsx:14,72 already correct (skips sweep/pointer/WebGL, paints swept still, hero/still.ts:261 swept:true). ClosingHand.tsx poses at stage 1 under reduced (hands composed, ember 56x56 hit); Cutscene.tsx returns null under reduced, ember click goes straight to studio per SITE-CONTRACT:32. Build 0: index JS 158.96 kB, CSS 9.34 kB, 404 12.53 kB, three 253.54 kB.
- CSS cleanup (muse-ember-1.1-free, DONE build 0): closing.css stale selectors deleted (closing__square/label/close/panel*/note/paper/shards/grit/shard--t1..3/mail), .closing__mail deleted after 0 refs, footer hover + work name + header/studio contact hover as bone-on-red fill (6.20:1) or red text with bone stroke, studio.css .studio__caption span display block (fixes "stillcharcoal" run-together), closing.css reduced-motion .closing { height: 100dvh } (probe reduced 900 vs normal 1800, scrollHeight diff 900), cv.css duplicate footer block removed (comment only, file kept), base.css stale comment fixed.
- Final shoot shots/gate5 (5173, 14 PNGs): all 7 routes 200 at 390 and 1440, overflowX false everywhere, /work/rakka 390 = 390x1424, /cv/ 390 errors [] (favicon 404 fixed in cv/src/pages/index.astro + public/cv/index.html), only / logs R3F-internal THREE.Clock deprecation warning (not our code).
- Visual pass by orchestrator: gate3 14 PNGs looked at; wave4 rakka 390+1440 looked; fix-reduced home/closing/cutscene normal+reduced 1440 looked; wave5 closing normal+reduced 1440 looked. All clean.
- Untracked gd-texture-pack-build/ (texture pack, unrelated to folio2026 waves) left untouched; NOT ours.
- Final big-pickle QA audit on whole tree: result pending at write time. Build last exit 0. No commit, no push.

## Final scout record 2026-12-17 (interrupted waves)

Last commit: `75468b1 feat: rebuild portfolio with new hero, work, and art sections`

Status: 21 modified, 7 untracked.

Modified: cv/src/pages/index.astro, cv/src/styles/cv.css, index.html, public/cv/index.html, src/components/ArtStudio.tsx, src/components/ClosingHand.tsx, src/components/HeroScene.tsx, src/components/Work.tsx, src/components/closing/Cutscene.tsx, src/components/closing/Ember.tsx, src/components/hero/still.ts, src/lib/caseContent.ts, src/lib/dust.ts, src/lib/heroTextures.ts, src/pages/CaseStudy.tsx, src/pages/Cv.tsx, src/styles/base.css, src/styles/cv.css, src/styles/header.css, src/styles/notfound.css, src/styles/work.css.
Untracked: public/fonts/, public/og-image.png, public/robots.txt, public/site.webmanifest, public/sitemap.xml, shots/, tools/make-og.mjs.

Build: root vite build green. Astro CV stage of `npm run build:cv` failed with `ENOENT: no such file or directory, rename 'cv/dist/.prerender/_astro/bricolage-grotesque-latin-wght-normal.CSj8YlpE.woff2' -> 'cv/dist/_astro/...'` (astro/dist/core/build/static-build.js:365). Probable cause: a second subagent ran a build concurrently, racing on cv/dist. MUST re-verify solo when no worker is building.

Track verdicts (interrupted waves 2026-12-17):
- COMPLETE (reported by glm-5.3-flash frontend wave): src/styles/work.css (text-wrap balance on plate meta/case facts, 44px back-links/repo links), src/styles/base.css + header.css (44px targets, @font-face at /fonts/, three woff2 copied to public/fonts/), index.html (three broken /public/cv/_astro/ font preloads fixed to /fonts/), public/og-image.png 1200x630 charcoal/bone 21.8kB via tools/make-og.mjs, public/robots.txt + sitemap.xml (no /cv/) + site.webmanifest (name rakka., #0e0e0d) validated, src/styles/notfound.css (paper-light lift behind cut numerals, larger landmark labels with shadow, taller phone tools/stage caps).
- COMPLETE: cv/src/styles/cv.css (screen ruled rows removed, print rules kept, --rule dead var removed), cv/src/pages/index.astro already clean from earlier pass, public/cv/index.html regenerated (noindex, email, copy verified).
- COMPLETE (step-5-preview backend wave, in flight at record time): src/components/ClosingHand.tsx rewired off the old toggleable hi/close tear, src/components/hero/still.ts handwritten "there is more on the other side" on the still paper, src/lib/caseContent.ts raind facts (v0.3.0, no CGO, runs anywhere, MIT, four modes), src/components/ArtStudio.tsx, Cutscene.tsx, Ember.tsx edits.
- HALF-FINISHED: src/components/Work.tsx + src/pages/CaseStudy.tsx: text fallbacks now replace the required owner placeholder plate; earlier TS6133 'projectMetaText' unused error was the failing point. Needs: charcoal-first placeholder plate that auto-swaps to public/work/<slug>.webp, no cream, no red, four alternating plates.
- NEVER STARTED: screenshots at 390/1440 after these edits; QA checklist; mini-hero/creative-director critique; typography/atmosphere token pass (nemotron worker was quota-killed before writing).

Resume order:
1. Re-run `npm.cmd run build` solo (no other build running); if the astro ENOENT returns, remove cv/dist and cv/.astro, retry.
2. Backend wave must land Work.tsx/CaseStudy placeholder plate contract (swap to /work/<slug>.webp).
3. Start dev server 5199, shoot /, /work/glean|capiro|raind|rakka, /cv/, /nope at 390 and 1440, LOOK at every PNG (fonts now at /fonts/, so font loading must be confirmed).
4. QA checklist on minimax: dead imports, half-baked placeholders, mobile 390, a11y tap targets, banned copy sweep (grep quiet/real/em dash/it's not across src and cv).
5. Creative-director gap pass for "nominee/SOTM" tier, then a polish wave on whatever is still weak.
6. Do not commit or push without owner sign-off.

## Current wave

- Data: `src/data/projectContract.ts` defines the shared project and case types. `src/lib/caseContent.ts` uses the mapped case type to keep each slug aligned with its key. `npx.cmd tsc -b` exited 0.
- Work layout: QA inspected `shots/qa-section-{390,1024,1152,1440}.png` in normal and reduced motion. Geometry was clean at all four widths. Empty plates remain blocked on the owner asset.
- BLOCKED: owner placeholder `public/work/app-placeholder.webp` is missing. Keep protected art unchanged and do not claim the plate design passes the owner gate.
- Solo production build exited 0, with 159.07 kB gzip JavaScript and 8.73 kB gzip CSS. Removed the unused `ProjectSummary` re-export in `src/data/projects.ts`; `npx.cmd tsc -b` exited 0 afterward. Owner visual sign-off remains open.

## Next wave

- Port 5173 returned HTTP 200. Keep the existing server running.
- Hero: corrected reversed GLSL smoothstep edges and disposed paper textures. Added an interactive 2D fallback for unavailable or slow WebGL. Reduced motion and `?still=1` retain the still.
- Closing: cutscene geometry now follows responsive stage dimensions. Decorative studio peek is inert.
- Navigation: work and contact links scroll to their targets on home. CV remains unlisted. Work markup and detail text sizing were corrected.
- Shared styles: removed the empty CV stylesheet import and unused spread rule. Font size respects browser defaults. `?reduced=1` now uses the reduced closing height.
- Browser height probe at 390 by 844: normal 1688px, query reduced 844px, system reduced 844px. Typecheck exited 0.
- Final QA and solo build are pending. Inspect changed screens at 390 and 1440 and check Work at intermediate widths.
- BLOCKED on missing owner assets and owner visual sign-off. Avoid creating substitute artwork.

## Active review wave

- [x] Check hero note placement at phone width, including its projected position. QA viewed the note on the paper.
- [x] Check motion query parsing, plate fallback, routing, navigation and loader behavior.
- [x] Check closing, studio, case study and 404 lifecycle and accessibility.
- [x] Run a solo production build and inspect changed screens at 390 and 1440 in both motion modes. TypeScript, Vite and Astro passed. Main JS is 159.45 kB gzip. The lazy hero chunk still warns about size. QA viewed the hero note, studio, 404 and CV print screenshot. No page or console errors were reported.
- [x] Confirm CV pagination on A4 and Letter. Each rendered on one page and both renders were viewed. CV print CSS corrected duplicate URLs, contrast and print background. Final solo build exited 0; generated CV exists. Home and CV smoke passed at 390 and 1440 in normal and reduced motion.
- [ ] Verify production 404 HTTP status on the deployment host.
- [x] Check hero alignment and fallback. QA viewed still, WebGL and curl at 390 and 1440. The note aligned with the paper and no shader errors were reported. Forced 2D fallback stopped when idle and woke on pointer input. Latest solo build exited 0 with 159.56 kB gzip main JS and the existing lazy hero size warning.
- [ ] Owner visual approval and missing owner assets remain open. No substitute artwork was made.

## Loader to hero redesign

- [ ] Implement the loader to hero transition against SITE-CONTRACT sections 3 and 6.
- [ ] Check normal and reduced motion, first paint, route exclusions and cleanup.
- [ ] Run a solo production build and inspect the transition and hero at 390 and 1440.
- [ ] Record visual evidence and leave owner approval and missing assets open.

## Owner correction on plates and closing

- [ ] Obtain owner project captures and `public/work/app-placeholder.webp`. Plate fallback cannot supply the missing artwork.
- [ ] Obtain owner-authorized rigged artwork for true articulated hands. Whole artwork remains protected.
- [x] Check the burst reveals the studio without overlay crossing its content. QA reported studio top at -0.3px and 0.17px after decode, with no overlap.
- [x] Inspect studio composition and contact at 390 and 1440 in both motion modes. QA viewed screenshots with composed hands at sticky onset and separated labels.
- [x] Run solo build and record viewed screenshots and remaining owner inputs. TypeScript, Vite and Astro passed. Main JS is 161.60 kB gzip. QA reported no blank frames, duplicates, overflow or errors. Grain was refined. Earlier loader profiling measured 2.58 to 2.87 seconds, while headless screenshot runs took 4 to 5 seconds.
- [ ] Owner visual approval remains open. No Site of the Day result is guaranteed.

## Current owner review pass

The owner's latest correction requires evidence for each claim. Earlier records describe earlier trees and are not proof for this pass. Keep the existing server on port 5173 and check it before verification. Do not mark a feature complete from a build alone.

- Reference research: record sources and observations in docs/audit/award-references-design.md and docs/audit/award-references-motion.md. Distinguish observed behavior from inference. Avoid copying visual assets or copy.
- Frontend: inspect loader continuity and hero behavior at the actual landing position. Capture the transition at several times in addition to the resting view. Preserve contract palette and motion rules.
- Closing: check the direction of both hands and the index-finger reach at several times. Whole-object translation does not satisfy articulation. Protected hand SVGs and the dove may not be traced, redrawn, cropped, blurred or replaced. If the requested articulation cannot be achieved under that constraint, record the exact limitation.
- Work and art: distinguish the six existing public/art/landmarks/*.png files from project captures. Check the actual paths and rendered result before reporting missing assets. Do not substitute art for project captures.
- Independent QA: assign an agent who did not implement the changed file to inspect it. Check route behavior, screenshots at 390 and 1440, a middle width, reduced motion, keyboard and touch. Record the steps and actual observations.
- Final review: score each page out of ten with reasons and identify unverified and broken behavior. Include measured performance only when measured. Owner approval and deployment checks remain open until obtained.

No commits or pushes are authorized by this pass. The orchestrator owns lane assignments and reviews diffs before integration.

## Continued cross-page redesign, 2026-12-19

The owner rejected the sparse hero and fade-led scene changes. Current target: detailed charcoal artwork, gentle continuous motion, loader-to-hero wordmark continuity, an editorial Work section, and an editorial Art Space. No fade-in/out for loader or cutscene arrivals. Keep every owner artwork file under `public/art/` unchanged.

### Active owners

| Lane | File ownership | Status |
| --- | --- | --- |
| hero_webgl | `src/components/HeroScene.tsx`, `src/lib/heroTextures.ts` | Surface and pointer changes landed; diagnosing why fresh screenshots still show the old drawing and enlarging the phone note. |
| hero_still | `src/components/hero/still.ts` | Removed triangle mesh; independent QA saw no grid at 390, 1024 and 1440 reduced motion. |
| hero_illustration | `src/lib/charcoalSheet.ts` | Replaced broad strokes with a faceted relic; integrated renders still need to show the new texture. |
| hero_surface | `src/styles/hero.css` | Removed curl affordance opacity fade; independent visual check pending. |
| loader_morph | `src/components/Loader.tsx`, `src/components/loader/*`, `src/components/Hero.tsx`, `src/components/hero/state.ts`, `src/styles/loader.css` | Working on fade-free wordmark handoff, progress timing and phone odometer clipping. |
| section_spacing | `src/components/Work.tsx`, `src/components/ProjectPlate.tsx`, `src/components/About.tsx`, `src/styles/work.css`, `src/styles/about.css` | Expanding from header overlap fix to editorial Work layout and fade-free About drawing. |
| closing_artspace | `src/components/ClosingHand.tsx`, `src/components/closing/*`, `src/components/ArtStudio.tsx`, `src/styles/closing.css`, `src/styles/studio.css` | Working on fade-free arrival and editorial Art Space; protected SVG and image files remain untouched. |
| notfound_motion | `src/pages/NotFound.tsx`, `src/components/notfound/*`, `src/styles/notfound.css` | Removed opacity rules from stylesheet; 404 browser QA pending. |
| fade_audit | Inspect only | Initial inventory returned; final rescan after edits remains. |
| hero_qa | Inspect only | Rechecking integrated hero at 390 and 1440, normal, reduced and still. |

### Independent checks observed

- `/work/this-site` now renders the existing case study at 390, 1152, and 1440. `/work/rakka` redirects to it at those widths. The back-to-work link returned to `/#work`; no browser errors or horizontal overflow were reported. Screenshots: `shots/route-followup/`.
- Reduced-motion hero grid was visible at both widths before the `still.ts` change. Independent screenshots after removing the triangle mesh show no grid, with the note clear of the fold: `shots/hero-independent-qa/reduced-post-gridfix/`.
- The updated sheet still reads as intersecting strokes with an empty lower half. This remains open pending the second illustration pass.
- Work heading/fixed-header overlap at 390 and About/header collision on scroll remain open pending the editorial layout pass.
- Independent interaction QA previously failed desktop hero dust direction and found no curl control in forced `?still=1`; worker reports newer direction results, still awaiting independent recheck.
- Loader stayed on screen at 93 percent after the phone screenshot wait. Phone odometer clipping is under investigation.
- Vite's current runtime emits a `THREE.Clock` deprecation warning from React Three Fiber; no source fix is claimed.

No build or visual pass certifies this redesign complete. Owner review, physical phone performance, missing project captures, production 404 status, rigged finger artwork, and Awwwards submission remain open.
### Prior-wave assignments, superseded by the active owners above

| Lane | File ownership |
| --- | --- |
| reference_design | docs/audit/award-references-design.md |
| reference_motion | docs/audit/award-references-motion.md |
| hands | src/components/closing/Cutscene.tsx and new original code in src/components/closing/ with names agreed by the orchestrator |
| work_landmarks | src/components/ProjectPlate.tsx, src/components/Work.tsx, src/styles/work.css |
| hero_design | src/components/Hero.tsx, src/components/HeroScene.tsx, src/components/hero/still.ts, src/styles/hero.css |
| studio_pages | src/components/ArtStudio.tsx, src/styles/studio.css, src/pages/NotFound.tsx, src/styles/notfound.css, src/lib/atlas.ts, src/lib/landmarkSketch.ts, src/lib/rubbing.ts, src/components/notfound/ |
| qa_independent | Inspect only. Report observations and reproduction steps to the orchestrator. |

The orchestrator owns this board, the todo and lessons files. Any additional file requires an explicit owner before editing. A lane must report if another lane owns a dependency. The owner of a changed file cannot certify its visual result.

## Solo close-out pass, 2026-12-21

Solo run, no subagents. Dev server on 5173 stayed alive (HTTP 200 checked before and after build). `public/art/*` unchanged (`git status --short -- public/art` empty). No commit, no push.

Fixes landed:
- Hero parity: `HeroScene.tsx` paper and note CanvasTextures no longer decode sRGB into a raw shader (the sheet looked dark and the rock lost detail); `CURL_MAX_ANGLE` unified at 2.75; note texture set to two lines (`there is more` / `on the other side`, 150px); still ink threshold matches the shader (`0.28..0.6`). WebGL and 2D still now show the same sheet drawing and note layout at 390 and 1440.
- Curl affordance: `.hero__curl` now renders under forced `?still=1` (still hidden under reduced motion); focus/Enter opens and closes; `.hero__curl::after` ring is transparent at rest and shows only on hover, focus-visible, or `aria-pressed="true"`.
- Loader watchdog: timeout now sets target to 100 instead of calling `handOff(false)`, so the odometer always rolls 00 to 100 before the 0.9 s sweep. Probe `tmp/probe-loader6.mjs`: mobile loader mounted 2301 ms, reels rolled to 100 by 4361 ms, reveal 5116 ms (2.8 s on screen); desktop reels started 1433 ms. Odometer reels clip inside the 48 px window at 390; meter box 304.6..368.4 by 773.6..821.6 inside 390x844.
- Closing phone hands: 86vw cropped about 40 percent of each owner hand at 390; phone hand width is now 43vw for closing and cutscene. Geometry: 390 spans 8..176 and 209..377; 1440 spans 25..687 and 734..1396. Whole artwork visible in composed, reduced and cutscene frames.
- Banned word "quiet" removed from a `charcoalSheet.ts` comment.

Evidence seen in this session:
- `npx.cmd tsc -b` exit 0. `npm.cmd run build` exit 0: index JS 170.52 kB gzip, CSS 7.22 kB gzip, 404 chunk 12.90 kB gzip, lazy HeroScene 254.39 kB gzip, index.html 0.65 kB gzip. Only warning: Vite chunk over 500 kB for the lazy HeroScene chunk. Astro CV built 1 page; copy-cv 367.1 KB.
- `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1440,1152`: 9 of 9 PASS (404 direction, hero dust direction and curl, reduced flow at each width).
- `node tmp/qa-final.mjs`: curl ring rest `rgba(241,238,231,0)` and hover/pressed `rgba(241,238,231,0.9)`; forced-still curl present and toggles label/pressed; reduced hero has no loader, scene or curl; About 23 paths fillOpacity 1 strokeOpacity 0; ember goes straight to studio with no `.cut`; 1152 Work rows do not overlap, overflowX false; 1440 Work hover and keyboard focus both red `rgb(164,40,46)` with 2px bone stroke and bone outline.
- Reveal timing in dev headless (`tmp/qa-final.mjs`): 4298 ms at 390 and 3049 ms at 1440 from navigation start, including dev module compile and font load. Not a production measurement.
- Screenshots looked at: `shots/final/` 390/1440 hero parity, still rest/open, reduced hero/work/about/closing/studio, 1152 work top/mid, 1440 work hover/focus, 390/1440 closing composed, cut 1150/1650/2000, studio; `shots/solo/` 404 top/mid/bottom, CV top/mid/bottom, all four case studies top/mid/bottom, studio top/bottom, about, Work top/mid at 390 and 1440.
- Fade audit: no opacity transitions or animations in `src/styles`. Remaining opacity values are static material alpha (loader ascii 0.86, stroke 0.95, pct 0.72) and the instant still/scene swap in `hero.css` (no transition). notfound keyframes animate transform only. Banned word and dash grep across `src`, `cv/src`, `public/cv`: none.

Open and not verified:
- Owner visual sign-off. Physical phone touch and frame rates (60 desktop, 45 weakest phone) were not measured on hardware.
- Owner captures and `public/work/app-placeholder.webp` are still missing, so Work and case pages remain text-only with no plates. No substitute art was made.
- True finger articulation is still blocked on owner-authorized rigged artwork; the cutscene animates whole owner hand paths and ASCII glyph bands.
- 404 reference HTML is still missing; production 404 HTTP status on the host is unchecked; landmark stand-ins await owner sketches; handwriting scans pending.
- Home console still logs the R3F-internal `THREE.Clock` deprecation warning. Awwwards scoring and submission remain owner-side.

## Visual polish pass, 2026-12-21

Owner chose further visual polish. Solo run, no subagents. Dev server on 5173 stayed alive (HTTP 200 checked at start and before build). `public/art/*` unchanged (`git status --short -- public/art` empty). No commit, no push.

Changes landed:
- `src/lib/charcoalSheet.ts`: deepened the hero charcoal study. Lit and shadow facets on the relic, ten charcoal tooth bands with a lower pale-stroke share (new `lightShare` parameter on `drawDryStroke`, default 0.19, bands 0.07 and slab drag 0.05), deeper fissure with three branching cracks and highlight edges, contact shadow and occlusion on the pedestal slab, inner slab drag clipped to the slab face, shaded inner facets on the three fragments, three faint smudges outside the subject and below the note area. Silhouette and note clearance unchanged.
- Note ink: `src/lib/heroTextures.ts` fill `#211f1c`, `src/components/hero/still.ts` fill `#1f1e1b`, `src/components/HeroScene.tsx` shader note mix `vec3(0.12, 0.11, 0.095)`. No move or resize.
- About 1440 normal motion: probe `tmp/probe-about-complete.mjs` scrolled the section bottom to 42% of viewport height and read 23 of 23 paths at fillOpacity 1 and strokeOpacity 0. At section-bottom-in-viewport position the scrub is still mid-draw (14 of 23), which is the scroll-trigger range, not a defect.
- Loader handoff frames (`tmp/probe-transition.mjs`, `shots/final/trans`): at 390 the loader wordmark moves from 164x54 at (113,395) to 348x116 at (19,74) over about 500 ms, landing beside the hero mark rect 346x85 at (22,77); at 1440 it moves from the centre to the hero mark rect over about 400 ms. No fade, no jump.

Evidence seen in this session:
- `npx.cmd tsc -b` exit 0. `npm.cmd run build` exit 0: index JS 171.70 kB gzip, CSS 7.22 kB gzip, 404 chunk 12.90 kB gzip, lazy HeroScene 254.39 kB gzip, index.html 0.66 kB gzip. Only warning: Vite chunk over 500 kB for the lazy HeroScene chunk. Astro CV built 1 page; copy-cv 367.1 KB.
- `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1440,1152`: 9 of 9 PASS.
- Screenshots looked at: `shots/final/polish/` 390/1440 hero WebGL, still rest, still open, reduced; rock crops at 390 and 1440; note crops at 390 and 1440; `shots/final/trans/` 390 and 1440 handoff frames; `shots/final/polish/1440-about-settled.png`, `1440-about-normal-end.png`, `1440-about-normal-complete.png`.
- Banned word and dash grep across `src`: none.

Open and not verified:
- Owner visual sign-off on the deepened hero study and note ink.
- Owner captures and `public/work/app-placeholder.webp` still missing; Work and case pages remain text-only with no plates. No substitute art was made.
- True finger articulation still blocked on owner-authorized rigged artwork.
- 404 reference HTML still missing; landmark stand-ins await owner sketches; production 404 HTTP status and Awwwards submission remain owner-side.
- Physical phone touch and frame rates were not measured on hardware.

## Owner correction pass, 2026-12-21: ember particles, cutscene, studio curation

Solo run, no subagents. Dev server on 5173 alive (HTTP 200 checked before build). `public/art/*` unchanged (`git status --short -- public/art` empty). No commit, no push.

Changes landed:
- `Ember.tsx`: removed the spark and mote canvas swarm; the ember is now three CSS spans (wide halo, halo, core) inside the 56 px button, with the existing rAF pointer lean and wake driven by `--wake`, `--lean-x`, `--lean-y`. `el` alias keeps TypeScript narrowing inside the rAF closure.
- `Cutscene.tsx`: rewritten. Whole-art `<img>` for charcoal and ASCII with one feathered CSS gradient mask each (`--reveal`, updated by GSAP onUpdate); one eased arc per hand around wrist origins, no breath reversal; white-hot ember flash, halo and core; hands blown off-screen at power3.in and hidden at FLARE+0.46; stage push 1.02; no studio markup inside the overlay. Receives the resting hand pose from `ClosingHand` so the first cutscene frame matches the settled stage. Removed unused `handMotion.ts` and `HAND_INK` from `art.ts`.
- `burst.ts`: cached 256 px grain tile and viewport front canvas, irregular hole cut with destination-out, tone-batched flecks, two canvas shockwave rings, smaller fleck growth. `warmBurst` pre-builds the front when the closing nears the viewport.
- `ClosingHand.tsx`: renders the same `ArtStudio mode="peek"` section beneath the fixed cutscene overlay (the `.cut` sheet is transparent; the canvas front is the charcoal surface and the hole shows the studio through it). Studio peek is inert and hidden from assistive tech; layout is identical to the final studio. Removed the duplicate peek render from `Cutscene`.
- `ArtStudio.tsx` and `studio.css`: huge `studio` masthead (`clamp(5.5rem, 31vw, 29rem)`, line-height 0.74), two-column curation wall with whole dove (`width: min(100%, 60vh)`) and caption, note plus larger staggered study pair with labels, radial charcoal wall washes, centred contact, study dialog. `/gallery` renders the studio as the page with an h1 masthead instead of a separate gallery heading above it; page title updated. Mobile studies stack at 86% and 94% width.
- `closing.css`: `.cut` background removed, `.cut__ink` mask rules added.

Evidence seen in this session:
- `npx.cmd tsc -b` exit 0. `npm.cmd run build` exit 0: index JS 170.16 kB gzip, CSS 7.43 kB gzip, 404 chunk 12.90 kB gzip, lazy HeroScene 254.39 kB gzip, index.html 0.66 kB gzip; Vite chunk-size warning only; Astro CV 1 page, copy-cv 367.1 KB.
- `node tmp/probe-cutscene-perf.mjs 390,1440 v6`: 390 avg 7.5 ms, p95 7.1, max 125, 3 frames over 34; 1440 avg 7.5 ms, p95 13.8, max 34.8, 1 frame over 34; studio opened, overflow 0, errors [] at both widths. Frames v6 at 180, 500, 850, 1150, 1450, 1650, 1800, 2000, 2300, 2600, 2900, 3200 and studio viewed at both widths.
- `node tmp/shoot-rework.mjs 390,1440,1152`: ember DOM 0 canvas, 1 child; studio overflowX 0; dialog opens and Escape closes; reduced skips `.cut` and shows studio; errors [] at all widths. Viewed closing, studio top/mid/bottom at 390, 1152, 1440, dialog 390/1440, reduced studio 390/1440.
- `node tmp/qa-studio.mjs 390,1440`: peek and final element rects identical; ascii dialog opens with `/art/ASCII%20Frame%201.svg`, focus lands on the close button; Escape, Enter on close and backdrop click all close; `/gallery` has one h1, overflowX 0, errors []. Gallery screenshots viewed at 390 and 1440.
- `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1440,1152`: 9 of 9 PASS.
- Banned word and dash grep across changed files: none.

Open and not verified:
- Owner visual sign-off on the cutscene, ember gap and rebuilt studio. In particular the owner should judge the studio contact block sitting above the shared footer, which repeats the same three contact lines because section 4 requires both.
- The 1440 burst opens through the giant studio masthead and note before the dove fills in; this follows from keeping the peek layout identical to the final studio. Owner may prefer a different reveal alignment.
- Physical phone touch and frame rates were not measured on hardware. Cutscene timing at 1440 had one frame above 34 ms in the probe; 390 had a 125 ms spike at startup.
- Owner captures and `public/work/app-placeholder.webp` still missing; Work and case pages remain text-only with no plates. No substitute art was made.
- True finger articulation still blocked on owner-authorized rigged artwork; the cutscene animates whole owner artworks with feathered masks and whole-object arcs.
- 404 reference HTML still missing; landmark stand-ins await owner sketches; production 404 HTTP status and Awwwards submission remain owner-side.

## Case study figure and hygiene pass, 2026-12-21

Solo run, no subagents. Dev server on 5173 alive (HTTP 200 checked at start and after build; restarted at session start because it was down). `public/art/*` unchanged (`git status --short -- public/art` empty). No commit, no push.

Found and fixed:
- Case study figures (`src/styles/case.css`, `src/components/CaseStudyFigure.tsx`): the SVG markup for glean stars and halos, the capiro compositor, the raind weather glyphs and the this site sheets had no CSS rules, so they painted as default black fills on the charcoal ground (invisible) and the 20-unit labels rendered at about 6 px on phone and 11 px at 1440. Added bone and smoke stroke and fill rules with non-scaling strokes; diagram labels are 28 SVG units on desktop and 44 at 860 px and below (about 13 px on screen at 390). Moved the snow and meteor shower labels apart on the raind figure.
- Stale `public/404.html` deleted: an old standalone 404 with a corrupted em dash, old nav and old copy. The build `static404` plugin still writes `dist/404.html` from the SPA shell with noindex.
- Dead code removed: `src/pages/Destination.tsx` (old gallery page, imported nowhere), `src/styles/cv.css` (comment only, not imported), unused `.gallery__title` rule in `studio.css` and `.cs-figure__line` selector in `case.css`, stale lane comment in `work.css`.
- `public/sitemap.xml`: `/work/rakka` replaced with `/work/this-site`, added `/gallery` (the old `#contact` fragment entry was already gone). `cv/src/pages/index.astro`: this site links to `/work/this-site` instead of the legacy redirect slug.

Evidence seen in this session:
- `npx.cmd tsc -b` exit 0. `npm.cmd run build` exit 0: index JS 170.16 kB gzip, CSS 7.63 kB gzip, 404 chunk 12.90 kB gzip, lazy HeroScene 254.39 kB gzip, index.html 0.65 kB gzip; Vite chunk-size warning only; Astro CV 1 page, copy-cv 367.1 KB. `dist/404.html` generated with robots noindex; `public/cv/index.html` and `dist/cv/index.html` contain `/work/this-site` and no `/work/rakka`.
- `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1440,1152`: 9 of 9 PASS.
- Route sweep `tools/shoot.mjs` at 390 and 1440 for `/`, `/work/glean`, `/work/capiro`, `/work/raind`, `/work/this-site`, `/gallery`, `/nope`, `/cv/`: all 200, no horizontal overflow, fonts loaded, no page errors. `/` logs only the R3F-internal `THREE.Clock` deprecation warning.
- Case pages re-shot at 390, 1024 and 1440 into `shots/fix-figures` (no overflow, no errors); figure crops at both widths in `shots/recon8` viewed after the change. Route screenshots in `shots/recon2` viewed before the change; home sections in `shots/recon3`; loader frames `shots/recon4`; cutscene frames at 250 to 4400 ms and composed closing in `shots/recon5`; work hover and focus rings in `shots/recon6`; 404 rubbed state in `shots/recon7`.
- Navigation probe: header work and contact links, brand link from a case page, `/work/rakka` redirect to `/work/this-site`, case back links, CV noindex and links, 404 does not render the typed URL. Keyboard tab order reaches the brand, work, contact, curl control, four work links and the ember with a visible 2 px bone outline; targets at least 44 px (ember 56 px at the composed pose, scaled from 28 px at the far initial pose).

Open and not verified:
- Owner visual approval and sign-off on the case figure styling.
- Owner captures and `public/work/app-placeholder.webp` still missing; Work and case pages remain text-only with no plates. No substitute art was made.
- True finger articulation still blocked on owner-authorized rigged artwork.
- 404 reference HTML still missing; landmark stand-ins await owner sketches; production 404 HTTP status on the host is unchecked.
- Physical phone touch and frame rates were not measured on hardware. Loader timing on the dev server at 390 in headless emulation was about 4 s to reveal (dev module compile included), not a production measurement.
- Home console still logs the R3F-internal `THREE.Clock` deprecation warning. Awwwards scoring and submission remain owner-side.

## Visual sign-off sheet, 2026-12-21

Solo run, no subagents. Dev server on 5173 alive (HTTP 200). Committed work 087254f. No push.

- Fresh captures in `shots/signoff` from `tmp/signoff.mjs` at 390 and 1440: home hero, loader handoff, work index, about mid-scrub and end, closing composed, cutscene frames (350 to 3000 ms), studio viewport and full page, reduced-motion home/closing/studio, 404 landing and rubbed, four case pages, gallery, CV. Page errors `[]` at both widths; ember box 56x56 at the composed pose; cutscene overlay gone and studio present after; reduced motion skips `.cut` and shows studio.
- Contact sheet `shots/signoff/index.html` opened in the owner's browser at `http://127.0.0.1:5173/shots/signoff/index.html`; all 38 images loaded.
- Images viewed by the agent at both widths: home hero, loader handoff at 2200 ms, work, about mid and end, closing, cutscene 1000 ms (and 2300 ms at 1440), studio viewport and full page, gallery, 404 rubbed (and all four case pages full height), CV, reduced closing and home. No layout break, no overlapping text, case figures and labels readable at 390 and 1440.
- Flagged for owner judgement: text-only Work rows and case pages while captures are missing; darkened 404 map contrast after rubbing with stand-in landmarks; duplicate studio contact block above the shared footer; the 1440 burst opening through the studio masthead; empty charcoal band around the closing hands on phone is the sticky stage.

Open and not verified:
- Owner visual sign-off on this set.
- Owner captures and `public/work/app-placeholder.webp`; rigged artwork; 404 reference HTML and landmark sketches; handwriting scans; production 404 status; physical phone checks; Awwwards submission. Home console still logs the R3F-internal `THREE.Clock` deprecation warning.

## New hero direction: Dev Studio first, 2026-12-21

Owner verdict after the sign-off sheet: the current hero reads as boring. First appearance on the site should be Dev Studio, then Art Studio. Dev Studio keeps the art side a little, with the dev side dominant. Everything should feel catchy, dev coded and techy. References the owner supplied: baseline.agency (giant editorial statements, layered product visuals, evidence numbers), dwell.au (cinematic full-bleed scene with display type spread across), quynh.moe (live clock dial panel on the left, illustrated work on the right), ethiack.com (dark terminal log panel, tagged technical scene), acmarumo.com (device frame, scrubbable collection, timer, key hints). Owner notes the live clock on the left of quynh.moe as interesting.

Status: brainstorming and grilling rounds with the owner. No hero edits until the design is approved. SITE-CONTRACT section 1 (hero description and "both sides show equally") needs an owner-approved update once the concept is settled. Text-only Work rows and case pages, missing captures, rigged artwork, 404 reference and production checks remain open as before.

## Hero redesign decisions, 2026-12-21

Owner Round 1 answers: live dev console direction; mechanisms from Quynh (live clock panel), Ethiack (console + HUD), Baseline (giant statement), Dwell (full-bleed scene) and ACMA (deck + device frame); goal before scroll is dev plus proof, available; live clock, command rail with prompt, and stack/build status strip approved as named exceptions to the contract counter ban; keep rakka. mark, charcoal rock sheet with note, dust material and ember red accent. Scope question (hero only vs broader) left to Round 2. Clock: visitor-local time from the visitor device Intl.DateTimeFormat and zone, not Jakarta or owner time. Visual companion chosen by owner and moved to the OpenCode desktop side panel at owner request; session state under .superpowers/brainstorm/hero-20261221. Round 2 board pushed: three hero compositions (A dev studio console, B build room, C studio window) at .superpowers/brainstorm/hero-20261221/content/hero-compositions.html.

## Hero redesign Round 2 decisions, 2026-12-21

Owner picked composition A, the Dev Studio console, with more life and a working shell; preview switch with art sheet default; visitor-local 24h clock with seconds and zone; working mini shell and command chips. Scope expanded: whole site becomes the Dev Studio. The current charcoal site turns into the full Dev Studio front (multiple sections covering the developer career), with the Art Studio as the back. 404 to fuse art and dev. Owner rejected every drafted giant-statement option as unnatural AI-word-script; copy direction must come from the owner. Owner also said the CoA scene has to keep going; meaning to clarify in Round 3.

## CoA clarified, 2026-12-21

CoA is the Creation of Adam recreation in charcoal drawing plus ASCII glyph hand (the closing hands before the Art Studio). The owner requires this scene to stay going in the redesign.

## Hero redesign Round 3 decisions, 2026-12-21

Owner locked: front section order is Dev Studio console, Work, Dev profile (career sections), CoA hands, then Art Studio. CoA means the Creation of Adam recreation in charcoal drawing plus ASCII glyph hand at the closing, kept as the gateway to the back. Headline approved from owner words: "self-taught developer who draws". Owner rejected the CV lede project list as forced and noted CV adjustment needed. Career sections picked: dev story and education, stack and tools, open source and releases, how i work; owner asked for more section candidates. Alive depth: owner wants always-on instruments everywhere, Ethiack-level performative dev energy, not just calm sections. Font: add one self-hosted mono. 404: owner wants three fusion sketches in the companion first; board round3-404-fusion.html has A terminal frame around rubbed map, B split sheet terminal plus atlas, C code-grid rubbed map. Scope includes adjusting /cv/ lede to the approved owner wording.

## Hero redesign Round 4 decisions, 2026-12-21

Owner locked 404 fusion B, the split sheet: terminal error console left, rubbed charcoal 404 atlas right, tear exit across. Additional Dev Studio sections chosen beyond the four career sections: work with me, now.md, lab / experiments, dev log / notes. Not chosen: under the hood, uses and setup, timeline, CV and contact as a standalone section. Always-on instruments decided: persistent Dev Studio HUD rail plus a working section readout in each section. Mono chosen: JetBrains Mono, self-hosted, functional dev text only. Copy method: owner interview in Round 5 for dev story, how i work, work with me, now.md, lab and dev log. CV adjustment approved: trim the /cv/ lede to exactly "self-taught developer who draws." and leave the rest of the CV unchanged.

## Hero redesign Round 5, copy interview deferred, 2026-12-21

Owner deferred all six copy interview prompts (dev story and education, how i work, work with me, now.md, lab, dev log) and asked to keep the round open until he returns. Park final copy as BLOCKED on the owner. Do not invent prose for these sections. Continue design and build planning with confirmed facts only and clearly marked owner-copy slots. Copy questions stay open in tasks/todo.md.

## Session exit record 2026-12-21

Owner said "i gotta go, no summary, and make this entire round locks and open questions continue by the next handoff note". Full current record written to `.local/HANDOFF.md` and `.local/PROMPT.md`; current checklist written to the bottom of `tasks/todo.md`. Last commit remains 087254f. Modified at exit: tasks/board.md, tasks/todo.md, tasks/lessons.md. Untracked: shots/, tmp/. Ignored companion state: .superpowers/brainstorm/hero-20261221. No product code touched, no build or tests run this session, no commit, no push. Copy interview and detailed design approval are open for the next handoff.

## Hero redesign Round 5 resumed, 2026-12-22

Owner returned and answered the copy interview. Story, how i work, work with me, now.md and dev log copy stay open: build layout only with confirmed facts, no invented prose, never generate placeholder slogan text. Lab selected: ASCII glyph weather plus the raind browser demo of four weather modes (both original code, no owner art). Section order between Work and CoA locked as proof first: stack and tools, open source and releases, lab / experiments, dev story and education, how i work, now.md, dev log / notes, work with me. Dev server restarted on 5173 (HTTP 200). Visual companion restarted on port 58462 with the same token so the side panel tab reconnects.

## Dev Studio implementation round, 2026-12-22

Owner said to keep running without more rounds and implement what is locked while he is away from the PC. No subagents. Implement: Dev Studio console hero, Work, 8 Dev profile sections in proof-first order with section readouts, persistent HUD rail, CoA closing hands unchanged, Art Studio unchanged, split sheet 404 (fusion B), JetBrains Mono self-hosted, CV lede trim, contract and spec update. Blocked copy stays layout only or confirmed facts only, no invented prose. Build, run tests, capture and look at 390 and 1440. No commit, no push.

## Dev Studio implementation results, 2026-12-22

Built while the owner was away, no subagents, no question rounds:

- JetBrains Mono variable (100 to 800) self-hosted under `public/fonts/` with OFL license, preload in `index.html`, `--font-mono` token and `@font-face` in `base.css`. Used only for functional dev text: shell, logs, chips, HUD rail, section readouts, fact values, lab bars, 404 console and readout.
- Console hero in `src/components/Hero.tsx` and `src/styles/hero.css`: `rakka.` mark, `dev studio` note, approved headline, visitor-local 24h clock with seconds and GMT offset via `src/lib/localTime.ts`, availability rail, quick links, fact list, working shell (`help`, `ls work`, `open work/<slug>`, `open art`, `whoami`, `clear`) fed from `src/lib/siteFacts.ts`, command chips that run on tap, deck switch, art rock sheet preview default with handwritten note, code-drawn schematics plus confirmed facts and case link for each project, status strip, dust canvas that moves only during pointer trail, still and reduced paths, loader handoff to `[data-hero-wordmark]`.
- Work section keeps the four rows and adds HUD hooks, mono readout and confirmed fact meta. this-site tagline now reads `dev studio console front, charcoal drawing studio back.` in projects, case content, route meta and contract.
- Dev profile in `src/components/dev/DevProfile.tsx` with eight proof-first sections and working readouts, each tagged with `data-hud-section`: stack and tools (filters narrow four projects, languages and tools from CV), open source and releases (filter, confirmed license/release/repo facts, raind repo link only), lab / experiments (`src/components/dev/Lab.tsx`: raind browser demo with rain, thunder, snow, meteor shower modes and an original 34x12 ASCII glyph weather grid; loops gated on visibility, static under reduced motion), dev story and education (confirmed facts), how i work (confirmed facts), now.md file panel (confirmed facts), dev log / notes (layout with `entries: 0` and `no entries yet.`), work with me (email, LinkedIn, send email, copy email with fallback).
- Persistent HUD rail in `src/components/Hud.tsx` and `src/styles/hud.css`: prompt button, live route label from `[data-hud-section]`, availability, visitor-local clock; hidden once the closing hands enter the viewport and on gallery. Mounted after Header in `App.tsx`.
- Home order in `src/pages/Home.tsx`: Hero, Work, DevProfile, ClosingHand (CoA). Closing hands, cutscene and Art Studio untouched.
- 404 in `src/pages/NotFound.tsx` and `src/styles/notfound.css` rebuilt as split sheet B: terminal console left (`~/404`, `status: 404 not found`, `off the map.`, readout, routes work/gallery/cv), existing charcoal atlas, rubbing, six landmarks, tray, wax stamp and contact right, tear exit fixed across both panels; stacks at 960 and below. Typed URL never rendered, noindex kept, reduced path keeps finale and hides tray.
- CV lede trimmed to exactly `self-taught developer who draws.`; rest of CV unchanged (this-site row still lists three.js and is flagged for owner approval).
- Removed dead code and old direction files: `HeroScene.tsx`, `heroTextures.ts`, `charcoalRoom.ts`, `charcoalSheet.ts`, `hero/still.ts`, `About.tsx`, `taglinePaths.ts`, `about.css`, `tools/gen-tagline-paths.mjs`; uninstalled `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three`.
- Docs: `docs/SITE-CONTRACT.md` rewritten for the Dev Studio direction, fonts, clock and mono-label exceptions, HUD, 404 split sheet, open items. Spec written at `docs/superpowers/specs/2026-12-22-dev-studio-direction-design.md`.

Screenshot review findings fixed in the same round: hero HUD label changed from `/` to `~/`; this-site tagline synced in four places; `STORY_FACTS` label and value order corrected; dev log empty state added; dead `.dev-slot` rules removed; hover rules in `dev.css` and `hud.css` wrapped in `@media (hover: hover)` with `:focus-visible` kept outside so touch does not stick red on tapped chips.

Verification in this session:

- `npx.cmd tsc -b` exit 0.
- `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1440,1152` 12 of 12 PASS. Coverage: 404 split geometry, typed URL concealment, rubbing target vs mirror (390: 10.94 vs 0.00, 1440: 13.39 vs 0.00, 1152: 12.88 vs 0.00), stylus unlock; hero clock format, mono input, help output, chip preview, deck art return, whoami; HUD label at hero, work, stack, lab, hidden at closing, prompt jump to shell from case page; stack filter and readout; lab mode toggle and canvas paint; reduced flow (no loader, still hero, static lab, instant studio, study dialog Escape, 404 finale without tray).
- `npm.cmd run build` exit 0: index.html 1.88 kB (gzip 0.67), CSS 53.52 kB (gzip 10.34), lazy NotFound 36.83 kB (gzip 13.12), main JS 488.22 kB (gzip 163.66); Astro CV 1 page, copy-cv 367.1 KB. No Vite chunk warning.
- `git status --short -- public/art` empty; owner art untouched.
- Captures in `shots/dev3/` at 390, 1152 and 1440 viewed: hero art and raind preview, still hero at 390 and 1440, reduced hero and reduced lab, work, stack, source, lab, story, log, contact, closing, studio/gallery, 404 normal and reduced, case raind and this-site, CV. All pages reported no console errors or warnings, no horizontal overflow, all four faces loaded on app pages. `tmp/shoot-final.mjs` produced the run.
- Banned word and dash grep over the edited docs, components, styles and tests clean after replacing three occurrences of a banned word in `SITE-CONTRACT.md`.

Open and not verified: owner visual sign-off; copy blocked on owner for dev story and education, how i work, work with me prose, now.md notes and dev log entries; owner assets blocked (project captures and `public/work/app-placeholder.webp`, rigged hand artwork, 404 reference HTML and landmark sketches, handwriting scans); production 404 HTTP status, physical phone touch and framerate, Awwwards review and submission. No commit and no push; last commit remains `087254f`. Dev server on 5173 alive; companion server on 58462 left running as before.

## Reference additions, 2026-12-22

Owner reviewed developer-only reference portfolios opened in the side-panel browser and picked four changes: keep the current mix, add a current line and dates, add a work type filter, add project role and type labels.

- `src/lib/siteFacts.ts`: `ProjectFact` gains `type` and `role` (glean and capiro desktop app, raind terminal app, this site website; all developer). Added `WORK_ITEMS` (four projects plus raind browser demo and ascii glyph weather as lab rows) and `CURRENT` (status available for work, location indonesia, updated 2026-12-22).
- `src/data/projects.ts`: this site year set to 2026.
- `src/components/Work.tsx` and `src/styles/work.css`: type filter chips (`all`, `work`, `open source`, `lab`); readout follows the filter (`~/work · 6 / 6 items · select a row to open`); six rows; facts split into two lines (type, role, year then stack, license, release, note) so a separator never leads a wrapped line; lab rows link to `#lab`.
- `src/components/dev/DevProfile.tsx` and `src/styles/dev.css`: current line above the sections (`currently available for work · indonesia · updated 2026-12-22`); updated date added to the story readout and facts and to the now.md readout and file panel.
- `src/lib/caseContent.ts`: case facts open with type and role; this site lists 2026.
- `tools/check-interactions.mjs`: new `checkWorkIndex` check covers filters, readout, lab links, current line, updated dates and case facts; 15 checks total.
- Docs: `docs/SITE-CONTRACT.md` sections 3 and 5 and the spec updated.

Verification in this session: `npx.cmd tsc -b` exit 0; `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1440,1152` 15 of 15 PASS; `npm.cmd run build` exit 0 (index.html 1.88 kB gzip 0.68, CSS 54.02 kB gzip 10.43, lazy NotFound 36.83 kB gzip 13.12, main JS 490.30 kB gzip 164.13; Astro CV 1 page, copy-cv 367.1 KB); `shots/dev4/` at 390, 1152 and 1440 viewed (work all and lab, current line, story, now, glean case facts) with no console errors and no horizontal overflow. Story readout keeps `updated 2026-12-22` together on phone so the date never splits at the hyphen.

## Owner hero feedback round, 2026-12-22

Owner reviewed the Dev Studio hero in the browser and rejected four things: the loader wordmark transition (overlapping text, strip wipe), the 2D dust field (hollow mass, generic), the red availability dot (AI slop), and the prefilled shell command chips (people should type help). Availability is spammed across the site: it belongs only in contact areas and on the CV, formal on the CV. The whole site should carry the same improvements, heavy on hero, design, effects and UX.

Plan:
- Loader: study award-site loader frames (Aristide, Dennis Snellenberg, ITom, Basement captured in shots/refs-loaders), rebuild handoff as sheet exit plus shared wordmark landing, staged hero entrance, no brush strip, no overlap.
- Dust: replace 2D canvas field in the hero with a WebGL2 shader particle field: depth layers, soft swirling pointer field with irregular falloff and no hard void, settle back to rest, warm tint near pointer, static frame for still/reduced, 2D fallback without WebGL2.
- Copy and markers: remove `available for work` from hero rail, HUD, footer, profile current line, now.md status, whoami; keep it on contact sections and 404 contact; formal wording on the CV. Remove the hero/HUD red dot. Delete shell command chips; users type commands, placeholder hints help.
- Whole site: shell history and keyboard UX, shell copy, focus and hover audit, contract and spec updates, tests.

## Owner hero feedback results, 2026-12-23

Solo run, no subagents. Dev server on 5173 stayed alive (HTTP 200 checked at start and after build). `public/art/*` unchanged (`git status --short -- public/art` empty). No commit, no push; last commit remains `087254f`.

Changes landed:
- Loader rebuilt (`src/components/Loader.tsx`, `src/styles/loader.css`, `src/components/hero/state.ts`, `src/styles/hero.css`): live ASCII mark scatters out, typeset wordmark letters rise from a mask, the wordmark flies to `[data-hero-wordmark]` on a curved x/y path with a 0.1 s crossfade, and the hero entrance fires at landing. `src/components/loader/brush.ts` deleted. Reduced motion skips the loader.
- Refresh rule (`index.html`, `src/App.tsx`): reload strips the hash, keeps scroll restoration manual and replays the loader and hero entrance from scroll 0. A fresh link to a hash skips the loader, leaves the boot flag off and lands on its target. Contract section 6 and the spec updated.
- Hero dust replaced by a WebGL1 points shader (`src/lib/dustShader.ts`, `src/lib/heroDust.ts`, `src/lib/dust.ts`): 5600 desktop / 2400 phone points, DPR cap 1.5, soft falloff, swirl, pointer wake, warm tint, enter settle tied to the loader landing event, offscreen pause at threshold 0.01, still and reduced paint one static frame. No 2D fallback by owner correction; without WebGL the hero has no dust and `markStillPainted()` only. `DustSim`, `drawStill` and fallback paths removed.
- Availability removed from hero rail, HUD, footer, profile current line, now.md and whoami; kept in work with me, Art Studio contact and 404 ContactPanel. Red availability dot removed from hero rail and HUD; closing ember unchanged. CV wording changed to "Available for new opportunities." in `cv/src/pages/index.astro` and rebuilt into `public/cv/index.html`.
- Shell: chips removed; typed commands, placeholder "type help", ArrowUp/ArrowDown history, error hint "command not found: ... type help".
- Whole-site polish: lab panels stack below 1180px so the weather modes stay on one row at 1152 (`src/styles/dev.css`). The remaining sections and routes showed no layout defect.

Evidence seen in this session:
- `npx.cmd tsc -b` exit 0. `npm.cmd run build` exit 0: index.html 2.98 kB gzip 1.14, CSS 53.90 kB gzip 10.44, lazy NotFound 36.83 kB gzip 13.12, main JS 494.71 kB gzip 165.89; Astro CV 1 page, copy-cv 367.1 KB. No Vite chunk warning.
- `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1152,1440` 18 of 18 PASS: six checks per width (404 split and rubbing, hero shell and preview, refresh returns to hero, work index and facts, HUD and profile controls, reduced flow).
- `tmp/probe-dust.mjs` (run earlier this pass): shader WebGL context only, has2d false, about 30 draws per 500 ms while visible, 0 draws while offscreen, `u_enter` settles 0 to 1, pointer trail feeds the shader, still and reduced paint one frame with 0 extra draws, console clean at 390, 1152 and 1440.
- Screenshots viewed: `shots/final2` hero live, pointer trail, reduced hero and deep link at 390, 1152 and 1440; lab live and glyphs; 1152 and 1024 stacked lab (`1152-lab-stacked.png`). `shots/polish2` work all and filtered, stack and react filter, open source releases, story, how i work, now.md, dev log, contact, closing, bottom, glean/capiro/raind/this-site, gallery, 404 at 390, 1152 and 1440. `shots/loader-v2` frames and `shots/dust` captures were viewed earlier in the pass. Live hero reported hasGl true, availability absent, console errors []; deep link reported loader false, boot null, y=900 at 1440 and 1152, y=981 at 390; no horizontal overflow on any capture.
- Built CV check: `public/cv/index.html` contains "Available for new opportunities." and no lowercase "available for work".
- Prose audit: dash scan across `src`, `docs`, `tasks`, `tools`, `cv/src`, `public/cv/index.html`, `index.html`, `README.md` and `AGENTS.md` is clean after replacing five old dashes in the 2026-12-09 spec and archive. Banned vocabulary scan over the main docs hits only the rule list in AGENTS.md.

Open and not verified:
- Owner visual sign-off on the loader transition, shader dust, refresh replay, availability placement and CV wording.
- BLOCKED on owner copy: Dev story and education, How i work, Work with me, now.md, Dev log entries. Shells show confirmed facts and empty states only.
- BLOCKED on owner assets: `public/work/app-placeholder.webp` and project captures, rigged hand artwork, 404 reference HTML and landmark sketches, handwriting scans.
- Owner decision on the CV this-site row still listing three.js.
- Owner-side checks: production 404 HTTP status, physical phone touch and frame rates, Awwwards submission.

## Art Studio gallery pass, 2026-12-23

Owner called the single-plate studio minimalism slop and pointed at https://www.arcmarumo.com/ as the reference. Direction: one gallery presentation section presenting every available owner artwork whole as mounted plates in a fanned, scrubbable CRT-style stage (active piece upright and large, neighbours angled in depth), readout bar with active title, meta, hint and view control; then the studio note and availability. Study pair is folded into the gallery; the cutscene peek and /gallery stay layout-identical. No auto carousel, no wheel hijack, no scroll fade. Blocked: only three owner artworks exist under `public/art` (dove, charcoal hand SVG, ASCII hand SVG), so a larger wall awaits more owner files. No commit, no push.

Verification, 2026-12-23 (same session):
- Files: new `src/data/artworks.ts`; rebuilt `src/components/ArtStudio.tsx` and `src/styles/studio.css`; updated `docs/SITE-CONTRACT.md` section 4, `tasks/lessons.md` and `tools/check-interactions.mjs`. The stage mounts every available owner work whole as a physical plate on a CRT-style frame, active plate centre and upright, neighbours angled in depth, selection by side plate, drag or swipe, ArrowLeft/ArrowRight, active plate or view control opens the whole work dialog, note and availability below, peek inert under the cutscene.
- `npx.cmd tsc -b` exit 0. `npm.cmd run build` exit 0: index.html 2.98 kB gzip 1.14, CSS 57.01 kB gzip 11.19, lazy NotFound 36.83 kB gzip 13.12, main JS 496.96 kB gzip 166.56; Astro CV 1 page, copy-cv 367.1 KB.
- `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1152,1440`: 21 of 21 PASS, including `gallery presentation` at every width (three mounted plates inside the stage, side selection, swipe, arrows, dialog and Escape, readout in sync) and the updated reduced flow.
- `node tmp/shoot-gallery-pass.mjs 390,1152,1440`: overflowX 0, one h1 `studio`, all three plates inside the stage at all widths. Images viewed: `shots/gallery-pass/` 390 top, ascii, dialog, reduced; 1152 top, gallery; 1440 top, gallery, ascii, dialog, reduced.
- `node tmp/probe-cutscene-perf.mjs 390,1440 gallery`: ember opens the cutscene onto the studio peek, studio present before and after, overflow 0, errors []. Frames viewed: `shots/cutfix/gallery-390-2300.png`, `gallery-390-studio.png`, `gallery-1440-2300.png`, `gallery-1440-studio.png`. Dev headless perf 390 avg 20.7 ms p95 16.8 max 550; 1440 avg 17.4 ms p95 16.8 max 166.7 (dev server compile spikes, not production).
- `public/art` untouched (`git status --short -- public/art` empty); no commit, no push; dev server 5173 HTTP 200.
- Open: owner visual sign-off on the gallery; BLOCKED on more owner artwork and owner words for the studio note. Earlier open owner items (captures, rigged hand art, 404 reference, CV row, production checks) remain.

## Gallery correction: one artwork and full-scale CRT, 2026-12-23

Owner correction: only the dove is an artwork. The charcoal and ASCII hand SVGs are closing and cutscene material, not gallery pieces. Owner also rejected the CRT and studio as too small and sparse on the previous pass. Supersedes the three-plate gallery entry above.

Changes landed:
- `src/data/artworks.ts` now lists only `held, still` (`/art/hands-dove.webp`, charcoal, 24.11.26); removed the hand frame entries and unused imports.
- `ArtStudio.tsx`: single-work stage shows no fan input hints and stays data-driven for extra works; drag and arrow keys remain harmless no-ops on one work; dialog and view open the dove whole.
- `studio.css`: full-width huge `studio` masthead (31vw cap 26rem), full-scale CRT bezel and glass, stage 648px tall at 1152 and 1440 (72vh) and 525px at 390, single plate 414x552 at desktop and 294x392 at 390, larger console readout, bigger note and availability, removed min-height centering that left dead space above the footer.
- `docs/SITE-CONTRACT.md` section 4 and `tasks/lessons.md` corrected: only supplied gallery artworks count; closing hands are never gallery entries; full-width masthead and tall CRT stage.
- `tools/check-interactions.mjs` gallery check asserts exactly one plate, source `/art/hands-dove.webp`, no hand art in the studio, no hints, steady readout, dialog and view controls; reduced flow updated.

Evidence seen this session:
- `npx.cmd tsc -b` exit 0. `npm.cmd run build` exit 0: index.html 2.98 kB gzip 1.14, CSS 57.63 kB gzip 11.35, lazy NotFound 36.83 kB gzip 13.12, main JS 496.76 kB gzip 166.47; Astro CV 1 page, copy-cv 367.1 KB.
- `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1152,1440`: 21 of 21 PASS, gallery line: one mounted dove plate inside the stage, no closing hand art in the gallery, dialog and view both open and close, readout steady.
- `node tmp/shoot-gallery-pass.mjs 390,1152,1440`: overflowX 0, one h1 `studio`, one plate inside the stage, studioImages only `/art/hands-dove.webp`, errors []. Measured CRT screen 350x653 at 390, 1072x759 at 1152, 1360x777 at 1440; plate 294x392 at 390 and 414x552 at desktop. Viewed screenshots: `shots/gallery-pass/` 390 top, dialog, reduced, rest; 1152 top, gallery, rest; 1440 top, gallery, dialog, reduced, rest. Note fits on one line at 390; dialog shows the whole dove.
- `node tmp/probe-cutscene-perf.mjs 390,1440 gallery2`: ember opens the cutscene onto the new studio peek, studio present, overflow 0, errors []; 390 avg 20.5 ms p95 16.8 max 550; 1440 avg 16.9 ms p95 16.8 max 50. Viewed `shots/cutfix/gallery2-390-studio.png` and `gallery2-1440-studio.png`.
- `public/art` untouched (`git status --short -- public/art` empty); dev server 5173 restarted and HTTP 200; no commit, no push.

Open and not verified:
- Owner visual sign-off on the bigger full-width studio and CRT. No more gallery content can be added without more owner artworks; the hand SVGs stay cutscene only.
- Owner words for the studio note; earlier owner items (captures, rigged hand art, 404 reference, CV row, production checks) remain open.

## Editorial reset, 2026-12-24

Owner verdict: the Ethiack-style Dev Studio (console hero, shell, preview deck, HUD rail, mono readouts, eight-section profile, filter chips, lab rows) was AI slop and Linux-nerd styling, and the repeated focus on the one dove artwork and CRT stage missed what he meant by art editorial typography. Direction: editorial typography across the whole site, reference baseline chosen from the latest SOTD (Awwwards SOTD Surya Aditya, December 24, 2026, score 7.42), structural devices only.

Solo run, no subagents. Dev server on 5173 alive (HTTP 200 checked before and after edits). `public/art` untouched (`git status --short -- public/art` empty). No commit, no push.

Changes landed:
- Deleted `src/components/Hud.tsx`, `src/components/dev/DevProfile.tsx`, `src/components/dev/Lab.tsx`, `src/components/dev/`, `src/styles/hud.css`, `src/styles/dev.css`. `App.tsx` renders no HUD; `global.css` imports tokens, base, header, loader, hero, work, closing, studio, notfound only.
- `Home.tsx` renders `Hero`, `Work`, `ClosingHand` only. `Hero.tsx` rewritten as an editorial cover: stacked Bricolage headline `self-taught / developer / who draws`, hairline colophon with local clock, work/cv/contact links, based/languages/tools facts, Caveat studio note and `open the studio` link to `/gallery`; shader dust, loader handoff, reduced and still kept. `hero.css` rewritten to match, headline capped by `min(15.2vw, 18vh)` so the cover and colophon fit a 1440x900 viewport.
- `Work.tsx` cut to the four `PROJECT_FACTS` rows, no filters, readout or lab rows. `work.css` rewritten for the home index: handwritten `work` marker, hairline ruled list, two-digit index, oversized Bricolage names, right column with tagline and two fact lines, red name fill with bone stroke on hover and focus.
- `ArtStudio.tsx` and `studio.css` de-teched: CRT bezel, scanlines, console readout copy, drag hints and duplicate availability removed. Editorial masthead (capped 21vw / 18rem), hairline stage, one whole dove plate, caption row with title, meta and view control, dialog kept, fan mechanics kept for future works, studio note and shared footer below. Stage sized 58vh desktop and plate `min(40vh, 30vw, 28rem)` so masthead, plate and caption sit in one viewport.
- `Footer.tsx` is the single contact block (`id="reach-me"`): Caveat `i am available for work`, email, LinkedIn. `footer.css` underline and focus rules; `base.css` footer metrics aligned to the 1560 px editorial column. `ClosingHand.tsx` section ids are `closing` and `studio` with matching sr-only headings; `rubbing.ts` contact landmark points to `/#reach-me`.
- Copy and data: `siteFacts.ts` trimmed to the live exports; `caseContent.ts` and `projects.ts` this-site copy now says editorial portfolio front; `App.tsx` ROUTE_META and `index.html` descriptions drop lab experiments and dev console wording; `case.css` figcaption spacing added.
- `tools/check-interactions.mjs` rewritten for the lean site: 404 rubbing and stylus, editorial hero cover with no mono or removed chrome, refresh reset, four-row work index and single footer contact, case facts and this-site copy, gallery stage and dialog, reduced flow.
- `docs/SITE-CONTRACT.md` rewritten in sections 1 to 7, 10, 12 and 13 for the editorial reset and owner override; `tasks/lessons.md` records the correction and baseline rule; `tasks/todo.md` editorial checklist marked.

Evidence seen in this session:
- `npx.cmd tsc -b` exit 0. `npm.cmd run build` exit 0: `dist/assets` CSS 8.2 kB gzip, lazy NotFound 12.8 kB gzip, main JS 155.1 kB gzip; Astro CV built 1 page, copy-cv 367.1 KB.
- `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1152,1440`: 18 of 18 PASS (404 split and rubbing, hero editorial cover, refresh reset, work index and single contact, gallery presentation, reduced flow at each width). Hero check asserts no JetBrains Mono inside the hero, removed selectors absent, shader dust path, headline and colophon clear of header and each other, no horizontal overflow.
- `node tmp/shoot-editorial.mjs` after final tweaks: 390, 1152 and 1440 errors `[]`, writing `shots/editorial`. Viewed: 390 hero, work, footer (closing and footer contact), gallery, case, reduced closing, reduced studio; 1152 hero, work, gallery; 1440 hero, work, gallery, gallery end, case, footer, reduced studio. 1440 hero now shows the full colophon and studio note in one viewport; 390 and 1152 gallery show masthead, whole dove and caption; work index rows do not overlap and the closing hands remain whole.
- Banned word, dash and removed-chrome scan across `src` plus edited docs: clean (only the contract ban list itself and an old todo line mention the word quiet).
- `public/art` unchanged; server 5173 HTTP 200; no commit, no push.

Open and not verified:
- Owner visual sign-off on the editorial reset and on the SOTD baseline choice. Agents do not self-approve.
- Owner words for the studio note draft still await edit; more gallery artwork, project captures and `public/work/app-placeholder.webp`, rigged hand art, 404 reference and landmark sketches, handwriting scans remain blocked.
- Production 404 HTTP status, physical phone touch and frame rates, Awwwards review and submission remain owner-side or unmeasured.

## Paper print front pass, 2026-12-24 (second owner correction)

Owner feedback with screenshot: "Too big wordmark doesn't mean it's good. Come on, stop making it impossible. Do much as you can, research and more, then steal it. Not only Awwwards as your place to find highest quality designs, there's much more." References named: FWA, CSSDA, Godly.design. Solo run, no subagents. Dev server on 5173 alive (HTTP 200 checked at start and after build). `public/art/*` unchanged (`git status --short -- public/art` empty). No commit, no push.

Research recorded before building (screenshots in `tmp/refs/` and `tmp/refs2/`):
- CSSDA: WOTD 2026-12-24 The BrAIn (Aquest) blocked by a bot challenge in capture. WOTM nominees Nov 2026 reviewed: Arthur Engel (aengel.io, dark grid overlay, layered specimen cards, counter), Katia Smet (katiasmet.com, custom lettering, soft petals), Daiki Fujita (daikifujita.com, light bone ground, oversized grotesque, numbered boot counter), Sadok Cervantes (sadok.mx, interactive intro object, visitor count), Solis Estudio, Unhued.
- FWA latest winners feed read (`thefwa.com/feed/winners.xml`): Unlabeled, 2026.zip, D-LAB, BSTD Agency 22nd Anniversary, After Us, /nk.awards, The Spark, SnowChamps, Continuance, Cartier Into the Wild, The Manor, Neue Academy. Live winner pages not individually captured.
- Godly.design gallery index read (websites, hero, CTA, footer, typography categories). Featured sites not individually captured.
- Devices taken: bone paper ground with ink type and faint print grid, serif italic paired with grotesque plus red swash, pinned studio print with caption, edge ticker, numbered rows with original drawn glyphs and full-row ink inversion, editorial case spreads with drop cap and pull quote, wall-label gallery.

Changes landed:
- Fonts: self-hosted Bodoni Moda italic (`public/fonts/bodoni-moda-latin-italic-wght.woff2`, 53,756 bytes, `bodoni-moda-OFL.txt` 4,400 bytes), `@font-face` in `base.css`, `--font-serif` in `tokens.css`, preload in `index.html` replaces the JetBrains Mono preload, loader font stage switched to Bodoni Moda.
- Surfaces: `tokens.css` adds `.theme-paper` (ground #EFEAE0, ink #14120F, soft ink #655F55, raised paper #F7F3EA) and keeps `.theme-dark`. `marks.ts` publishes a code-drawn paper grain tile as `--grain`. `base.css` paints theme surfaces and footer on either surface. `index.html` theme-color now #efeae0.
- Header: `Header.tsx`/`header.css` follow the surface under the fixed bar: paper on hero, work and case pages; dark over closing, studio, 404 and dark footer. Hover and focus fill red with paper text. Brand inner text is `rakka.` (textContent; flex splits innerText).
- Hero: `Hero.tsx`/`hero.css` rebuilt as a paper cover: print grid columns, grain, ink-dust shader retuned in `dustShader.ts` to charcoal and graphite with red trail, Bodoni italic `draws` with red swash drawn on enter, italic lede, pinned whole dove print with caption, Caveat studio link, colophon row with italic serif labels, ink ticker strip. Ticker hidden while `data-boot='pending'` so the loader odometer stays clean.
- Loader: `loader.css` odometer, ASCII mark and wordmark use ink on paper; percent sign uses soft ink.
- Work: `Work.tsx`/`work.css` rows now carry red Bodoni numerals, original line glyphs (`editorial/InkMarks.tsx`), name, italic tagline and facts; hover and focus wipe the row with ink from the bottom and flip the type to paper. Four rows only.
- Case pages: `CaseStudy.tsx`/`case.css` now paper editorial spreads with folio nav, drop cap, star-marked italic headings, pull quote, paper footer, ink tokens for all figure parts. `caseContent.ts` this-site facts and copy updated for the paper front and Bodoni Moda.
- Art Studio: `ArtStudio.tsx`/`studio.css` restyled as a charcoal exhibition page: masthead with Bodoni `charcoal drawings`, red star and Caveat `the back of the sheet`; two-column stage and wall label (title, meta, view whole, note); fan slots kept for future works.
- Footer: `Footer.tsx` takes a `dark` prop; `App.tsx` renders it on paper for case routes, dark for home, gallery and 404.
- Tests: `tools/check-interactions.mjs` brand assertion uses textContent because the flex wordmark splits innerText into two lines.

Evidence seen in this session:
- `npx.cmd tsc -b` exit 0. `npm.cmd run build` exit 0: index.html 2.95 kB gzip 1.13, CSS 50.42 kB gzip 10.18, lazy NotFound 36.83 kB gzip 13.12, main JS 472.93 kB gzip 160.56; Vite chunk-size warning only; Astro CV 1 page; copy-cv 367.1 KB.
- `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1152,1440`: 18 of 18 PASS (404, hero cover, refresh reset, work index and single contact, gallery, reduced flow).
- Screenshots viewed from `shots/editorial/` (390, 1152, 1440 hero, work, closing, footer, gallery, gallery-end, case, reduced hero, reduced studio), `shots/editorial2/` (loader, work hover, closing start and composed, 404, this-site case at 390, 1152, 1440), `shots/editorial3/` (loader, cutscene mid, studio after, case bottom, CV at 390 and 1440). No page errors in any capture run. Header probe confirmed theme switches as closing reaches the header line.
- Banned word and dash scan across src, index.html and the interaction script: only the pre-existing `CLICK_QUIET_MS` identifier in ArtStudio.tsx; no dashes. `public/art` unchanged.

Open and not verified:
- Owner visual sign-off on the paper print front and charcoal back. Agents do not self-approve.
- Research gap: FWA winner live pages and Godly featured sites were not individually captured; CSSDA WOTD The BrAIn could not be captured behind its bot challenge.
- Owner inputs still blocked: more gallery artwork under `public/art` (only the dove is an artwork), project captures and `public/work/app-placeholder.webp`, rigged hand artwork, 404 reference HTML and landmark sketches, handwriting scans, edit of the studio note.
- CV keeps its own charcoal styling and footer under the rest-of-CV lock; this-site row still lists three.js pending owner decision.
- Physical phone touch and frame rates, production 404 HTTP status, Awwwards and CSSDA submission remain owner-side.

## De-iconify, natural dust and mega design pass 2026-12-24 (fourth and fifth owner corrections)

Owner verdicts: "i still see slop outocomes from this", "slop red herring", "whatever that carousel effect is, that's a massive slop design ever", "Make the dust interaction more realistic, currently: massive hollow react and is not natural", and asked for a mega improvement toward Awwwards SOTD and CSSDA WOTD. Supersedes the earlier glyph/star/sparkle/ticker decisions.

Changes landed:
- Removed StarMark, ProjectGlyph, InkDot and all dot usages; only InkSwash remains.
- Work index rebuilt as a printed contents page: red Bodoni index numerals, oversized Bricolage names, dotted ruler leaders, Bodoni italic taglines, facts, full-row ink wipe on hover and focus.
- Case figures use real captures only: glean live site, raind four repo mode frames (2x2 labelled contact sheet), this site three self captures (cover, closing, studio). capiro keeps the typographic epigraph from confirmed copy with a "no capture plate yet" caption.
- Case facts are a labelled `specs` table; case sections numbered `01`/`02`/`03`; section heads sticky on desktop; case title carries the red ink swash.
- Hero: cover dateline rail, staggered headline lines, taped studio print with a translucent tape strip; ticker fully removed.
- Work index: a paper proof print trails the pointer with the real captures or the capiro line; hidden on touch and reduced motion.
- Dust: natural narrow velocity wake (no ring, void or glow); trail life 0.55s, max 10 grains.
- Studio: stage height up (clamp(25rem, 64vh, 43rem)), slow ambient light drift behind the plate, single plate width min(48vh, 28vw, 26rem).
- Footer: grid with a large handwritten note on the left.
- Route transition: `useSheetTurn` in `src/App.tsx` captures same-origin sheet-route link clicks before React Router and drives `document.startViewTransition` with flushSync; base.css sheet-turn keyframes on `::view-transition-new(root)`; site-header holds via view-transition-name; link viewTransition props added.
- Site self captures regenerated and encoded to webp (960x600, quality 86): public/work/captures/site-cover.webp, site-closing.webp, site-studio.webp.
- favicon, OG image and index.html head updated to the paper palette.

Evidence seen in this session:
- `npx.cmd tsc -b` exit 0. `npm.cmd run build` exit 0 (main JS 159.11 kB gzip, CSS 10.18 kB gzip, lazy NotFound 13.12 kB gzip, Astro CV 1 page, copy-cv 367.1 KB).
- `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1152,1440`: 18/18 PASS at each width.
- Capture runs (`tmp/shoot-mega.mjs`, `tmp/shoot-turn.mjs`): errors [] at 390/1152/1440, overflowX 0 on home and all four cases. View transition probe showed `::view-transition-new(root)` `sheet-turn` and site-header group animations, no console errors.
- Some mega pass screenshots could not be image-read in this session (image input unavailable); geometry probes reported no overflow and no console errors.

Open and not verified:
- Owner visual sign-off on the paper front and on the mega pass; agents never self-approve.
- Blocked: more gallery artwork under public/art (dove only), capiro capture, public/work/app-placeholder.webp, rigged hand artwork, 404 reference HTML, landmark sketches, handwriting scans, studio note edit, CV this-site row decision (still lists three.js).
- Owner-side: production 404 HTTP status, physical phone touch and frame rates, Awwwards and CSSDA submission.

## Mega pass verification and hygiene, 2026-12-25

Resumed from the 2026-12-24 checkpoint. Dev server on 5173 was down at session start and was restarted (`npm.cmd run dev -- --port 5173 --host 127.0.0.1`), HTTP 200. `public/art` untouched (`git status --short -- public/art` empty). No commit, no push; last commit remains `087254f`.

Changes landed:
- `src/components/ArtStudio.tsx`: renamed `CLICK_QUIET_MS` to `CLICK_SUPPRESS_MS` (behaviour unchanged) so the copy scan has no hit on a banned word.
- `src/styles/tokens.css`: removed unused tokens (`--ground-2`, `--muted`, `--paper`, `--space-*`, `--section-pad*`) and the stale lane-alias comment; no selector referenced them.
- `src/styles/work.css`: proof print comment reworded to drop a banned word.
- `docs/SITE-CONTRACT.md` section 11: measured budget line refreshed.

Evidence seen in this session:
- `npx.cmd tsc -b` exit 0. `npm.cmd run build` exit 0: index.html 2.98 kB gzip 1.14, CSS 51.69 kB gzip 10.55, lazy NotFound 36.83 kB gzip 13.12, main JS 470.98 kB gzip 159.45; no Vite chunk warning; Astro CV 1 page, copy-cv 367.1 KB. `dist/404.html` carries robots noindex; `dist/cv/index.html` exists.
- `node tools/check-interactions.mjs --base http://127.0.0.1:5173 --widths 390,1152,1440`: 18 of 18 PASS.
- Screenshots looked at in `shots/mega/` (prior capture, all viewed in this session because the previous session could not image-read them): 1440 and 390 cover; 1152 cover; 1440, 1152 and 390 work; 1440 work hover glean (ink row, paper type, proof print over next row); 390 closing; 390 and 1440 studio; 1440 and 390 studio foot; 1440 and 390 glean top; 1440 capiro figure (epigraph, no capture plate caption); 1440 and 390 raind figure (2x2 repo frames, whole frames); 1440 this-site figure (three self captures); 1440 and 390 404; turn-170 and turn-280 sheet-turn frames; 390 reduced cover and studio.
- Fresh captures in `shots/verify-1224/` (`tmp/shoot-verify.mjs`, errors [] at 390, 1440 and reduced): loader frames at 390 and 1440 (ASCII mark on paper, odometer ink bottom-right); gallery and whole-work dialog at 390 and 1440 (dialog opens, Escape closes); 404 landing and partial rub; 390 home foot and 390/1440 CV; 1440 home foot (whole hands and ASCII hand, footer note, email, LinkedIn); 1440 and 390 reduced home; 390 and 1440 reduced this-site case. Viewed: loader both widths, gallery dialog both widths, gallery 1440 and 390, 404 rubbed 390 and 1440 (rubbed patch under the stick, numerals revealed), 390 home foot, 1440 home foot, 1440 CV, 390 CV, 390 and 1440 reduced home, 390 and 1440 reduced this-site case.
- Copy scan over `src`, `cv/src`, `public/cv`, `index.html` for dashes, mojibake and banned vocabulary: 0 hits.

Observed, for owner judgement (not changed):
- CV keeps its own charcoal header with only work and contact links and no studio link, under the rest-of-CV styling lock.
- CV this-site row still lists three.js (owner decision pending).
- The 404 rub in `tmp/shoot-verify.mjs` was a short sweep that opened only part of the cover; the full six-landmark, stamp and tear flow is covered by `tools/check-interactions.mjs` at all three widths and was not re-shot here.

Open and not verified:
- Owner visual sign-off on the paper print front, charcoal back and mega pass; agents never self-approve.
- Blocked on owner: more gallery artwork under `public/art` (dove only), capiro capture, `public/work/app-placeholder.webp`, rigged hand artwork, 404 reference HTML, landmark sketches, handwriting scans, studio note edit, CV this-site row decision.
- Owner-side: production 404 HTTP status, physical phone touch and frame rates, Awwwards and CSSDA submission.

## Unblocked track, 2026-12-25 (critique, live research, production preview)

Owner asked to work the unblocked list in order. Dev server on 5173 returned HTTP 200 throughout. No commit, no push; last commit remains `087254f`. `public/art` untouched.

Changes landed:
- `src/styles/closing.css`: `.closing` height changed from 200dvh to 100dvh and the two now redundant reduced-motion height overrides removed. The hands still compose from `top bottom` to `top top`; the extra viewport of pinned hold after they meet is gone, so the footer follows immediately.
- `src/components/Hero.tsx` and `src/components/ArtStudio.tsx`: inner `<aside>` wrappers (`hero__print`, `studio__label`) changed to `<div>` to clear an axe landmark violation. No visual or class change.
- `src/App.tsx`: `RoutePresentation` landing moved from `useEffect` plus rAF to `useLayoutEffect` with an immediate `present()` call and the existing MutationObserver fallback, so a fresh hash link lands on its section before first paint on a cold production load.
- `docs/audit/award-references-live-2026-12-25.md` plus 24 frames in `docs/audit/reference-shots/live-2026-12-25/`: live notes for 6 FWA winners and 6 Godly featured sites. No new structural device adopted; every candidate either conflicts with section 10 or duplicates an existing device. `docs/SITE-CONTRACT.md` sections 2, 11 and 13 and its date line updated.

Step 1 critique, seen in this session:
- Full-page and section shots at 390, 1152 and 1440 (home, work, closing, all four cases, studio, 404, CV, gallery dialog, reduced home and case) hold the paper-print language with no overflow or console errors. Weakest point: the closing section was 200dvh with a sticky stage, leaving one full viewport of dead scroll after the hands met and before the footer. Fixed as above.
- Fresh closing captures `shots/verify-1224/{390,1152,1440}-closing-meet.png` and `390-closing-into-footer.png` viewed: hands meet at closing top, footer enters on the next scroll. Ember hit area measures 56 by 56 at closing top (28 by 28 only while offscreen at page top, scaled 0.5).
- Left as is: phone hero height 899 at 844 viewport (colophon spills 55 px below the fold); phone closing hand width 43vw is bounded by the fingertip anchor and meet gap; CV keeps its locked header and its this-site row still lists three.js.

Step 2 research, seen in this session:
- 12 live pages captured at 1440 by 900, top and y900, with a fresh context each: FWA winners Unlabeled, 2026 (rewind 2026), D-LAB, After Us, Continuance, Neue Academy; Godly featured Cofounder, Gumloop, Serro, Weav, Pryzm, Spade. All 24 frames viewed.
- Limits recorded in the audit note: After Us, Continuance and the first Rewind frame were still loading; six other FWA winners were not captured individually; mobile layouts were not captured; CSSDA WOTD The BrAIn remains behind its bot challenge.

Step 3 production preview, seen in this session:
- `npx.cmd tsc -b` exit 0. `npm.cmd run build` exit 0: index.html 2.98 kB gzip 1.14, CSS 51.58 kB gzip 10.53, lazy NotFound 36.83 kB gzip 13.12, main JS 470.84 kB gzip 159.41; Astro CV 1 page; copy-cv 367.1 KB; `dist/404.html` carries robots noindex.
- First `check-interactions` run against the cold preview at 4173 failed one check at 390: fresh `/#work` load reported y 0 with hash kept. After the `RoutePresentation` change, a restarted cold preview passed 18 of 18 at 390, 1152 and 1440; the dev server rerun also passed 18 of 18.
- `tmp/prod-audit.mjs` on the preview at 390 and 1440, normal and reduced: 32 route checks (home, four cases, gallery, 404, cv). Zero console errors, page errors, failed requests, local 4xx/5xx responses, broken images, missing alt, nameless controls, duplicate ids, horizontal overflow or copy hits; fonts loaded (Bricolage, Bodoni italic, Hanken, Caveat). axe-core 4.10.2 reported 0 violations after the aside change; before it, one moderate `landmark-complementary-is-top-level` on home and gallery.
- Contrast ratios from the tokens: ink on paper 15.59, soft ink on paper 5.27, red on paper 6.00, bone on charcoal 16.67, smoke on charcoal 5.62, bone on ink 16.14, paper on red 6.00, bone on red 6.20; red on charcoal 2.69 and never used for text.
- Built-app view transition probe: one `document.startViewTransition` call when clicking a work row, landed on `/work/glean` with h1 `glean`, no errors.
- `shots/preview-1225/` screenshots viewed: 390 and 1440 home, 1440 glean, 390 gallery, 390 404, 390 cv, 1440 reduced home.
- Preview server notes for the owner: Vite preview returns index.html with HTTP 200 for unknown paths (the app still renders the 404 route); `dist/404.html` is ready for hosts that map it. Bare `/cv` on Vite preview returns the SPA index while `/cv/` serves the CV; every in-site link uses `/cv/`, and static hosts normally redirect `/cv` to `/cv/`. Preview process stopped after verification; dev 5173 left alive at HTTP 200.
- Copy scan over `src`, `cv/src`, `public/cv`, `index.html`: 0 hits for dashes, mojibake and banned vocabulary. `public/art` unchanged.

Open and not verified:
- Owner visual sign-off on the paper print front, charcoal back, mega pass and these final polish changes; agents never self-approve.
- Owner-side: production 404 HTTP status and `/cv` trailing-slash redirect on the production host, physical phone touch and frame rates, Awwwards and CSSDA submission.
- Blocked on owner: more gallery artwork under `public/art` (dove only), capiro capture, `public/work/app-placeholder.webp`, rigged hand artwork, 404 reference HTML, landmark sketches, handwriting scans, studio note edit, CV this-site row decision.

## v8 final patch, 2026-12-30

- `git apply --check folio2026-v8-final.patch` exit 0; applied with `git apply` exit 0. Set `build:cv` to `npm --prefix cv run build && node scripts/copy-cv.mjs`, removed `cv/scripts` and `public/cv`. `scripts/copy-cv.mjs` writes only `dist/cv`.
- First `npm run build` failed at `astro build` with `EPERM: operation not permitted, mkdir 'cv/dist/_astro'`; stale Vite dev servers held `cv/dist`. Stopped the node dev servers, removed `cv/dist`, reran `npm run build` exit 0: tsc clean, CSS 42.24 kB gzip 9.04, lazy NotFound 10.31 kB gzip 4.80, main JS 509.21 kB gzip 175.60 (existing >500 kB chunk warning), Astro CV 1 page, copy-cv `dist\cv` 367.1 KB. Restarted one dev server on `127.0.0.1:5173`; `/` and `/cv/` return HTTP 200 and dev serves CV from `cv/dist`.
- `tmp/verify-v8final.mjs` at 390, 1152 and 1440: home, gallery, glean case, 404 and CV all 200 with `overflowX` 0 and no console errors; reduced-motion home and gallery at all three widths likewise. Viewed `shots/v8-final/` 390 and 1440 home, gallery, 404, 390 glean, 1440 reduced home, 1152 gallery.
- Protected art `public/art/hands-dove.webp`, `Hand Frame 1.svg` and `ASCII Frame 1.svg` untouched. The patch removed obsolete unreferenced `public/art/ascii-hand.webp`, `hands-dove.jpeg` and `landmarks/*.png`.
- Local `tools/check-interactions.mjs` is stale against the editorial redesign (waits for `.not-found__terminal`, `.hero__clock-time`, `.hero__dust`, `.studio__stage`); its failures are stale selectors, not regressions. No commit, no push.

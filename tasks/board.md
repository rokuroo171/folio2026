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

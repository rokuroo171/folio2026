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

## Immediate actions (recorded, not fixed)

- L1 Loader.tsx import '../HeroScene' -> './HeroScene'
- L1 HeroScene.tsx line 375 Float32Array<ArrayBufferLike> cast fix
- L1 HeroScene.tsx line 395 radius 0.26 vs DUST.pushRadius 0.17 literal
- L1 dust.ts drawDust2D export check (still.ts imports it)
- L3 create src/components/ArtStudio.tsx
- L3 add HAND_TIP to Cutscene import from './art'
- L3 verify public/art/ascii-hand.webp dimensions (150472 bytes); run l3-make-ascii-webp.mjs if needed
- L3 closing overlay z-index 90; verify studio.css vs spec
- L4 add six landmark PNGs to public/art/landmarks/<name>.png
- L4 atlas.ts/rubbing.ts import resolution; typo/alias matcher
- L5 remove React /cv and /cv/ routes from App.tsx
- L5 delete public/cvprobe/ and public/cvprobe.html
- L5 verify CV print stylesheet + noindex meta + no banned copy
- All: npm.cmd run build -> exit 0
- All: node tools/shoot.mjs --base http://127.0.0.1:5199 --out shots/gate2 --paths "/,/work/glean,/work/capiro,/work/raind,/work/rakka,/cv/,/nope" --wait 4500 --full 1 at 390 and 1440; LOOK at every PNG
- Owner sign-off: wait for "magic word" before further build work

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

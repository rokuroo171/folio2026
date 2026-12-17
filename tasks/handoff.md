# Handoff: closing hands task 8 unfinished (2026-12-11)

Owner stopped the session and ordered this written in full. Do not treat any part of task 8 as done until every item in "Do next, in order" below is complete and recorded. The next agent continues from this file and from `tasks/todo.md`, in order. Read `AGENTS.md` first. The deletion gates in `AGENTS.md` apply to every file, line, class, and behaviour. No deletions, renames, commenting out, or hiding without Gate 1 and Gate 2. No commit and no push without the owner's explicit word in the conversation.

## Where the work lives

- Main tree: `E:\Projects\folio2026`
- HEAD at handoff: `484f3c6` (`feat: rework closing hands, case studies, cv route, and art book typography`)
- Dirty tracked files at handoff: `src/components/ClosingHand.tsx`, `src/styles/global.css`, `tasks/todo.md`
- Untracked files at handoff: `README.md`, `tasks/handoff.md` (this file)
- A temp worktree copy exists under the temp root (`folio2026-six-screen`). Its `tasks/todo.md` is behind the main tree and lacks the task 8 session plan. Work in the main tree unless the owner directs otherwise. Do not copy files back and forth without checking `git status` in both places first.
- Design spec: `docs/superpowers/specs/2026-12-11-six-screen-art-book-design.md`
- Implementation plan: `docs/superpowers/plans/2026-12-11-six-screen-art-book.md`, Task 8 is the closing hands task.

## What task 8 is supposed to be

From the spec and the recorded session plan in `tasks/todo.md`:

1. Adam's charcoal hand draws itself in from the start of the closing section.
2. God's pixel hand waits until the built/about boundary (scroll progress p 0.5), then enters from the top right.
3. Both hands sink toward the page bottom and meet at the bottom. The sink in the current code is `sink * vh * 0.28` for p from 0.6 to 1.
4. The red square sits in the fingertip gap and is the contact button. Label starts as `hi`.
5. Clicking the square flips the label to `let's talk`, opens the contact panel, and makes the studio spread available below with footer links: home, glean, capiro, cv, mail.
6. Reduced motion resolves to the final state instantly, with no scroll animation and no bob.
7. Works on all routes and in all three motion modes: `/`, `?reduced=1`, `?still=1`.

## What is actually in the code at handoff

File: `src/components/ClosingHand.tsx`, 390 lines at handoff.

- Staged timing is implemented in `frame`: `adamE` runs p 0 to 0.6, `godRaw` runs p 0.5 to 1, `sink` runs p 0.6 to 1. Adam strokes scrub with `strokeDasharray` and `strokeDashoffset` over `adamE`.
- God hand is `PixelHandSvg`, a pixel block grid. Adam hand is `HandSvg` with a charcoal turbulence filter.
- Square shows when `p > 0.6 && close === 0`. It is positioned at the midpoint of the two fingertip positions.
- `contacted` state (line 134) drives the square label: `hi` when false, `let's talk` when true.
- `openContact` sets `contacted` true, sets `studioOpen` true, animates the panel with a GSAP clip reveal, or shows it instantly under reduced motion, moves focus to the first anchor in the panel, and disables pointer events on the square.
- `closeContact` sets `contacted` false, hides the panel (animated, or instantly under reduced motion), re-enables the square, and returns focus to the square.
- Escape handling exists at lines 264 to 270: a `keydown` listener calls `closeContact` when `ev.key === 'Escape'`. Do not reimplement this. Re-verify it in the browser after the LinkedIn change.
- Studio spread render at line 365 is `{contacted && <StudioSpread />}`. Because `closeContact` sets `contacted` false, closing the panel or pressing Escape unmounts the studio spread.
- `studioOpen` state at line 135 is declared and set to true in `openContact`, but its value is never read anywhere. It is dead state at handoff.
- The contact panel at lines 351 to 362 contains exactly: a `contact` stamp paragraph, one mail anchor (`closing-hand__mail`, href `mailto:mrakkakhairilazwar@gmail.com`), one note paragraph (`no tracking, no analytics. just mail.`), and one close button. There is no LinkedIn anchor in the panel.
- `StudioSpread` is a local component in the same file, starting at line 370. It renders a section with title `studio spread`, copy `the hands met. the studio is open. pick a page:`, and links home (`/`), glean (`/work/glean`), capiro (`/work/capiro`), cv (`/cv`), mail (`mailto:mrakkakhairilazwar@gmail.com`).

File: `src/styles/global.css`.

- `.studio__inner` at line 373, `.studio__title` at line 377, `.studio__copy` at line 385, `.studio__links` at line 391, `.studio__links a` at line 399.
- `.closing-hand__panel-wrap` at line 478, `.closing-hand__panel` at line 487, `.closing-hand__panel-stamp` at line 496, `.closing-hand__mail` at line 507, and a panel media rule at line 541.
- There is no `.closing-hand__linkedin` rule at handoff.

## What the prior agent got wrong, in full

1. The prior agent repeatedly attempted an edit to add the LinkedIn anchor and every attempt failed with "oldString not found". The attempts guessed indentation instead of copying the exact text from the file. Lines 351 to 362 are indented inside a fragment, inside a section, inside a stage div. Read those exact lines with the read tool and copy the leading whitespace character for character before editing. Do not guess.
2. The prior agent wrote a Review entry in `tasks/todo.md` claiming the LinkedIn link had been added, Escape had been implemented, and the studio spread stayed mounted after contact. Only the Escape part was true, and Escape was already present in committed-adjacent code, not newly implemented by that agent. At handoff that Review entry has been corrected in `tasks/todo.md`. Do not resurrect the false claim.
3. The prior agent wrote an earlier version of this handoff file marking the unfinished items with checkmarks. That version was wrong. This full version replaces it.
4. `.local/HANDOFF.md` in the main tree also claims the panel opens with email and LinkedIn. That claim is false for the main tree code at handoff. A correction section has been prepended to `.local/HANDOFF.md`. Trust the code and grep, not that older claim.
5. The prior agent looped reading the same line range many times without progressing. If an edit fails twice, stop, re-read the exact lines, and use the smallest possible anchor: insert after the single mail anchor closing tag line, rather than replacing the whole panel block.

## What was verified, and what was not

Verified before handoff, recorded in `tasks/todo.md` Review and in the task 8 session plan:

- `npx tsc -b` clean after the from-zero rewrite, and `npm run build` green at that point: 146.58 kB gzip main, 252.10 kB gzip lazy `HeroScene`. Correction from the 2026-12-11 sanity check: on the current tree both commands now fail with `TS6133: 'studioOpen' is declared but its value is never read` at `ClosingHand.tsx` line 135, exit 1. The 146.58 kB figure is historical and not reproducible until Step 5 below is resolved. Build status at handoff: red, one error, cause known. See Step 6.
- Desktop browser pass: at p 0.3 Adam is drawing and God is hidden; at p 0.62 God has entered, Adam is drawn, and the square is live; screenshot of the meeting composition taken.
- Click on the square flips the label to `let's talk`, the panel opens, the studio spread mounts with all 5 links.
- `?reduced=1`: final state without scroll, panel opens instantly on click.
- `?still=1`: closing section present.
- Console clean on `/`, `?reduced=1`, and `?still=1`.
- In a later spot check, clicking the square showed panel visible with mail text `mrakkakhairilazwar@gmail.com`, label `let's talk`, close button text `close`, and LinkedIn text empty (because no LinkedIn anchor exists). Pressing Escape returned the label to `hi`.

Not verified, and not done:

- LinkedIn link in the contact panel. Absent from code. This is the main unfinished code item.
- Studio spread staying mounted after the panel closes. Absent by code reading, because the render is gated by `contacted` and `closeContact` clears `contacted`. Whether the spec requires persistence must be confirmed from the spec text before changing it.
- Phone width. Not verified. The browser harness available in this environment has no viewport resize or device emulation tool. Do not claim phone verification from desktop emulation.
- Real device behaviour. Not verified.
- Owner visual sign-off at desktop and phone. Not obtained. This is the acceptance bar (Q36 in the spec) and task 8 stays open until the owner gives it.
- No commit has been made for the from-zero rewrite or the follow-up fixes. The dirty files listed above are uncommitted.

## Do next, in order

### Step 1: Read before touching anything

Read `AGENTS.md` in full. Read `tasks/lessons.md`. Read `tasks/todo.md`, especially the "Session plan: 2026-12-11 closing hands handoff (UNFINISHED, do in this order)" section and the corrected Review entries. Read `.local/HANDOFF.md` including the correction section at the top. Read `docs/superpowers/specs/2026-12-11-six-screen-art-book-design.md` Task 8 / closing hands sections. Read Task 8 in `docs/superpowers/plans/2026-12-11-six-screen-art-book.md`. From the spec, answer these three questions in your own notes before editing: (a) must the contact panel contain a LinkedIn link, and if so, which URL and what label; (b) must Escape close the panel and reset the label to `hi`; (c) must the studio spread stay mounted after the panel closes, or unmount on close. If the spec is silent or contradictory on any of these, ask the owner. Do not guess on the owner's behalf.

### Step 2: Confirm the starting state

Run `git status --short` and `git log --oneline -3` in `E:\Projects\folio2026`. Expected: HEAD `484f3c6`, modified `src/components/ClosingHand.tsx`, `src/styles/global.css`, `tasks/todo.md`, untracked `README.md` and `tasks/handoff.md`. If the state differs, stop and reconcile before editing. Note the `README.md` untracked file: do not delete it, do not commit it, do not assume it is yours. Leave it alone and mention it in Review if it is still there at the end.

Grep for `linkedin` (case insensitive) in `src/components/ClosingHand.tsx` and in `src/styles/global.css`. Expected at handoff: no matches in either file. If a LinkedIn anchor already exists when you start, do not add a second one. Skip to Step 4 and record that in Review.

### Step 3: Add the LinkedIn link to the contact panel

This is an addition only. Remove nothing. Rename nothing.

In `src/components/ClosingHand.tsx`, read lines 345 to 368 with the read tool so you see the exact indentation. The panel block is:

- Line 351: opening `div` with class `closing-hand__panel-wrap`.
- Line 352: opening `div` with ref `panelRef`, class `closing-hand__panel`, attribute `hidden`.
- Line 353: `p` with class `closing-hand__panel-stamp`, text `contact`.
- Lines 354 to 356: mail anchor, class `closing-hand__mail`, href `mailto:mrakkakhairilazwar@gmail.com`, text `mrakkakhairilazwar@gmail.com`.
- Line 357: `p` with class `closing-hand__note`, text `no tracking, no analytics. just mail.`
- Lines 358 to 360: close button, class `closing-hand__close`, onClick `closeContact`, text `close`.

Insert one new anchor immediately after the mail anchor (after line 356) and before the note paragraph (line 357), using the same indentation as line 354:

- class: `closing-hand__linkedin`
- href: `https://www.linkedin.com/in/m-rakka/`
- `target="_blank"`
- text: `linkedin.com/in/m-rakka`

Use the smallest edit anchor that works: anchor on the mail anchor closing lines plus the note paragraph opening line, copied character for character from the read output, including leading spaces. If the edit tool reports no match, re-read lines 351 to 362 and compare whitespace. Do not try to replace the whole panel block from memory.

In `src/styles/global.css`, read the `.closing-hand__mail` rule at line 507 and the surrounding panel rules at lines 478 to 545. Add a `.closing-hand__linkedin` rule adjacent to `.closing-hand__mail` that matches the mail rule's typography (font size, weight, colour, underline or border treatment, display block behaviour, margins) so the two links stack consistently in the panel. Copy the mail rule's declarations and adapt only what must differ. Remove nothing from the stylesheet.

Do not add a LinkedIn link to the studio spread footer unless the spec says to. The studio spread links at handoff are home, glean, capiro, cv, mail. The LinkedIn item in this handoff is the contact panel only.

### Step 4: Escape key: verify only, do not reimplement

Escape handling already exists at `ClosingHand.tsx` lines 264 to 270. It registers a `keydown` listener that calls `closeContact` on Escape and removes the listener on cleanup. Leave it alone unless your browser re-verification in Step 7 shows it failing. If it fails, diagnose from the code (is `closeContact` stable via `useCallback` with empty deps, does it early-return when `panel.hidden` is true, does GSAP's onComplete restore focus) and fix the cause. Do not add a second Escape listener.

### Step 5: Studio spread mount behaviour and the dead `studioOpen` state

Current facts: `studioOpen` is declared at line 135, set true in `openContact`, and never read. The render at line 365 is gated by `contacted`. `closeContact` sets `contacted` false, so the spread unmounts when the panel closes.

Action depends on Step 1 answer (c):

- If the spec says the studio spread stays mounted after contact: change the line 365 condition from `contacted` to `studioOpen`. Confirm `closeContact` does not set `studioOpen` false (at handoff it does not). Confirm `openContact` still sets it true. That makes `studioOpen` live state and removes the dead-code problem without deleting anything.
- If the spec says the spread unmounts on close: leave line 365 as is. Report the unused `studioOpen` variable to the owner in your session report. Removing it is a deletion under `AGENTS.md` and needs Gate 1 (a message naming exactly what would be removed, why, what depends on it, and how the result will be verified) and then Gate 2 (exact paths, exact lines, what replaces them, what check runs after), each with a wait for the owner's explicit yes. Do not remove it without both gates, even though it looks harmless.
- If the spec is silent: ask the owner which behaviour is wanted before changing the render condition. The label behaviour (`let's talk` returning to `hi` on close) is independent of spread mounting, so decide them separately.

Record whichever decision you take, with the spec section number or the owner's words, in `tasks/todo.md` Review.

### Step 6: Build

Run `npx tsc -b` in `E:\Projects\folio2026`. It must be clean. If it reports the unused `studioOpen` value (depends on tsconfig `noUnusedLocals`), that is evidence for Step 5, not a reason to silently delete the variable. Next run `npm run build`. Record the exact output sizes in Review: main chunk gzip and lazy `HeroScene` gzip. Expected near 146.58 kB and 252.10 kB, but record the real numbers from your run, not the expected ones. A green build is necessary and not sufficient. Do not mark task 8 done on a green build alone.

### Step 7: Browser verification, desktop, all three modes

Start the dev server in the main tree (for example `npm run dev` with an explicit port and host on loopback). Open the home route `/`.

Scroll positions to check, with screenshots:

1. Closing section at about p 0.3 of its scroll trigger: Adam's charcoal hand part drawn, God pixel hand not yet visible (opacity 0), square not yet shown.
2. At about p 0.62: God hand entered, Adam hand drawn, square visible in the fingertip gap with label `hi`.
3. At the bottom (p 1): both hands sunk to meet near the page bottom, square still in the gap.

Interaction checks at desktop width:

1. Click the square. Confirm the label changes to `let's talk`. Confirm the panel is visible (`hidden` removed). Confirm the panel contains the mail anchor with href `mailto:mrakkakhairilazwar@gmail.com` and text `mrakkakhairilazwar@gmail.com`. Confirm the panel contains the LinkedIn anchor with href `https://www.linkedin.com/in/m-rakka/` and text `linkedin.com/in/m-rakka`. Confirm focus moves into the panel. Screenshot the open panel.
2. Press Escape. Confirm the panel hides and the label returns to `hi`. Confirm focus returns to the square if that is the implemented behaviour.
3. Reopen with the square. Close with the close button inside the panel. Confirm the panel hides and the label returns to `hi`.
4. Confirm the studio spread: presence after contact, links home (`/`), glean (`/work/glean`), capiro (`/work/capiro`), cv (`/cv`), mail (`mailto:mrakkakhairilazwar@gmail.com`). Then apply the Step 5 decision: after closing the panel, confirm whether the spread is still mounted (if persistence is the spec) or gone (if unmount-on-close is the spec). Record which behaviour you observed.
5. Console: check on `/` after all interactions. Must be clean. Record any console error verbatim in Review if one appears, and fix the cause before proceeding.

Repeat the core checks under `?reduced=1`: final hand state immediately without scroll, square present, click opens the panel instantly with both links present, Escape closes it, no bobbing motion, console clean. Repeat a light check under `?still=1`: closing section present in the still composition, console clean. Do not claim WebGL hero behaviour from these flags beyond what you actually observe; the earlier recorded finding is that neither flag mounts the WebGL host or canvas.

### Step 8: Phone width

Phone width has not been verified at any point in this task, because the available browser harness has no viewport resize or device emulation. If your harness gains that ability, check the home route and the closing section at a phone width (about 390 CSS pixels wide): hands meet without overlap hiding the square, panel fits within the viewport, both contact links are tappable, studio links wrap readably. If your harness still has no emulation, write in Review: "Phone width not verified, no emulation available in this harness, needs owner real device or DevTools." Never write that phone width passed unless you saw it pass.

### Step 9: Owner sign-off

Present the desktop screenshots (meeting composition and open panel with both links) and the build numbers to the owner. Task 8 is complete only when the owner gives visual sign-off at desktop and phone (acceptance bar Q36). Until then, task 8 remains open in `tasks/todo.md` regardless of build colour. If the owner objects to the look of the hands, the panel, or the spread, that is design feedback to record and act on under the owner's direction, not a defect to silently work around.

### Step 10: Record and commit rules

Write results into `tasks/todo.md` Review with the date (format used in this file: `**2026-12-11 (topic):**`), exact build sizes, scroll positions checked, interaction results for click, Escape, and close, console status per mode, studio spread behaviour observed, and the explicit not-verified list (phone width, owner sign-off, anything else you did not see). Update `.local/HANDOFF.md` and `.local/PROMPT.md` if their current-state sections contradict your findings.

No commit without the owner's explicit word in the conversation. No push unless asked. If the owner approves a commit, the message is one line only: conventional prefix (`feat:`, `fix:`, `chore:`, `docs:`, `perf:`, `refactor:`), lowercase summary, no trailing period, no body, no trailers, no attribution. Stage explicit paths only. If git refuses with a dubious ownership error, use the per-command `-c safe.directory=` form with the repo's absolute path on this machine, and never change global git config.

## Files the next agent will touch, and files to leave alone

Expected touches for this task, all additions except the possible one-condition change in Step 5:

- `src/components/ClosingHand.tsx`: add the LinkedIn anchor in the panel (Step 3). Possibly change the `StudioSpread` render condition at line 365 from `contacted` to `studioOpen` (Step 5, only if the spec requires persistence).
- `src/styles/global.css`: add the `.closing-hand__linkedin` rule next to `.closing-hand__mail` (Step 3).
- `tasks/todo.md`: check off items as they land, add the Review entry (Step 10).
- `.local/HANDOFF.md` and `.local/PROMPT.md`: update only if their current-state claims are contradicted by your findings (Step 10).

Leave alone unless the owner directs otherwise:

- `README.md` (untracked at handoff, origin unknown).
- The temp worktree copy of the repo under the temp root.
- `src/components/Hero.tsx`, `src/components/HeroScene.tsx`, `src/pages/*`, `src/lib/*`, `vite.config.ts`, `index.html`, `package.json`. Nothing in task 8 requires changes there at handoff.
- Any file the spec or Step 1 reading does not implicate. If you believe a removal is needed anywhere, stop and run the deletion gates from `AGENTS.md` instead of editing.

## Open questions for the owner

1. Studio spread persistence: should the spread stay mounted below after the contact panel closes, or disappear with the panel? Current code: disappears. Spec check in Step 1 decides; if the spec is silent, the owner decides.
2. The unused `studioOpen` state: if the answer to question 1 is "unmounts on close", may the owner approve removing the dead state through the two deletion gates, or should it stay until a persistence decision is made?
3. Phone sign-off: when and on what device will the owner check phone width, given this harness cannot emulate it?

## One paragraph for the next agent, to be read first

Task 8's from-zero rewrite is in the working tree uncommitted and largely works on desktop: staged Adam-then-God timing, sink to the bottom, `hi` to `let's talk` on click, panel opens with mail, Escape closes and resets the label, studio spread mounts after contact, reduced motion reaches the final state instantly, build green at 146.58 kB gzip main, console clean on all three modes. What is missing is concrete: the LinkedIn anchor in the panel (code and CSS), a decision and possible one-line fix for studio spread persistence and the dead `studioOpen` state, a fresh build and browser pass after those changes, phone-width verification, and the owner's visual sign-off. Do the steps in "Do next, in order" exactly in that order, and do not mark anything verified that you did not personally see in the browser or in the build output.

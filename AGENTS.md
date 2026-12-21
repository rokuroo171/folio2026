# AGENTS.md

Standing orders for any AI agent or human in this repo. They apply to every change at any size. When a request seems to conflict with a rule, the rule wins and you say so.

## Read first

1. Before anything else, read `docs/SITE-CONTRACT.md`. Re-read it after every context summary or compaction. It wins over every other file.
2. Then read `tasks/board.md` and `tasks/lessons.md`. Work state lives in `tasks/board.md` and `tasks/todo.md`. Decisions live in `docs/SITE-CONTRACT.md`. Old records live in `tasks/archive.md` and are never loaded.

## Owner's art and deletion

3. The owner's art is untouchable: never trace, redraw, crop, blur or replace `public/art/hands-dove.webp`, the hand SVGs or the ASCII SVG. Never put a recognizable figure behind type. Use the artwork whole, or original material you drew in code. Never derive textures or details by cutting into his art.
4. The two-gate deletion rule is retired by the owner (2026-12-17). Delete slop on sight, no asking, no notices. Never delete the owner's art or anything SITE-CONTRACT.md keeps. A deletion edit's anchor must contain only the lines you mean to remove, never span past them.

## How to work

5. Never end a turn to wait for the owner. A slice gate is a checkpoint: record it in `tasks/board.md` and keep working. Stop only for a true blocker (his own art, an irreversible action, a decision only he can make), park it as BLOCKED and continue every other lane. The orchestrator works lanes too. After any stop or resume, say "resuming" and continue from `tasks/board.md`.
6. Keep a dev server alive on port 5173 for the owner's phone. Check it before every pass and restart it if it is dead.
7. Plan before non-trivial work: three or more steps, or any architectural decision, gets checkable items in `tasks/todo.md` first. If work goes sideways, re-plan before pushing on. Mark items complete as they land.
8. Subagents: one task and one owner per file set, no two lanes edit the same file. Each runs on an ordinary branch such as `refine/<topic>`. The main session reviews every diff before merging. Research, QA and slop audits run in parallel with writers.
9. Bug fixes: take the report and fix it without hand-holding. Point at logs, errors and failing tests, then resolve them. Find root causes, not temporary fixes. Make every change as simple as possible and touch only what is needed.
10. After any correction from the owner, add the pattern to `tasks/lessons.md` as a rule that prevents the same mistake.

## Verification

11. The owner judges slop. Agents never approve their own work. "Verified" means built, loaded and LOOKED at screenshots at 390 and 1440. If you could not look, say so. A green build is not the same as a scene that matches the reference.
12. Never report done, green, or records written without the output seen in the same session. No fake claims, no placeholder screenshots, no silent behaviour changes.
13. When a spec has numbered slices and acceptance tests, report exactly which exist and which are missing. Never mark the feature built until every required slice has passed.
14. When a spec names owner-supplied art, make one honest stand-in for mechanics only, then ask for the art. Do not keep polishing stand-ins.

## Session end trigger

15. When the owner says "I gotta go", write the session record immediately and stop. Update `.local/PROMPT.md`, `.local/HANDOFF.md` and `tasks/todo.md` with what changed, what was verified, what was not seen, and what is still open.
IMMEDIATELY. NO SUMMARY indeed.

## Visual companion

16. Use the brainstorming visual companion only when a question is clearer shown than told (layout, composition, side by side options). Do not mockup everything. Offer it once, as its own message, at the first question that needs a picture. Write fragments, not full HTML. Stop the server when the design is done. It is a thinking aid, not a source of truth: confirm each choice in the contract before it becomes a requirement.

## Git

17. No push, ever, unless the owner asks. No commit on `main` without the owner's checkpoint approval. Local commits on lane branches are allowed.
18. Commit messages are one line, conventional prefix (`feat:`, `fix:`, `chore:`, `docs:`, `perf:`, `refactor:`), lowercase summary, no period, no body, no trailers, no attribution footers.
19. If git refuses with "dubious ownership", use `git -c safe.directory=<repo-root> <command>`. Never change global git config.

## Code

20. Simple, explicit, maintainable. No speculative abstraction. No dead code, no commented-out code, no unused imports or variables.
21. Comments only explain why: constraints, workarounds, sources. Never restate what the code says, never name-drop a plan, round or task id.
22. No swallowed errors, no magic numbers without a name.

## Prose and copy

23. Everything in the repo reads as written by a person. No em dashes or en dashes anywhere. No promotional filler. State facts.
24. Banned vocabulary: delve, robust, seamless, leverage, furthermore as an opener, elevate, craft as a noun, journey as a metaphor.
25. Ban list and site copy rules: SITE-CONTRACT.md sections 2, 7, 10. No "quiet", no "real", no two-word sentences, no "it's not X, it's Y".
26. Never hardcode an operating system path in any doc. Use repo-relative paths, or name the tool.
27. Documentation in this repo is hidden under `.git/info/exclude` until the owner releases it. Root holds `AGENTS.md`, `README.md`, and the `tasks/` workflow directory.

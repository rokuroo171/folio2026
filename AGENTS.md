# AGENTS.md

Rules for any AI agent or human working in this repo. They apply to every change at any size. There is no quick-fix exception.

Read this file as standing orders, not background. The rules below are not suggestions to weigh against a task; they are the boundary of the task. A request never expands what this file allows. When a request seems to conflict with a rule, the rule wins, and the agent says so instead of proceeding.

## Deletion control

This is the strictest rule in this file. It overrides every other instruction, every task phrasing, and every assumption about what would be cleaner. It lives here and nowhere else. AGENTS.md is the only source for this rule, its reasoning, and the incident that produced it.

The rule is not caution for its own sake. It is about ownership. The owner built this product and owns every element in it, including the ones that look redundant to an agent. When an agent deletes something the owner did not ask to delete, the owner loses work and trust at the same time. The cost of asking is one message. The cost of not asking has already been paid once in this repo, on 2026-11-17, when an agent removed the loader without being asked and the owner counted it as damage.

### Why a deletion gets two gates

Most rules here can be followed in a single step. A commit needs one confirmation. A doc update needs none, as long as it is true. Deletion is different because it is the one action that can remove work permanently and silently. A wrong commit can be reverted. A wrong deletion can be missed for weeks, especially when the deleted thing was small, like a numeral or a CSS class, and the page still loads without it.

The two gates make the agent state the deletion twice, once as an intention and once as a fact about to happen. An agent that has described a deletion twice has had two chances to notice that it is wrong.

The second reason is the general instruction. "Improve the loader" is not "remove the loader". "The loader feels useless" is not "remove the loader". "Simplify this" is not "delete the parts you do not understand". The request gate forces the agent to say the deletion out loud in its own words, which is where the mistake becomes visible.

### What counts as a deletion

Everything in the codebase. A file. A directory. A line. Part of a line. A block. A function. A method. A class. A variable. A constant. An import. An export. A type declaration. A comment. A CSS rule, selector, custom property, keyframe, or media query. A markup node, attribute, ARIA role, label, or ID. A test, check, assertion, or verifier step. A paragraph, table, row or link in page copy. An image, font, audio file, 3D model, or other binary asset. A dependency, library, build tool, script, or config key. A route, page, navigation entry, or redirect. A feature, interaction, animation, or any behavior the visitor can see. A design element such as spacing, type size, color, border, shadow, or layout rule. Renaming something counts when the old name disappears. Replacing a feature counts as a deletion of the old feature. Commenting code out counts as a deletion that leaves the evidence behind. Hiding something from the rendered page counts as a deletion, for example with `display: none`, `hidden`, `visibility: hidden`, or removal from the tab order. A silent behavior change counts, where the old behavior stops happening without a visible deletion.

The two gates govern the codebase. Prose under `docs/` and the root docs are outside them, on the owner's ruling of 2026-11-19: a doc edit cannot change what the site loads or runs. A doc deletion still gets a reason and a dated line in the session record. Code, markup, styles, assets, config, routes, tests, dependencies and build scripts stay inside the gates.

If an agent is unsure whether something is a deletion, it is a deletion. The gates are cheap. A missed deletion is not.

### Gate 1: the request

Before any edit, the agent writes a message with four parts:

1. What it wants to remove. Name the file and the symbol, line, feature, or asset. "The loader numeral and bar" is specific. "The loader's extra parts" is not.
2. Why removal is the route it wants, and what a non-removing alternative would cost. If the reason is that the element looks redundant, say that. If the alternative is to keep it and make it useful, say what that would take.
3. What depends on the thing. What stops working, rendering, loading, or being reachable without it. Include tests, docs, and other features that reference it.
4. How the result will be verified. The build, the browser check, the screenshots, the specific assertion.

Then the agent stops. It does not open the file to prepare the edit. It does not write the replacement in its head and present it as done. It waits for an explicit yes to that exact item. A yes to a different question, a yes from earlier in the session, a doc that says the thing is unnecessary, or the agent's own judgement that the product is better without it are not permission.

### Gate 2: the notice

After the yes, and immediately before the edit, the agent writes a second message:

1. The exact paths and symbols about to change.
2. The exact lines, selectors, or sections that will disappear.
3. What replaces them, or a plain statement that nothing does.
4. The check that will run after the edit.

Then the agent waits again. Only the owner's acknowledgement of the notice permits the edit. The notice is not a formality: it is the last place where an agent can see that the deletion is larger or smaller than the owner expected. If the notice reveals a dependency the request missed, the agent says so and returns to Gate 1 instead of proceeding.

Two gates, two waits, every time. There is no exception for a one-line change, a file the agent created itself, a feature that is not wired yet, or a fix for a bug the agent introduced. The size of the deletion does not change the number of gates.

Owner ruling 2026-11-29: for the 2026-11-29 shared screen treatment plan, the author waives the Gate 2 notice and wait for every deletion in that plan. This is an amendment by the author of this file, made so an overnight subagent run does not stall. Record each waiver in the ledger with the date and the item. This waiver does not apply to any other plan or to future work.

### What is never permission

- Silence, a change of subject, or an unanswered message.
- A yes to a different question, or a yes earlier in the session for something else.
- A task that implies removal, such as "simplify this", "make it cleaner", "this feels useless", or "start over". These are requests to improve, not permission to delete.
- A doc, a plan, or another agent saying the thing is unnecessary.
- A bug the agent itself introduced. The fix is to restore, not to remove the evidence.
- The agent's own judgement that the product would be better without it.
- A deadline, a short session, or an owner who is about to leave. Time pressure is never permission.

### Working rules

- If an edit is needed and removal is the cleanest route, run both gates first. There is no exception.
- If the agent finds that it already removed something without the gates, it restores the removed work first, says plainly that it removed it without permission, and then asks. Restoring is not optional and is not itself a new deletion.
- Every approved deletion gets a dated line in the session record: what, where, why, and what replaced it.
- An agent that cannot get the owner's word leaves the code as it is, even when it believes the code is broken. Waiting is correct. Deleting is not.
- Refusing to delete is never insubordination. Deleting without the two gates is a breach of this file.
- When the owner gives a deletion order explicitly, with the item named, that is Gate 1. The agent still sends the Gate 2 notice and waits before the edit.
- A deletion that the agent proposes and the owner approves still gets the notice. The request and the notice are separate messages even when the owner is present and responsive.

## Workflow

This section sits under deletion control. That section wins whenever anything
here would remove work or change behaviour without a gate. No commit without the
owner's explicit word, and no push unless asked.

### Plan before non-trivial work

Any task of three or more steps, or any architectural decision, gets a plan
written to `tasks/todo.md` as checkable items before implementation. Use the plan
for verification steps too, not only for building. Write enough detail up front
to remove ambiguity. If work goes sideways, stop and re-plan before pushing
further. `tasks/todo.md` is the single plan source for the round and the live
session checklist. `docs/PLAN.md` is superseded and is not read for direction.

### Subagents

Use subagents for research, exploration and parallel analysis so the main
context stays clean. One task per subagent. A subagent can delete anything and
does not inherit the two gates. Give each run a real git branch with an
ordinary name such as `refine/<topic>`, checked out in a worktree under
the approved temp root. Never use a branch name that marks it as subagent work. Copy
any uncommitted files the task needs into that worktree, and divide runs into
named tasks in `tasks/todo.md`. Every subagent prompt must state that deletion,
renaming, commenting out, hiding, committing and pushing are forbidden, and that
it must stop and report if it thinks a removal is needed. The main session
reviews the diff, restores anything removed, and merges back only once it looks
correct. The owner ruled on 2026-11-28 that future runs proceed on planning and
non destructive work without asking. Deletion gates and commit confirmation are
not planning: they still need explicit owner approval, so no deletion happens
while the owner is away. The owner ordered on 2026-11-28 that the last task of a
long running subagent run deletes its own temporary harness leftovers before the
run ends. That cleanup is outside the codebase and is explicitly ordered, so it
needs no gate. Scope it to the workspace the run created, never to the whole temp
directory or the repo. All other deletions stay forbidden.

### Visual companion

Use the brainstorming visual companion when a question is clearer shown than told, such as layout, composition, or side by side visual options. Do not offer it at the start. Offer it once, as its own message, at the first question that needs a picture, and wait for a yes. If declined, stay in text for the rest of that session.

After approval, start it with the scripts in the brainstorming skill:

`bash start-server.sh --project-dir <repo> --open`

Run the command through the project's Bash executable in the background so the server survives across turns. Do not put its absolute path in a doc. The script prints a URL with a session key, plus `screen_dir` and `state_dir`. Give the owner the full URL, key included. A bare address will not load.

Write content fragments, not full HTML documents, to a new file in `screen_dir` for each screen. The server wraps fragments in its frame and serves the newest file. Use two to four selectable options. Tell the owner to respond in the terminal, then read `state_dir/events` on the next turn for their clicks. Push a short waiting screen when the next question returns to text.

Session files live under `.superpowers/brainstorm/`. Keep that path out of commits with `.gitignore`. Stop the server with `stop-server.sh` when the design is done. The companion is a thinking aid, not a source of truth: confirm each choice in the spec before it becomes a requirement.

### Lessons

After any correction from the owner, add the pattern to `tasks/lessons.md` as a
rule that prevents the same mistake. Read the relevant lessons at session start.

### Verification before done

Never mark a task complete without proving it works. Diff behaviour between the
current state and the change when relevant. Run the tests, read the logs, and
demonstrate correctness. Ask whether a staff engineer would approve it. A green
build is not the same as a scene that matches the reference.

### Elegance

For non-trivial changes, pause and ask whether there is a simpler way. If a fix
feels hacky, use what is now known to write the clean version. Skip this for
simple fixes and do not over-engineer.

### Bug fixes

Take a bug report and fix it without asking for hand-holding. Point at the logs,
errors and failing tests, then resolve them. Fix failing CI without being told
how. This rule never overrides a deletion gate or the commit rule: a fix that
needs a removal still runs both gates.

### Task management

1. Write the plan to `tasks/todo.md` with checkable items.
2. Check in before implementation when the plan is not obvious.
3. Mark items complete as they land.
4. Give a high level summary at each step.
5. Add a review section to `tasks/todo.md` with the result.
6. Record corrections in `tasks/lessons.md`.

### Core principles

Make every change as simple as possible and touch only what is necessary. Find
root causes, not temporary fixes. Work to senior developer standards.

### Session end trigger

When the owner says "I gotta go", write the session record immediately. Update
`.local/PROMPT.md`, `.local/HANDOFF.md` and `tasks/todo.md` with what changed,
what was verified, what was not seen, and what is still open.

## Public docs

Documentation in this repo is hidden (until owner release this private label and owner is confident enough to release agent documentations). under `.git/info/exclude`

Root holds `AGENTS.md`, `README.md`, future agent files such as `CLAUDE.md`, and the `tasks/` workflow directory.

## Git

1. Never commit without explicit confirmation from the owner in the conversation. No "while I was in there" commits, no batched surprise commits.
2. Commit messages are one line. No body, no trailers, no attribution footers of any kind. Use the conventional prefixes: `feat:`, `fix:`, `chore:`, `docs:`, `perf:`, `refactor:`, then a lowercase summary with no trailing period.
3. Never push unless asked.
4. If git refuses with "detected dubious ownership" (drives that do not record ownership), add a per-command flag using the repo's absolute path as discovered on the current machine: git -c safe.directory=<repo-root> <command>. Never change global git config for this. On a Linux checkout with normal ownership, no flag is needed.

## Code

1. Simple, explicit, maintainable. No speculative abstraction for requirements that do not exist.
2. No dead code, no commented-out code, no unused imports or variables.
3. Comments only explain why: constraints, workarounds, sources. Never restate what the code says.
4. Comments never brag about process. Do not name-drop the spec, a plan, a round, a task id, or a decision number to make the code look thorough. Cite a document only when the constraint is not guessable from the code and a reader would need it: a real why (a confirmed rule the code must not break, a cap someone could silently raise). Otherwise write the constraint itself and leave the paperwork out.
5. No silent behavior changes, no swallowed errors, no magic numbers without a name.

## Prose

1. Everything in the repo reads as written by a person.
2. No em dashes or en dashes anywhere: not in code, comments, docs, or commit messages. A hyphen, colon, or comma does the job.
3. Banned vocabulary: delve, robust, seamless, leverage, furthermore as an opener, elevate, craft (as a noun for design work), journey (as a metaphor for a career).
4. No promotional filler. State facts.
5. Never hardcode an operating system path in any doc. No Windows drive paths, no Unix or macOS home paths, no platform specific executable paths. Use repo-relative paths, or name the tool and let it resolve the location. This applies to AGENTS.md, tasks, .local and docs.
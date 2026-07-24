# Git Commit Workflow

## Purpose

Generate and create one atomic Git commit for the current delivery change. Follow Conventional Commits 1.0.0, preserve unrelated work, and treat Git history as the commit source of truth.

`commit` is a project-level operation, not a task phase or requirement gate. Allow it at any time after project initialization. Recommend it at two checkpoints:

1. after an approved task `review`, so one completed feature or bug fix has its own commit;
2. after requirement `acceptance` completes, so remaining integration and requirement-completion changes are committed.

Do not create `commit.md`, `commit.json`, a commit array in `status.json`, or another Git-history projection. Do not block task or requirement completion merely because the user has not committed yet.

`specdev goal` is the sole bundled orchestration exception to the ordinary recommendation-only checkpoints. Its explicit invocation supplies bounded authority for one atomic commit after each task reaches an approving review and one residual requirement commit after passing acceptance. It still uses this complete workflow and never authorizes push.

## Intent and Target

Treat these as commit intent:

- `specdev commit`;
- 提交当前任务、提交这个修复、生成 commit message 并提交；
- 只生成 commit message，不提交；
- 提交当前需求剩余改动。
- a currently executing `specdev goal`, limited to its reviewed current task or residual accepted requirement change.

Resolve an explicit task or requirement when provided. Otherwise use active context only when it clearly matches the changed files. A project-level commit needs no artificial task target.

Never auto-commit only because an ordinary `review` or `acceptance` passed. Recommend the checkpoint and wait for explicit commit intent. A current explicit goal request already supplies the limited intent described above. Either form of intent authorizes one in-scope commit at a time, not push, amend, rebase, reset, cleanup, or unrelated staging.

## Discovery

Before generating a message:

1. Confirm the project is inside a Git worktree and resolve its root.
2. Read applicable repository instructions and commit tooling such as `AGENTS.md`, contribution docs, commitlint configuration, hooks, and package scripts.
3. Inspect the current branch, `git status --short`, staged diff, unstaged diff, untracked files, and recent commit subjects.
4. Read the active task/requirement artifacts only when they help establish intent and file scope.
5. Identify secrets, generated output, temporary files, dependency artifacts, or unrelated user changes that must not enter the commit.
6. During goal execution, verify that the resolved task matches the parent requirement goal's current candidate/task cursor before changing the index.

Use the staged diff as the message source after the final staging boundary is established. Do not infer the commit solely from chat history, filenames, `implementation-log.md`, or the unstaged worktree.

## Commit Boundary

Create one commit only when its changes form one reviewable intent.

- Prefer one completed feature, one bug fix, one behavior-preserving refactor, or one documentation/test/maintenance change.
- When the diff contains independently meaningful types or unrelated scopes, split it into separate commits when safe or ask the user which group to commit first.
- Preserve existing staged changes as a user-controlled boundary. Do not mix in unstaged files unless they clearly belong and the user authorized that scope.
- When nothing is staged, stage only explicit in-scope paths. Never use `git add .` or `git add -A` as a shortcut.
- Do not force-add ignored `.specdev` artifacts. Follow the repository's version-control policy.
- Do not stage or modify unrelated user changes.

If the boundary is unambiguous and the user explicitly requested `commit`, stage the exact paths and continue without another confirmation. Ask before staging when files are mixed, partially related, user-authored outside the target, or unsafe to separate.

During goal execution, a mixed, ambiguous, unsafe, or changed boundary stops the complete goal instead of silently omitting files or advancing another candidate. Preserve the worktree/index and record the recovery action in the parent requirement.

If there are no committable changes, report a no-op. Do not create an empty commit unless the user explicitly asks for one.

## Conventional Commit Message

Use this structure:

```text
<type>[optional scope][optional !]: <description>

[optional body]

[optional footer(s)]
```

### Type

Choose the type from behavior and intent, not from file extension:

- `feat`: add a user- or developer-visible capability;
- `fix`: correct faulty behavior;
- `refactor`: change implementation without intended behavior change;
- `perf`: improve performance;
- `test`: change tests only;
- `docs`: change documentation only;
- `build`: change build system or dependencies;
- `ci`: change continuous integration;
- `style`: change formatting without behavior change; UI/CSS work is not automatically `style`;
- `chore`: perform maintenance that fits no more specific type;
- `revert`: revert earlier commits and reference their SHAs.

Use `feat` and `fix` with their Conventional Commits meanings. Other types are allowed but do not imply a semantic version bump unless the project defines one.

### Scope

Use an optional noun describing a stable codebase section, such as `auth`, `checkout`, or `specdev`. Follow recent repository convention. Omit scope when it would be guessed, unstable, or merely repeat a filename.

### Description

- Summarize the staged change, not the work session.
- Use the repository's established language and casing; default to concise English when no convention exists.
- Keep it specific and omit a trailing period.
- Follow repository length limits. When none exist, prefer a compact subject that remains readable in Git history.

### Body and Footers

Add a body only when the reason, behavior, migration, or non-obvious trade-off is important. Start it after one blank line.

Mark a breaking change with `!` before the colon, a `BREAKING CHANGE: <description>` footer, or both. Never hide a breaking change in the body.

When a SpecDev target is resolved, add Git-trailer-compatible traceability footers:

```text
SpecDev-Task: TASK-001
SpecDev-Requirement: REQ-001
```

Include only identifiers that actually own or contain the staged change. Preserve issue, reviewer, co-author, or other repository-required trailers.

If the user supplies an exact message, validate it against the staged diff and project rules. Do not silently replace an explicit message; explain a required correction before committing.

## Execution

1. Establish the atomic file boundary.
2. Stage exact in-scope paths when needed.
3. Re-read the staged diff and verify it contains no unrelated change or secret.
4. Generate the final Conventional Commit message from that staged diff.
5. If the request is message-only, print the message and stop without changing the index or history.
6. Otherwise run one non-interactive `git commit` with the complete header, body, and footers.
7. Respect hooks. Never bypass them with `--no-verify` unless the user explicitly authorizes it after seeing the failure.
8. Report the resulting short SHA, subject, committed files, and any remaining staged/unstaged changes.

Do not push. Do not amend an existing commit unless the user explicitly requests amend and understands which commit will change.

During goal execution, resolve the commit result from Git history and the final diff. Do not copy the SHA or a commit-complete flag into requirement `status.json.goal`.

## Checkpoint Behavior

### After Task Review

When task review concludes `approved` or valid `approved_with_followups`:

- mark the task completed using the normal review rules;
- recommend `specdev commit` as the next Git action during an ordinary task workflow;
- during goal execution, create the atomic task commit immediately under the goal's bounded authority;
- include the task's code, tests, relevant SpecDev artifacts, and review result only when they form one atomic change;
- after an ordinary commit, recommend the next requirement task, requirement acceptance, or optional standalone-task reflection;
- after a goal commit or verified no-op, advance to the next ordered candidate; stop the goal when the commit fails.

For a standalone bug-fix task, default to `fix`. For a feature task, default to `feat` only when the diff actually adds capability. An individual fix inside a larger active task may be committed earlier when the user explicitly requests it and the fix has current verification evidence.

### After Requirement Completion

When requirement acceptance concludes `passed` or authorized `passed_with_accepted_followups`:

- mark the requirement completed using the normal acceptance rules;
- recommend `specdev commit` for remaining integration, acceptance, and requirement artifacts during an ordinary acceptance workflow;
- during goal execution, create the residual requirement commit immediately under the goal's bounded authority;
- commit only the residual atomic change; do not repeat code already committed after task review;
- report a no-op when the worktree contains nothing new;
- after commit, recommend optional reflection;
- if the goal residual commit fails, preserve the valid completed requirement state, stop the goal, and record the exact commit recovery action.

### At Any Other Time

Allow the commit. State clearly that it is a checkpoint for incomplete work when the active task has not passed review or current tests are missing. Do not change task/requirement completion state merely because Git commit succeeded.

## Failure Handling

- Git unavailable or no worktree: block with the concrete setup action.
- Merge conflict or unresolved index: stop and report conflicted paths; do not resolve implicitly.
- Ambiguous/mixed changes: show candidate groups and ask which one to commit.
- Secret or unsafe file: exclude it and stop if the remaining boundary is uncertain.
- Hook failure: preserve the index/worktree, report the hook output, and do not claim success.
- Commit race or changed index: re-read the staged diff and regenerate the message before retrying.

Every commit failure during goal execution stops the complete goal. Do not activate or advance another candidate and do not reinterpret the failed commit as a task failure.

## Completion Report

Report:

1. commit created or message-only/no-op/blocked;
2. resolved project and optional task/requirement;
3. exact Conventional Commit message;
4. short SHA when committed;
5. included file scope;
6. tests/hooks observed during commit;
7. remaining worktree changes;
8. recommended next SpecDev action.

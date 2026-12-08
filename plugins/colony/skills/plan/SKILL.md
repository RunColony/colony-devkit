---
name: plan
description: Publish a multi-issue plan to Colony as dependency-linked issues, or break multi-issue work into linked issues first. Use when importing or publishing a plan, or splitting work into Colony issues with dependencies. Always dry-runs and asks before publishing. Takes an optional repository argument.
argument-hint: "[repo]"
---

# Plan work as linked Colony issues

Usage: `/colony:plan [repo]`, where `repo` is `owner/name` or a short repository name.

Publish multi-issue work to Colony through `colony_import_plan`, as issues linked by dependencies. The input is either a plan that is already decomposed, or multi-issue intent that is decomposed with the developer first. The flow is always: dry run, present, explicit approval, publish once. Loose input is never imported unshaped.

Use the bare tool names below. The client prefix differs per connection, so never rely on one. The live tool definition in the session wins: if a schema differs from the argument names used here or in [tool-contract.md](tool-contract.md), follow the schema.

## 0. Check tools

Look for `colony_import_plan` and `colony_file_issue` under any prefix.

- No `colony_*` tools at all: send the developer to `/colony:connect` and stop. Do not try to connect yourself.
- `colony_import_plan` missing: say that publishing is unavailable on this connection. Shaping still works, and the developer can file the issues by hand on GitHub or through the Colony dashboard.
- `colony_file_issue` missing: say so, and do not offer the epic-for-Colony's-planner path in step 2.

## 1. Resolve the repository

- An argument of the form `owner/name`: use it.
- A short name: resolve it with `colony_repos` when that tool is present (hosted servers only). If it is absent or the name is ambiguous, ask.
- No argument: ask "Which repo should I import this plan into? (e.g. `owner/repo`)".

Never assume a default organization.

## 2. Classify the input

- **A decomposed plan in hand**, from any tool or format: preserve its task boundaries exactly. Never merge, split or re-decompose. Continue at step 3.
- **Multi-issue intent, not yet decomposed:** offer two paths.
  - Decompose together. Question in rounds, as many as needed: the overall goal; the individual deliverables (aim for 2 to 8, each roughly 30 minutes to 4 hours of agent time); dependencies between them; tasks that need a human; tasks that belong to another repository. Then show a draft table (Key, Title, Depends on, Human?, Repo) and get the developer's confirmation before any tool call. Continue at step 3.
  - File the whole thing as one epic issue so Colony's planner decomposes it: `colony_file_issue` with the epic option (`as_epic: true` in current schemas). Show the exact call, state that filing also enqueues the issue, and file only on explicit approval, unless the developer's own instructions grant that authority.
- **Actually a single issue:** hand off to `/colony:brainstorm`. Do not import it.

## 3. Sufficiency

An agent assigned a task sees only that issue, and the import trusts every body verbatim. Every body must meet the five-part bar in [sufficiency.md](sufficiency.md). Expand thin bodies rather than skipping them, and record any non-obvious inference so the approval message can flag it.

## 4. Dependency graph

Assign keys, derive `dependsOn`, apply the manual-task leaf rule, and run the four self-checks in [dag.md](dag.md) before any tool call.

## 5. Epic or independent issues

For any plan with more than one non-manual task, ask explicitly. Never choose silently.

- **Epic (the tool's default):** a parent epic issue is created, subtasks merge into `epic/<n>`, and an integration review covers them as one unit before anything reaches the default branch. Offer `epic_title` and `epic_body` for the parent.
- **Independent issues (`as_epic: false`):** no parent and no epic branch. Each issue is reviewed and merged on its own.

A plan with exactly one non-manual task never creates an epic.

## 6. Options

Offer these only when the developer wants them, and take their shapes from the live schema (see [tool-contract.md](tool-contract.md)):

- `initial_state`: any state declared by the repository's active workflow. Leave it unset for the default.
- `constraints` and `assignees`, at plan level and at task level.

## 7. Dry run

Show the call, then call `colony_import_plan` once with `dry_run: true`. It creates nothing. Present:

- the epic mode, if the preview reports one;
- roots, which start immediately;
- blocked tasks with their `dependsOn` keys;
- manual tasks and their reason;
- skipped tasks, which already exist and will not be created;
- errors and cycles;
- any inference warnings from step 3.

An empty `dependencies` array is expected in a preview, because issue numbers do not exist yet. If `errors` or `cycles` is non-empty, fix the plan and dry-run again. Do not publish.

## 8. Approve

Show the exact publish call (`dry_run: false`), then ask "Ready to publish? (yes/no)". Any edit means another dry run. Publish only on explicit approval, unless the developer's own instructions grant that authority.

## 9. Publish once

Call `colony_import_plan` once with `dry_run: false`. Report the issue numbers and URLs, plus the epic parent and its branch if one was created. If the live response has a non-empty `errors`, a partial import happened: report it, do not re-run automatically, and advise inspecting what was created before retrying.

## Caveats

- Idempotency is best-effort, by exact title only. Editing titles and re-running creates duplicates. Re-run only after a partial import, with the original titles.
- Imports are not safe under concurrent invocation. Never run overlapping imports of the same plan.
- An unexpected `skipped` entry needs investigating before publishing.
- Publishing cannot be undone over MCP. After creation, manage issues in the Colony dashboard or on GitHub.

## Failure modes

- **Colony tools missing:** point to `/colony:connect`.
- **The developer declines to publish:** leave the plan in the conversation and create nothing.
- **A call errors:** show the error text as returned. Do not guess at its cause.
- **The repository cannot be resolved:** ask.

A worked example is in [example.md](example.md). Everything written to issues may be publicly visible, so keep it free of anything private.

These editor-side skills are distinct from the GitHub-comment commands (`/colony:decompose`, `/colony:retry` and the rest) that control the pipeline from issue comments. `/colony:decompose` routes an existing issue to Colony's planner for subtask generation.

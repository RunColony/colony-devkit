# `colony_import_plan` contract

This is a summary. The tool definition in the session is authoritative and wins wherever it differs. In particular, take the shapes of `constraints` and `assignees` from it: they are not reproduced here.

## Input

Plan level:

- `repo`: `owner/name`. Required.
- `tasks`: at least one task.
- `dry_run`: `true` previews and creates nothing; `false` or omitted publishes.
- `as_epic`: multi-issue plans become an epic by default. `false` publishes independent issues instead.
- `initial_state`: any state declared by the repository's active workflow. Leave unset for the default.
- `epic_title`, `epic_body`: title and body for the epic parent, when one is created.
- `constraints`, `assignees`: also accepted at plan level.

Per task:

- `key`: unique within the import.
- `title`: the issue title. Idempotency matches on it exactly.
- `body`: the issue body. It must pass [sufficiency.md](sufficiency.md).
- `dependsOn`: keys of prerequisite tasks; `[]` for roots.
- `needsHuman`: optional; makes the task a manual leaf.
- `crossRepo`: optional `owner/other-repo`; makes the task a manual leaf.
- `constraints`, `assignees`: also accepted at task level.

## Epic or independent

- **Epic (default for more than one non-manual task):** a parent issue is created, every task becomes a subtask, subtasks merge into `epic/<n>`, and an integration review covers the set as one unit before anything reaches the default branch.
- **`as_epic: false`:** independent issues with their dependency edges, each reviewed and merged on its own. No parent, no epic branch.
- A plan with exactly one non-manual task never creates an epic, whatever `as_epic` says.

## Dry-run response

Nothing is created. Fields:

- `mode` and `epicBranch` (`epic/<pending>`) when an epic would be created;
- `roots`: `{ key, title }`;
- `blocked`: `{ key, title, dependsOn }`;
- `manualTasks`: `{ key, title, reason }` with reason `ops` or `cross-repo`;
- `dependencies`: always empty, since issue numbers do not exist yet;
- `skipped`: `{ key, title, reason }` for titles that already exist;
- `errors` and `cycles`: if either is non-empty, do not publish.

## Live response

The same shape, with `roots` and `blocked` gaining `issueNumber` and `url`, and `dependencies` filled with `{ childIssue, parentIssue, childKey, parentKey }`. In epic mode, `epicParent: { issueNumber, url, epicBranch }` is included. With `as_epic: false` there is no `epicParent`. A non-empty `errors` means a partial import.

# Autonomous mode

Loaded by [SKILL.md](../SKILL.md) when the developer names `autonomous`. The Mayor acts on what this file defines as safe and flags the rest.

## Starting

- Show the notice: repository policy is enforced only by this skill until the server can tell a delegated agent's approval from a person's, and the connected credential's grants cap what succeeds. Exposing a tool over MCP is not an authority grant.
- Read `.colony/mayor.md` for each repository in scope. `human-only`, absent, unreadable or malformed means merges are flagged and never performed.
- Read the bounds (below). State them, with any loosened criteria, in the notice. If none are set, ask once and hold to the answer.

## Safe to merge

A change is safe for the Mayor to merge only when all of these hold:

- the reviewer's verdict is `APPROVE`, as `colony_review` returns it;
- there are no open blocking findings, read from `colony_work` `view: "findings"` with `status: "open"` for that issue (filter the results to the issue if the view does not take `issue_number`), not from `colony_review`'s `findings` field, which can carry findings from an earlier round;
- checks are green on the change's current head;
- a head SHA is obtained at decision time and passed as `expected_head_sha` on `invoke` with `intent: "approve"`, so a commit pushed after the review is refused (see Head SHA below);
- it is not an epic approval, and no `decompose`, `reimplement`, `state` move or other irreversible action is involved;
- spend is under the daily cap and the pipeline is not halted (`colony_work` `status`, `summary.haltedRepos`);
- repository policy is `mayor-allowed`.

Example:

```
colony_act  action: "invoke"  repo: "owner/repo"  issue_number: 42
            intent: "approve"  expected_head_sha: "<head sha from the code host>"
            actor: "mayor:<login>"  request_id: "<fresh UUID>"
```

In autonomous mode a merge goes only through `invoke` with `intent: "approve"`, `expected_head_sha` and `actor`. Flag the item, or merge through that call when every criterion holds.

## Head SHA

`colony_review` does not return a head SHA, and without `expected_head_sha` the server uses the head at call time, which removes the guard. So obtain it from the code host at decision time. With `gh`: `gh pr view <number> --repo <owner/repo> --json headRefOid`, using the change number from the "Linked change" section of `colony_work` `diagnose`. If the diagnosis or review starts to include a head SHA, use that instead. When no head SHA can be obtained (no `gh`, not signed in, no linked change), the change is not safe to merge: flag it.

A `head_moved` refusal means the head changed: re-fetch the head SHA, re-read `colony_review`, the open findings and the checks, then re-evaluate. Never retry blindly.

## Overrides

The developer's instructions may tighten any criterion, or loosen one explicitly by name. Restate any loosening back to the developer and get confirmation before acting on it. Nothing loosens the policy rule or the server's grants.

## Keeping the pipeline busy

- Read capacity and queue depth from `colony_work` `status`.
- When workers are idle and tracked ready work is exhausted, enqueue existing issues (`colony_act` `enqueue`) or file new ones (`colony_file_issue`) only within the developer's bounds: which repositories, which labels or milestones, priority limits, and a per-session cap on new issues.
- With no bounds set, ask once and hold to the answer.
- Discovering untracked backlog issues needs the developer's code-host tooling until Colony offers a backlog view. Say so when it is unavailable.
- Check for each tool first. If one is missing, name it and skip that part.

## Escalation: flag, never act

- Clarification questions and open decision menus (`answer`, `pick`).
- Anything failing a safe-merge criterion, named by the criterion it failed.
- Anything irreversible.
- Halts, spend near the cap, repeated failures on one item.
- Any refusal from the server. Do not retry.

Flagged items use the format in [attention.md](attention.md).

## Loops

Under a harness scheduler (see [attention.md](attention.md)), each cycle may act on safe items and flags the rest, without prompting. The diff output lists the actions taken that cycle.

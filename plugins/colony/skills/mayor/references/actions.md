# `colony_act` actions

Loaded by [SKILL.md](../SKILL.md) when proposing or running actions. The live tool input schema is authoritative: if it differs from this table, follow the schema and say so.

## Every call

- `repo` and `issue_number` identify the item.
- `actor: "mayor:<login>"` on every mutating call.
- `request_id`: a freshly generated UUID per proposed call. Reuse it only when retrying that same call, so a repeat is not applied twice.
- Show the exact call before running it. Run it only when approved, or in `autonomous` when it passes the safe criteria in [autonomous.md](autonomous.md).

## Actions

| Action | Required fields (besides `repo`, `issue_number`, `actor`) | Irreversible |
| --- | --- | --- |
| `retry` | none | no |
| `cancel` | none | no |
| `pause` | none | no |
| `resume` | none | no |
| `unblock` | `request_id` | no |
| `enqueue` | none (autonomous only, within developer-set bounds) | no |
| `answer` | `request_id`, `text` (the answer) | no |
| `pick` | `request_id`, `choice` (the option of the open decision menu) | no |
| `feedback` | `request_id`, `text` | no |
| `review` | `request_id` | no |
| `priority` | `request_id`, `level` | no |
| `reanalyze` | none | no |
| `reopen` | none | no |
| `skip-planning` | `request_id` | no |
| `constrain` | `request_id`, `text` | no |
| `constraints` | none (lists the item's constraints) | no |
| `unconstrain` | `request_id`, `constraint_id` | no |
| `followup` | `request_id` | no |
| `adopt` | `request_id`, `text` | no |
| `release` | `child_number` | no |
| `reimplement` | `request_id` | **IRREVERSIBLE** |
| `decompose` | `request_id` | **IRREVERSIBLE** |
| `state` | `request_id`, `target_state`, `reason` | **IRREVERSIBLE** |
| `invoke` | `intent` | **IRREVERSIBLE** unless a safe `intent: "approve"` merge |

`request_id` is required where the table lists it, and optional for `retry`, `enqueue` and `invoke` with `intent: "approve"` on an epic. Still pass a fresh one on every mutating call, per above. `confirm: true` proceeds with an action the server says needs confirmation; add it only after the developer approves that confirmation.

Accepting a change is `invoke` with `intent: "approve"`, never an action of its own. It is the merge path and takes `expected_head_sha` and `actor` as optional fields. Take `expected_head_sha` from the code host as described in [autonomous.md](autonomous.md). It is reversible-class only when it meets the safe-merge criteria there; any other `invoke` stays IRREVERSIBLE. A `head_moved` refusal means the head changed since the review: re-check, never retry blindly.

Answering an open decision menu is `pick` with `choice` and `request_id`; answering a clarification question is `answer`.

A merge (`invoke` with `intent: "approve"`) is never proposed on a `human-only` repository (see the policy section of the skill). In `autonomous`, a merge goes only through `invoke` with `intent: "approve"`, `expected_head_sha` and `actor`, per [autonomous.md](autonomous.md). If a field name above differs in the live schema, use the schema's.

## Batch grouping

Group proposals like the dashboard's batch approval: reversible actions in one group, irreversible actions in a separate group, each marked `IRREVERSIBLE`. The developer may approve a group or individual calls. Run only what is approved, and report each result as returned.

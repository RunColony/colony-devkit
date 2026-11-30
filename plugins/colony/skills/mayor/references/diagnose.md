# Diagnosing a work item

Loaded by [SKILL.md](../SKILL.md) for issue diagnosis. The live tool schema wins over anything here.

## Reading `colony_work` `diagnose`

Pull out:

- state, and whether the item is blocked or paused;
- block reason and block class (for example permanent versus transient);
- state transitions, with timestamps, so you can show durations;
- the outstanding clarification question, if any;
- the open decision menu and its options, if any;
- constraints on the item;
- telemetry: tasks run, cost, last worker, CI status.

Use `view: "transcript"` only when the diagnosis does not explain the state; quote the relevant part, not the whole thing.

## Reading `colony_review`

Report the verdict and each finding (category, severity, summary). Inline PR review comments are not available over MCP: say so, and point to the pull request on GitHub for line-level discussion. `findings` may include findings from an earlier round next to a later approve verdict: read the currently open ones from `colony_work` `view: "findings"` with `status: "open"`.

## Mapping a diagnosis to a proposed call

Propose the call exactly, per [actions.md](actions.md). In `watch`, describe it as a flag and propose nothing.

| Diagnosis | Proposal |
| --- | --- |
| Blocked, transient cause | `unblock`, or `retry` if the failed task should rerun |
| Blocked, permanent class (for example file overlap with in-flight work) | Not fixed by `retry`. Recommend waiting, or `unblock` (it takes no note; give the developer the explanation of why it is safe) |
| Outstanding clarification question | `answer` with the developer's text; ask them for it, never invent it |
| Open decision menu | `pick` with `choice` (the option the developer picks) and `request_id` |
| Paused | `resume` |
| Change ready for human review | `invoke` with `intent: "approve"` only if the repository policy is `mayor-allowed` (pass `expected_head_sha`, obtained per [autonomous.md](autonomous.md)); otherwise flag it for the human |
| Strategy question | Hand off to the dashboard |
| Needs a new issue or plan | `/colony:brainstorm` or `/colony:plan` |

Policy is read per step 7 of the skill; absent or unreadable means `human-only`.

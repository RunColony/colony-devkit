---
name: brainstorm
description: Brainstorm, shape, scope, estimate and file a single piece of work (an idea, a bug or a half-formed request) as a Colony issue, after explicit approval. Takes an optional repository argument.
argument-hint: "[repo]"
---

# Brainstorm a piece of work with Colony

Usage: `/colony:brainstorm [repo]`, where `repo` is `owner/name` or a short repository name.

Take loose input (an idea, a bug, a half-formed request), shape it through questioning, estimate it with `colony_estimate`, and file one well-formed issue with `colony_file_issue` after explicit approval. Filing also enqueues the issue for Colony to work on, so it is the point of commitment: never file or enqueue unshaped input.

Use the bare tool names below. The client prefix differs per connection, so never rely on one. If a tool's schema differs from the argument names used here, follow the schema.

This skill has no opinion on the developer's planning method. It does have an opinion on what makes an issue go well in Colony: see [issue-quality.md](issue-quality.md).

## 0. Check tools

Look for `colony_estimate` and `colony_file_issue` under any prefix.

- No `colony_*` tools at all: send the developer to `/colony:connect` and stop. Do not try to connect yourself.
- `colony_estimate` missing: say so. Shaping and drafting still work, but no estimate is possible.
- `colony_file_issue` missing: say so. Shaping and drafting still work, but the issue cannot be filed from here. The developer can file the drafted title and body by hand on GitHub or through the Colony dashboard.

## 1. Resolve the repository

- An argument of the form `owner/name`: use it.
- A short name: resolve it with `colony_repos` when that tool is present (it is available on hosted servers only). If it is absent or the name is ambiguous, ask.
- No argument: ask "Which repo should I file this in? (e.g. `owner/repo`)".

Never assume a default organization.

## 2. Take in existing context

The developer may arrive with context already settled: a conversation, a spec, decisions from another planning tool. Preserve it.

1. Summarize what is already decided, under the heading "Already decided". Do not re-ask it or restart settled planning.
2. Compare it against [issue-quality.md](issue-quality.md) and ask only about the gaps.
3. Question in rounds, as many as needed, not as a fixed form. A vague one-liner usually needs several rounds; a detailed request may need none.

Optionally ask for a complexity hint (`small`, `medium` or `large`); leave it unset to let Colony's analyzer decide.

## 3. Scope check

If the work is clearly several issues with dependencies between them, say so and hand off to `/colony:plan`. Do not estimate or file it as one issue.

## 4. Estimate

Call `colony_estimate` with `repo`, `description` (a one-paragraph summary of the work and its expected outcome) and, if given, `complexity`. This does not change anything, so it needs no approval. Present:

| Field | Value |
| --- | --- |
| Estimated cost | $X.XX (range: $A to $B) |
| Confidence | low / medium / high |
| Likely outcome | ... |
| Similar issues used | N |

Show any field the server does not return as unavailable. Never invent figures.

If the call reports that the repository name is ambiguous across tenants, pass `tenant_id`, taking the id from `colony_repos` where present, or ask the developer.

## 5. Draft

Draft the title and body for the developer to edit, and mark it as a draft:

- **Title:** verb-first, 72 characters or fewer.
- **Body:** Goal (the observable outcome), Context, Scope and non-goals, Constraints, and Acceptance criteria an agent can verify.

Remind the developer that the issue may be publicly visible, so it should hold nothing private. Revise until they confirm.

## 6. File

Show the exact call: `colony_file_issue` with `repo`, `title`, `body` and, if set, `complexity_hint`. State plainly that filing also enqueues the issue for Colony to work on. File only on explicit approval of this call, unless the developer's own instructions already grant that authority. Approval of the draft alone is not approval to file.

After filing, report the issue number and URL from the response.

## Failure modes

- **Colony tools missing:** point to `/colony:connect`.
- **The developer declines to file:** leave the draft in the conversation and file nothing.
- **An estimate or filing call errors:** show the error text as returned. Do not guess at its cause.
- **The repository cannot be resolved:** ask.

These editor-side skills are distinct from the GitHub-comment commands (`/colony:retry`, `/colony:review` and the rest) that control the pipeline from issue comments.

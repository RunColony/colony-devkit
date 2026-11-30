# Sufficiency: task bodies that stand alone

The import trusts every body verbatim, and an agent assigned a task sees only that one issue. It cannot reach back to the plan document. Every body must be self-contained.

## The bar

A body passes if it contains all five:

1. **Overall goal.** One or two sentences with the plan's end goal, copied or paraphrased from the plan preamble. Every body gets this, root tasks included.
2. **Global constraints.** Tech stack, conventions and patterns that hold across all tasks (for example "TypeScript strict mode", "no breaking changes to the public API").
3. **Consumed upstream contracts.** For each task in `dependsOn`, the exact types, signatures, exports or file shapes this task consumes from it, for example `createJwtMiddleware(options: JwtOptions): RequestHandler` from `src/middleware/jwt.ts`. With no upstream dependencies, say "No upstream contracts consumed."
4. **Files to touch.** Every file the task is expected to create or modify, with the action.
5. **Acceptance criteria.** Verifiable, concrete exit conditions (for example "`npm test` runs the new suite without error", "the endpoint returns 401 on a missing token").

## Thin tasks

If a body lacks any of the five, expand it before building the tasks array. Draw on the plan preamble, the task's dependency notes and reasonable inference from the plan. Do not flag and skip: a skipped thin body produces an issue the developer agent cannot act on.

When an expansion rests on a non-obvious inference, especially about an upstream contract, list it in the approval message so the developer can check it before publishing.

## Template

```markdown
## Goal
<overall goal from the plan preamble>

## Global constraints
<tech stack, style rules, cross-cutting patterns>

## Upstream contracts consumed
<from task X: exact type, signature or file details>
— or —
No upstream contracts consumed.

## Files
- Create: `path/to/new/file.ts`
- Modify: `path/to/existing/file.ts`

## Acceptance criteria
- <verifiable criterion 1>
- <verifiable criterion 2>
```

Bodies may be publicly visible: keep them free of anything private.

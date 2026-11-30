# Dependency graph

## Task keys

Give each task a short, stable key: `T1`, `T2`, or the plan's own numbering (`task-1`, `task-2-3`). Keys are unique across the import.

Preserve the plan's task boundaries exactly. Do not merge, split or re-decompose: a plan with 5 tasks yields 5 task objects.

## Deriving `dependsOn`

Read the plan's dependency notes ("after Task 1 merges", "depends on Task 2", "assumes Task 3 is complete") and write each task's `dependsOn` as an array of keys. A task with none is a root (`dependsOn: []`).

## Manual tasks

- `needsHuman: true` for tasks that need a person (deploy, DNS, provisioning, environment setup) and have no automatable code deliverable.
- `crossRepo: "owner/other-repo"` for tasks that belong to a different repository.

Manual tasks (`needsHuman: true` or `crossRepo` set) are graph **leaves**. Nothing may depend on one: the tool rejects it. List the manual task after its code prerequisites, and leave it with no dependents.

## Self-checks before any tool call

1. **No duplicate keys.**
2. **No dangling edges:** every key in any `dependsOn` is a `key` in the tasks array.
3. **No cycle:** follow the edges and confirm there is no path like A→B→C→A.
4. **No depends-on-manual:** no task lists a manual task's key in `dependsOn`.

Fix any failure before calling the tool. The tool validates authoritatively, so a missed problem still comes back in the dry run.

## Validation errors

| Rule | Message |
| --- | --- |
| Duplicate key | `duplicate task key: <key>` |
| Dangling edge | `task <key> depends on unknown task <dep>` |
| Depends on manual | `task <key> depends on manual task <dep>` |
| Cycle | reported in `cycles` as arrays of keys |

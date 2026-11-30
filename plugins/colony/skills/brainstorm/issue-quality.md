# What makes an issue go well in Colony

Use this as a checklist when shaping an issue. Ask only about what is missing.

- **Observable outcome.** Say what will be true or visible when the work is done, not just what to change. "Running `tool --help` lists the new flag" beats "add a flag".
- **Acceptance criteria an agent can verify.** Each criterion is a check that can be run or read: a command's output, a file's content, a behavior. Avoid "works well" or "is clean".
- **Scope and non-goals.** Name what is in, and what is explicitly out, so the work does not sprawl.
- **Constraints.** Conventions to follow, files or interfaces that must not change, compatibility needs, deadlines that matter.
- **Dependencies.** Other work that must land first. Several issues with dependencies between them belong in `/colony:plan`, not in one issue.
- **One piece of work.** One issue should be reviewable as one change.
- **Public-safe wording.** Write as if the issue is publicly visible: no credentials, customer names or private references. Use generic examples such as `owner/repo`.

# Attention report

Loaded by [SKILL.md](../SKILL.md) for `/colony:mayor attention` and the overview. Everything here is read-only.

## What it lists

- clarification questions awaiting an answer;
- open decision menus;
- blocked items, with the block reason;
- changes ready for human review;
- halts (`summary.haltedRepos`) and spend near the cap.

Sources: `colony_work` `status`, `list` with `trait: "awaiting-human"` and `trait: "blocked"`, `diagnose` for detail, and `colony_review` where useful. Each entry names `owner/repo#N`, its kind, and what the developer needs to do.

## Changes since the last run

Keep the previous result in conversation context only. The skill writes no files.

- Key each item by `owner/repo#N` plus its kind.
- First run in a session: the full list.
- Later runs: only items that are new, changed or resolved, or one line saying nothing changed.

## Running on a loop

Under a harness scheduler, for example `/loop 30m /colony:mayor attention` in Claude Code, `watch` and `assist` runs are read-only. They report, list proposed `colony_act` calls for the developer to approve outside the loop, and never prompt for approval or act each cycle. An `autonomous` run may act on safe items per [autonomous.md](autonomous.md), flags everything else, never prompts each cycle, and lists the actions taken that cycle in its diff output.

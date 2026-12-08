# colony-devkit

Developer tools for Colony: agent skills, and a Claude Code plugin.

The Colony developer kit lets developers use Colony from their own agent environment: skills that surface and guide Colony's tools, a Claude Code plugin that bundles those skills, and install documentation. The plugin ships no MCP server; connecting to Colony is the job of the `connect` skill. No pipeline checkout, database or containers required.

## Status

Early seed. The `colony` plugin and the `runcolony` marketplace are installable. Four skills ship so far: `connect`, which connects to Colony and shows live pipeline status; `brainstorm`, which shapes a piece of work, estimates it and files it as a Colony issue; `plan`, which publishes multi-issue work as dependency-linked Colony issues; and `mayor`, the Colony Mayor in your editor, which shows pipeline status and what needs you, diagnoses issues and runs approved actions. More skills follow.

## Install

```sh
claude plugin marketplace add RunColony/colony-devkit
claude plugin install colony@runcolony
```

The desktop app's Code tab plugin browser and the terminal share user-scope settings, so installing in one makes the plugin available in the other.

Next, run `/colony:connect`. It connects Claude to Colony (hosted or self-hosted), shows live pipeline status, and helps troubleshoot. It is safe to rerun.

## Update

Updates are manual by default for third-party marketplaces:

```sh
claude plugin marketplace update runcolony
claude plugin update colony@runcolony
```

Or turn on auto-update for `runcolony` in `/plugin` → Marketplaces.

## Pin

```sh
claude plugin marketplace add RunColony/colony-devkit#<tag-or-branch>
```

## Uninstall

```sh
claude plugin uninstall colony@runcolony
claude plugin marketplace remove runcolony
```

The second command is optional; it also removes the marketplace.

## Checks

[scripts/check.mjs](scripts/check.mjs) runs six repository checks:

- `json`: every `*.json` file parses.
- `skills`: every `SKILL.md` has frontmatter with a valid name and a description.
- `public`: no credentials or private references in tracked files.
- `links`: relative Markdown links resolve to existing files.
- `tools`: every `colony_*` tool and `colony_act` action a skill names exists in `scripts/colony-tools.json`.
- `plugin`: `claude plugin validate` passes for the marketplace and the plugin. It needs the `claude` CLI: without it the check prints `skip` locally, and fails when `CI` is set.

CI runs `node scripts/check.mjs` on every pull request and every push to `main`, as the `check` job.

Pull requests also run the `dco` job ([scripts/dco.mjs](scripts/dco.mjs)): every commit must carry a `Signed-off-by` line matching its author, which `git commit -s` adds. Bot commits are exempt.

To run it locally, use `node scripts/check.mjs`, or name specific checks, for example `node scripts/check.mjs json links`. It needs only Node and git; there is nothing to install. The `plugin` check also uses the `claude` CLI when present.

## Conventions

See [.colony/conventions.md](.colony/conventions.md).

## License

Apache-2.0. See [LICENSE](LICENSE).

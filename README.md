# colony-devkit

Developer tools for Colony: agent skills, and a Claude Code plugin.

The Colony developer kit lets developers use Colony from their own agent environment: skills that surface and guide Colony's tools, a Claude Code plugin that bundles those skills, and install documentation. The plugin ships no MCP server; connecting to Colony is the job of the `connect` skill. No pipeline checkout, database or containers required.

## Status

Early seed. The `colony` plugin and the `runcolony` marketplace are installable. Four skills ship so far: `connect`, which connects to Colony and shows live pipeline status; `brainstorm`, which shapes a piece of work, estimates it and files it as a Colony issue; `plan`, which publishes multi-issue work as dependency-linked Colony issues; and `mayor`, the Colony Mayor in your editor, which shows pipeline status and what needs you, diagnoses issues and runs approved actions. More skills follow.

See the [plugin README](plugins/colony/README.md) for what each skill does, what the plugin contains and how it handles data, and [CHANGELOG.md](CHANGELOG.md) for releases.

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

Or turn on auto-update for `runcolony` in `/plugin` → Marketplaces. Claude Code updates the plugin when its version changes; each release is listed in [CHANGELOG.md](CHANGELOG.md).

## Pin

Each release is tagged `colony--v<version>`. To stay on one release:

```sh
claude plugin marketplace add RunColony/colony-devkit#colony--v0.1.0
```

## Roll out to a team

Add the marketplace and enable the plugin in settings. In a repository's `.claude/settings.json` this applies to everyone who works in that repository; in managed settings, to your whole organization. See Claude Code's [marketplace hosting guide](https://code.claude.com/docs/en/plugins/host-marketplace.md).

```json
{
  "extraKnownMarketplaces": {
    "runcolony": {
      "source": { "source": "github", "repo": "RunColony/colony-devkit" },
      "autoUpdate": true
    }
  },
  "enabledPlugins": {
    "colony@runcolony": true
  }
}
```

To hold everyone on one release, add `"ref": "colony--v0.1.0"` to `source`. Each developer still runs `/colony:connect` once to sign in with their own Colony account.

## Uninstall

```sh
claude plugin uninstall colony@runcolony
claude plugin marketplace remove runcolony
```

The second command is optional; it also removes the marketplace.

## Checks

[scripts/check.mjs](scripts/check.mjs) runs seven repository checks:

- `json`: every `*.json` file parses.
- `skills`: every `SKILL.md` has frontmatter with a valid name and a description.
- `public`: no credentials or private references in tracked files.
- `links`: relative Markdown links resolve to existing files.
- `tools`: every `colony_*` tool and `colony_act` action a skill names exists in `scripts/colony-tools.json`.
- `version`: the plugin's `version` is `x.y.z` and is the newest section of `CHANGELOG.md`. With `CHECK_BASE` set to a base ref (CI sets it on pull requests), a change under `plugins/colony/` must also raise the version.
- `plugin`: `claude plugin validate --strict` passes for the marketplace and the plugin. It needs the `claude` CLI: without it the check prints `skip` locally, and fails when `CI` is set.

CI runs `node scripts/check.mjs` on every pull request and every push to `main`, as the `check` job.

Pull requests also run the `dco` job ([scripts/dco.mjs](scripts/dco.mjs)): every commit must carry a `Signed-off-by` line matching its author, which `git commit -s` adds. Bot commits are exempt.

To run it locally, use `node scripts/check.mjs`, or name specific checks, for example `node scripts/check.mjs json links`. It needs only Node and git; there is nothing to install. The `plugin` check also uses the `claude` CLI when present.

## Support

- Questions and help: [support@runcolony.com](mailto:support@runcolony.com)
- Bugs and ideas: [open an issue](https://github.com/RunColony/colony-devkit/issues)
- Security problems: see [SECURITY.md](SECURITY.md)

## Conventions

See [.colony/conventions.md](.colony/conventions.md).

## License

Apache-2.0. See [LICENSE](LICENSE).

The Colony name and logo, including the plugin icon, belong to Colony Software, Inc. and are not licensed under Apache-2.0.

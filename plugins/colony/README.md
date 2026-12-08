# Colony plugin for Claude Code

The `colony` plugin brings Colony into your own agent environment. Its skills connect Claude Code to Colony, shape and file work as Colony issues, publish multi-issue plans, and run the Colony Mayor from your editor. The skills guide Colony's MCP tools; the plugin itself ships no MCP server.

## Install

In a Claude Code session (Claude Code 2.1.275 or later):

```
/plugin install colony --marketplace RunColony/colony-devkit
```

Or from your shell (Claude Code 2.1.292 or later):

```sh
claude plugin install colony --marketplace RunColony/colony-devkit
```

On earlier versions, add the marketplace first: `claude plugin marketplace add RunColony/colony-devkit`, then `claude plugin install colony@runcolony`. Then run `/colony:connect`.

## Skills

| Skill | What it does |
| --- | --- |
| `/colony:connect` | Connects Claude Code to Colony, hosted or self-hosted, shows live pipeline status, and troubleshoots a connection that is signed out or failing. Safe to rerun. |
| `/colony:brainstorm [repo]` | Shapes an idea, bug or half-formed request into one well-formed piece of work, estimates it, and files it as a Colony issue once you approve. |
| `/colony:plan [repo]` | Publishes multi-issue work as dependency-linked Colony issues, or splits work into linked issues first. Always dry-runs and asks before publishing. |
| `/colony:mayor [mode] [target]` | The Colony Mayor in your editor: pipeline status, what needs you, diagnosis of a work item, repository reports, and actions on work items. Modes are `watch`, `assist` (the default) and `autonomous`. |

## Requirements

- Claude Code.
- A Colony organization: hosted Colony, or a self-hosted Colony server and its URL.
- Run `/colony:connect` once. It adds the Colony MCP server to Claude Code with your approval. Hosted Colony signs you in through your browser; a self-hosted server reads its token from an environment variable, never from a file.

A self-hosted server exposes fewer tools than hosted Colony. `/colony:connect` reports which skill features that affects.

## What the plugin contains

Skills only: Markdown instructions and reference pages. The plugin has no hooks, no MCP server, no scripts and no commands that run on their own. To see what it installs, run `claude plugin details colony@runcolony`.

The skills ask for your approval before every call that changes something in Colony, showing the exact call first. The one exception is the Mayor's `autonomous` mode, which runs only when you name it. It then acts without asking on what its [reference](skills/mayor/references/autonomous.md) defines as safe, such as merging a change that has an approving review and green checks in a repository whose policy allows it, or enqueuing and filing issues within bounds you set, and it flags everything else. Your Colony organization's permissions decide what any call may do.

## Data handling

The plugin collects nothing and sends nothing on its own. When a skill calls a Colony tool, Claude Code sends that call to the Colony server you connected:

- **Hosted Colony:** `https://app.runcolony.com/mcp`. What the calls carry (status queries, issue drafts and plans you approve, notes on actions) is handled under the [Colony privacy policy](https://runcolony.com/privacy) and [terms](https://runcolony.com/terms).
- **Self-hosted Colony:** your own server. Nothing goes to Colony Software.

Issues you file or plans you publish become Colony work in your organization and in your repositories. The conversation itself is handled by your Claude Code model provider, as with any Claude Code session.

## Support

- Questions and help: [support@runcolony.com](mailto:support@runcolony.com)
- Bugs and ideas: [open an issue](https://github.com/RunColony/colony-devkit/issues)
- Security problems: see [SECURITY.md](../../SECURITY.md), and never open a public issue.

## License

Apache-2.0. See [LICENSE](../../LICENSE). The Colony name and logo, including the plugin icon, belong to Colony Software, Inc. and are not licensed under Apache-2.0. Changes are listed in [CHANGELOG.md](../../CHANGELOG.md).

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

## Examples

Run `/colony:connect` first. Then, replacing `acme/webapp` with a repository Colony works on:

1. **`/colony:mayor attention`** lists what is waiting on you: clarification questions, open decisions, blocked items, changes ready for your review, halted repositories and spend near the cap. It is read-only.
2. **`/colony:brainstorm acme/webapp`**, then describe the work, for example "Sessions expire after five minutes instead of an hour". The skill asks clarifying questions, estimates the work and shows the exact issue it would file. Nothing is filed until you approve.
3. **`/colony:plan acme/webapp`** with a plan in the conversation, or work you want split into issues. It shows a dry run of the issues and their dependencies and asks before publishing anything.
4. **`/colony:mayor acme/webapp 30d`** reports on the repository over the last 30 days.

You can also ask in plain words, such as "What needs me in Colony?", and Claude picks the skill.

## Requirements

- Claude Code.
- A Colony organization: hosted Colony, or a self-hosted Colony server and its URL.
- Run `/colony:connect` once. It adds the Colony MCP server to Claude Code with your approval. Hosted Colony signs you in through your browser; a self-hosted server reads its token from an environment variable, never from a file.

A self-hosted server exposes fewer tools than hosted Colony. `/colony:connect` reports which skill features that affects.

## What the plugin contains

Skills only: Markdown instructions and reference pages. The plugin has no hooks, no MCP server, no scripts and no commands that run on their own. To see what it installs, run `claude plugin details colony@runcolony`.

The skills ask for your approval before every call that changes something in Colony, showing the exact call first. The one exception is the Mayor's `autonomous` mode, which runs only when you name it. It then acts without asking on what its [reference](skills/mayor/references/autonomous.md) defines as safe, such as merging a change that has an approving review and green checks in a repository whose policy allows it, or enqueuing and filing issues within bounds you set, and it flags everything else. Your Colony organization's permissions decide what any call may do.

## Data handling

The plugin collects nothing and sends nothing on its own. The skills send data to two kinds of destination.

**The Colony server you connected.** When a skill calls a Colony tool, Claude Code sends that call to your server. Calls carry status queries, issue drafts and plans you approve, and notes on actions. The Mayor's actions also carry your code-host login, so the audit trail shows who delegated them.

- **Hosted Colony** (`https://app.runcolony.com/mcp`): Colony keeps this data in your organization's audit trail and deletes it on request. [Security & trust](https://runcolony.com/security/) describes retention, regions and model-provider subprocessors. Your Colony Cloud agreement governs it; the [privacy page](https://runcolony.com/privacy) covers the public website.
- **Self-hosted Colony:** your own server. Nothing goes to Colony Software.

**GitHub, through the `gh` CLI**, only when `gh` is installed and signed in, and only from the Mayor:

- `gh api user` reads your GitHub login, to record who delegated an action.
- In `autonomous` mode, `gh pr view` reads a change's current head commit just before merging it, so a commit pushed after review is not merged.
- When the repository is not checked out locally, the Mayor reads its merge policy file, `.colony/mayor.md`, through `gh`. It takes only the `merges` setting from it.

These requests use your own `gh` sign-in and fall under GitHub's terms and its [privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). Without `gh`, the Mayor asks for your login once, treats a merge policy it cannot read as `human-only`, and in `autonomous` mode flags a change for you instead of merging it.

Issues you file or plans you publish become Colony work in your organization and in your repositories. The conversation itself is handled by your Claude Code model provider, as with any Claude Code session.

## Troubleshooting

- **No Colony tools, or "signed out":** run `/colony:connect`. It finds an existing connection or proposes one, and sends you to `/mcp` to sign in or reconnect.
- **A new connection does not show up:** reconnect through `/mcp` or start a new session.
- **Self-hosted server rejects every call:** set `COLONY_MCP_TOKEN` in your shell before starting Claude Code. When it is unset, Claude Code sends the placeholder text and the server rejects it.
- **A skill says a tool is missing:** a self-hosted server exposes fewer tools than hosted Colony. `/colony:connect` lists which features each missing tool blocks.
- **"Repository name is ambiguous":** the name exists in more than one tenant of your organization. The skill asks which one, taking tenant ids from `colony_repos` where it is available.
- **The Mayor flags a change instead of merging it in `autonomous` mode:** the repository's `.colony/mayor.md` is missing, unreadable or set to `human-only`, or the change's head commit could not be read. This is intended.
- **The skills do not appear:** check `claude plugin list` for `colony@runcolony`, enable it in `/plugin` if it is disabled, and start a new session.

## Support

- Questions and help: [support@runcolony.com](mailto:support@runcolony.com)
- Bugs and ideas: [open an issue](https://github.com/RunColony/colony-devkit/issues)
- Security problems: see [SECURITY.md](../../SECURITY.md), and never open a public issue.

## License

Apache-2.0. See [LICENSE](../../LICENSE). The Colony name and logo, including the plugin icon, belong to Colony Software, Inc. and are not licensed under Apache-2.0. Changes are listed in [CHANGELOG.md](../../CHANGELOG.md).

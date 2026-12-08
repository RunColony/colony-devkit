# colony-devkit conventions

- Customer-safe from day one. Issues, PRs, commits, code and docs must read as if publicly visible: no customer names, no internal research notes, no references to private repositories.
- Scope. The developer kit only: skills, the Claude Code plugin, MCP connection configuration and install docs. Operator tooling stays with the pipeline installation.
- Customer-neutral. Organization and credentials are supplied by each developer at connection time; they are never committed here.
- Visibility. Private until the repository owner makes it public alongside a Colony Cloud release.
- Naming. The plugin is `colony` and the marketplace is `runcolony`; skills are invoked as `/colony:<skill>`. The plugin carries no `version` field, so the installed version is the commit SHA.
- Versioning. Updates are SHA-based: there is no release process and no version to pin. Revisit at the first breaking change to a skill.
- Merging. Colony merges pipeline changes once review and CI pass. Other pull requests wait for a maintainer.
- Sign-off. Every commit carries a Developer Certificate of Origin sign-off (`git commit -s`); the `dco` job enforces it on pull requests. Commits by GitHub bots are exempt.
- Unsettled: the build process for skills content.

## Skill authoring

- Name Colony tools by their bare name (`colony_work`), never by a client-prefixed name. The prefix differs per connection.
- Check for a tool before relying on it, and degrade truthfully when it is missing. A self-hosted server exposes fewer tools than the hosted one.
- Never bake in an organization, endpoint, repository or credential.
- Before every mutating call, show the exact call (tool, arguments) and get the developer's approval, unless the developer's own instructions grant that authority. Skills advise; the server enforces.
- Name the dashboard hand-off at the point where MCP stops. Never imply an action works over MCP when it does not.
- Skill names must not collide with Colony's GitHub-comment commands (`/colony:retry`, `/colony:review`, `/colony:approve` and the rest).
- Verify every tool, action and field a skill names against the live tool definitions, and keep `scripts/colony-tools.json` in step with them.
- Where a skill replaces an earlier `/colony:*` editor command, keep that command's invocation and arguments.

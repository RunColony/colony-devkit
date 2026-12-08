# colony-devkit conventions

- Customer-safe from day one. Issues, PRs, commits, code and docs must read as if publicly visible: no customer names, no internal research notes, no references to private repositories.
- Scope. The developer kit only: skills, the Claude Code plugin, MCP connection configuration and install docs. Operator tooling stays with the pipeline installation.
- Customer-neutral. Organization and credentials are supplied by each developer at connection time; they are never committed here.
- Visibility. Private until the repository owner makes it public alongside a Colony Cloud release.
- Naming. The plugin is `colony` and the marketplace is `runcolony`; skills are invoked as `/colony:<skill>`. Both names are permanent once published: renaming either breaks every install. Change a label with `displayName`; an unavoidable plugin rename needs a `renames` entry in the marketplace.
- Versioning. Semantic versions, set in `plugins/colony/.claude-plugin/plugin.json` only, never in the marketplace entry. Any change under `plugins/colony/` raises the version and adds a section to `CHANGELOG.md` in the same pull request; the `version` check enforces it. Patch: fixes and wording. Minor: a new skill or capability, or, below 1.0.0, a breaking change. Major (from 1.0.0): removing or renaming a skill, or changing its invocation or arguments.
- Anthropic's software directory. The plugin is submitted to Anthropic's software directory, and its terms require notice of material changes. A change to data practices, to the servers or services the skills reach, or to skill or plugin descriptions: update the plugin README's "Data handling", flag it in the pull request, and after it merges notify Anthropic through the directory portal (it may be re-reviewed). If it changes what Colony collects or shares, update runcolony.com/privacy too.
- Releases. After a version change merges, a maintainer tags it from an up-to-date `main`: `claude plugin tag plugins/colony --push`, which creates `colony--v<version>`.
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

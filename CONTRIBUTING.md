# Contributing to the Colony developer kit

Thanks for helping improve the developer kit. This repository holds the `colony` Claude Code plugin, its skills and the `runcolony` marketplace. Colony itself, the pipeline and the hosted service, is not developed here.

## Before you start

- **Bugs and ideas:** open an issue. Say which skill you used, what you ran, what you expected and what happened. Leave out organization names, repository names and anything from your Colony workspace you would not post publicly.
- **Security problems:** do not open an issue. Follow [SECURITY.md](SECURITY.md).
- **Larger changes**, such as a new skill or a change to how an existing skill behaves: open an issue first so we can agree on the shape before you write it. Typos and small fixes can go straight to a pull request.
- **Problems with Colony itself** rather than this kit: open an issue here and we will route it.

## Sign your commits

Contributions are accepted under the [Developer Certificate of Origin](https://developercertificate.org). By signing off a commit you certify that you wrote it, or otherwise have the right to submit it under this project's license.

Sign off each commit with `git commit -s`, which adds a line like this, using the name and email of the commit's author:

    Signed-off-by: Your Name <you@example.com>

The `dco` check fails a pull request with any commit that is not signed off. To fix commits you already pushed, run `git rebase --signoff main` and push again with `--force-with-lease`.

## Making a change

1. Fork the repository and branch from `main`.
2. Make your change. Skills live in `plugins/colony/skills/<name>/`, and each `SKILL.md` opens with frontmatter carrying a `name` and a `description`.
3. Run the checks with `node scripts/check.mjs`. It needs Node.js LTS and nothing else. The `plugin` check also needs the `claude` CLI: without it the check is skipped locally, but CI always runs it.
4. Open a pull request against `main`.

## How changes are merged

- A maintainer reviews every pull request, and the `check` and `dco` jobs must pass. CI on a pull request from an outside contributor starts once a maintainer approves the run.
- Pull requests are squash-merged, and the pull request title becomes the commit message. Keep one change per pull request, and write the title for someone reading the history.
- A pull request that changes the plugin (anything under `plugins/colony/`) is a release. Raise `version` in `plugins/colony/.claude-plugin/plugin.json` and add a section for it at the top of [CHANGELOG.md](CHANGELOG.md); the `check` job enforces this. [.colony/conventions.md](.colony/conventions.md) says which part of the version to raise.

## Writing skills

The full rules are in [.colony/conventions.md](.colony/conventions.md). The ones reviews most often turn on:

- Name Colony tools by their bare name (`colony_work`), never with a client prefix.
- Check that a tool exists before relying on it, and say plainly when it is missing. A self-hosted server exposes fewer tools than the hosted one.
- Before any call that changes something, show the exact call and get the developer's approval.
- Never bake in an organization, endpoint, repository or credential.
- Don't give a skill a name that collides with Colony's GitHub comment commands (`/colony:retry`, `/colony:review`, `/colony:approve` and the rest).
- Every tool and action a skill names must be listed in `scripts/colony-tools.json`; the `tools` check enforces this. If you add an entry, say in the pull request where you confirmed it exists.
- Write for a public audience: no customer names, internal notes or private links.

## License

The developer kit is licensed under the [Apache License 2.0](LICENSE). By contributing, you agree that your contribution is licensed under the same terms.
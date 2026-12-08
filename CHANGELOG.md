# Changelog

Changes to the `colony` plugin, newest first. Versions follow [semantic versioning](https://semver.org); while the version is below 1.0.0, a change that breaks how a skill is invoked raises the minor version. Each release is tagged `colony--v<version>`.

## [0.1.5]

### Changed

- The plugin README's data handling section also lists the Mayor reading a repository's `.colony/mayor.md` through `gh`, and links GitHub's privacy statement.
- The plugin README adds example prompts and a troubleshooting section.

## [0.1.4]

### Changed

- The plugin README's data handling section lists the GitHub requests the Mayor makes through the `gh` CLI, and points to Colony's Security & trust page for how hosted Colony keeps data.

## [0.1.3]

### Fixed

- The support link for Anthropic's plugin directory listing is now the repository's issues page. The directory accepts only `https://` links, so the previous `mailto:` link did not show. Email support stays at support@runcolony.com.

## [0.1.2]

### Changed

- The plugin icon moved to `.claude-plugin/icon.png`, where Anthropic's plugin directory reads it.
- The plugin README shows how to install the plugin.

## [0.1.1]

First public release.

### Added

- The Colony mark as the plugin icon, for Anthropic's plugin directory listing.
- `/colony:connect` connects Claude Code to Colony, hosted or self-hosted, shows live pipeline status and troubleshoots a signed-out or failed connection.
- `/colony:brainstorm` shapes a piece of work, estimates it and files it as a Colony issue after approval.
- `/colony:plan` publishes multi-issue work as dependency-linked Colony issues, with a dry run before publishing.
- `/colony:mayor` brings the Colony Mayor to your editor: pipeline status, what needs you, diagnosis, repository reports and approved actions, in watch, assist or autonomous mode.
- The `runcolony` marketplace.

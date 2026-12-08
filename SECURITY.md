# Security policy

## Reporting a vulnerability

Report it privately: open the **Security** tab of this repository and choose **Report a vulnerability**. Please do not open a public issue, pull request or discussion for a security problem.

Include what you found, how to reproduce it, and what an attacker could do with it. We will keep you informed in the report until the issue is resolved.

## Scope

This repository holds the Colony developer kit: agent skills, the `colony` Claude Code plugin and its `runcolony` marketplace. Reports about any of these are in scope, for example a skill that could be steered into a mutating call without the developer's approval, or a way to make the marketplace serve content that is not in this repository.

If the problem is in a Colony service rather than in this kit, report it the same way and we will route it.

## Supported versions

The plugin is not versioned: an installed copy is the commit it was installed from. Fixes land on `main` only, so update to the latest commit (see [README.md](README.md#update)) to receive them.

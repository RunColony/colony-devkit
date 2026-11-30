---
name: connect
description: Connect to Colony, check whether Colony is connected, show live pipeline status, or troubleshoot when Colony isn't working or is signed out. Safe to rerun at any time.
---

# Connect to Colony

Connect this session to Colony, prove the connection with live pipeline status, and report what the connection can do. Rerunning is always safe: when a connection already exists, nothing is proposed or changed.

Use the bare tool names below (`colony_work`). The client prefix differs per connection, so never rely on one.

## 1. Detect

Look in this session for Colony tools under any prefix: a claude.ai connector, a user-scope, local or project-scope `claude mcp` server, or a plugin. A tool whose bare name is `colony_work` (or any `colony_*`) counts.

If any exist, go straight to step 3. Never propose a second connection when one exists.

If none exist, check whether a Colony server is configured but not usable. A server that is signed out, has an expired token or failed to connect usually exposes no `colony_*` tools, so its absence does not mean nothing is configured:

- Look for a server or connector named like Colony whose only tool is an authentication tool.
- Where a shell is available, run `claude mcp list` (and `claude mcp get colony` if an entry looks like Colony) and look for an existing entry. Match on the name or on the endpoint, not on a hard-coded prefix. An entry marked as needing authentication or failed counts.

If one is found, report it as signed out or disconnected, direct the developer to `/mcp` to sign in or reconnect, and propose nothing. Then rerun from step 1 once it is connected. If it is a self-hosted entry, also check that its token environment variable is set: see the unset-variable bullet in [self-hosted.md](self-hosted.md#scope). Do not go to step 2.

## 2. Propose and approve

Only when no Colony server is configured, whether usable or not. Ask which kind of server the developer uses:

- **Hosted**, at `https://app.runcolony.com/mcp`, signing in through OAuth 2.1.
- **Self-hosted**, at the operator's own URL, authenticated with a bearer token.

Show the exact change and get approval before running it. If the developer declines, see Failure modes.

**Hosted:**

```sh
claude mcp add --transport http colony https://app.runcolony.com/mcp
```

Offer `--scope user` to make it available in all projects. Then sign in through `/mcp`: the client handles the browser sign-in.

**Self-hosted:** the developer supplies their server URL. The token is read from an environment variable and is never written to any file. Follow [self-hosted.md](self-hosted.md) for the verified form, quoting rules and scope. Never put a literal token in a command, a config file or this conversation.

**When it becomes available:** a newly added server appears after reconnecting through `/mcp` or starting a new session. Ask the developer to do that, then continue at step 3.

## 3. Prove

Call `colony_work` with `view: "status"` and summarize it: repositories, workers, queue depth, halt signals and today's spend.

## 4. Inventory

Report which `colony_*` tools are present. Do not state a tool count: the hosted list grows.

Identify the connection by the hosted-only tools: `colony_repos`, `colony_queue`, `colony_report`, `colony_standards` and `colony_create_draft`. If they are present, it is a hosted server. If they are absent, it is a self-hosted server that exposes fewer tools.

Say plainly which kit features need each missing tool:

| Missing tool | Feature blocked |
| --- | --- |
| `colony_repos` | listing the repositories Colony works on; used by `/colony:brainstorm` (short-name resolution), `/colony:plan` and `/colony:mayor` |
| `colony_queue` | reading the queue of draft proposals awaiting operator action; used by `/colony:mayor` |
| `colony_report` | pipeline reports; used by `/colony:mayor` |
| `colony_standards` | reading the standards Colony applies; not used by a kit skill yet |
| `colony_create_draft` | creating draft issues from a conversation; not used by a kit skill yet |

These mappings are the expected ones and are updated as each skill lands.

## 5. Point onward

End with one line: the plugin's other skills are `/colony:brainstorm`, `/colony:plan` and `/colony:mayor`.

## Failure modes

- **Not connected and the developer declines setup:** say what is unavailable (every Colony tool and every skill that uses them) and change nothing.
- **Signed out or token expired (OAuth):** direct the developer to `/mcp` to sign in again, then rerun.
- **Server reachable but a tool is missing:** name the tool and the feature it blocks, from the table above.
- **Status call errors:** show the error text as returned. Do not guess at its cause.

## Other harnesses

Outside Claude Code, there is no `claude mcp` command. Give the developer these facts for their client's own MCP configuration:

- Transport: streamable HTTP.
- Hosted endpoint: `https://app.runcolony.com/mcp`, authenticated with OAuth 2.1.
- Self-hosted endpoint: the operator's URL, authenticated with an `Authorization: Bearer` header whose value comes from a secret store or environment variable.

Then continue at step 3. No Cloud dashboard is needed.

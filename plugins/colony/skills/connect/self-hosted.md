# Self-hosted connection

A self-hosted Colony MCP server authenticates with a bearer token. The token lives in an environment variable in the developer's own shell; it is never written to a config file.

## Command

Show this to the developer and run it only after approval, with their server URL:

```sh
claude mcp add --scope project --transport http colony <your-server-url> --header 'Authorization: Bearer ${COLONY_MCP_TOKEN}'
```

Use **single quotes**. In double quotes the shell expands `${COLONY_MCP_TOKEN}` first, and the literal token is saved into the configuration. With single quotes the reference is stored as written and Claude Code expands it when it connects.

The developer sets `COLONY_MCP_TOKEN` in their own shell profile or secret manager, before starting Claude Code. Never ask for the token value and never echo it.

## Scope

Claude Code documents `${VAR}` and `${VAR:-default}` expansion in `url` and `headers` for the server configuration in `.mcp.json`, which is the project scope. Its documentation does not state the same for user or local scope, so this skill uses project scope for the self-hosted form.

- Project scope writes `.mcp.json` in the repository. That file is meant to be committed, so it must contain only the `${COLONY_MCP_TOKEN}` reference, never a token. Claude Code asks for approval of project servers on first use.
- Each developer who uses the repository sets `COLONY_MCP_TOKEN` in their own environment.
- If the variable is unset, Claude Code warns and sends the unexpanded `${COLONY_MCP_TOKEN}` text, and the server rejects it. Treat that as a missing variable, not a server fault.

After adding it, reconnect through `/mcp` or start a new session so the server becomes available.

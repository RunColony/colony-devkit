# Worked example

A decomposed plan for `acme/webapp`: three tasks, one dependency edge, one manual task.

## The plan

```markdown
# Auth Refactor

**Goal:** Add stateless JWT authentication to the webapp API, replacing the cookie-based session system.

**Global constraints:** TypeScript strict mode; Express `RequestHandler` pattern; no breaking changes to `/api/public/*`; all changes behind feature flag `AUTH_JWT_ENABLED`.

## Task 1: Implement JWT validation middleware
Files: create `src/middleware/jwt.ts`, create `src/types/auth.ts`, modify `src/middleware/index.ts`.
Acceptance: `createJwtMiddleware(secret: string): RequestHandler` is exported; returns 401 on a missing or invalid token; sets `req.user`; unit tests pass.

## Task 2: Migrate session endpoints to JWT
Depends on Task 1 (consumes the middleware and `JwtPayload`).
Files: modify `src/routes/auth.ts`, modify `src/routes/__tests__/auth.test.ts`.
Acceptance: login returns a signed JWT; logout adds the token to a deny list; auth route tests pass.

## Task 3: Deploy Redis deny-list to staging
Ops task, human required.
Acceptance: Redis reachable from the webapp; `REDIS_URL` set in the staging config.
```

## Tasks array (bodies shortened here)

```json
[
  { "key": "T1", "title": "Implement JWT validation middleware", "body": "## Goal ... (full five-part body)", "dependsOn": [] },
  { "key": "T2", "title": "Migrate session endpoints to JWT", "body": "## Goal ... ## Upstream contracts consumed\nFrom T1: `createJwtMiddleware(secret: string): RequestHandler` from `src/middleware/jwt.ts`; `JwtPayload` from `src/types/auth.ts` ... ", "dependsOn": ["T1"] },
  { "key": "T3", "title": "Deploy Redis deny-list to staging", "body": "## Goal ... ", "dependsOn": [], "needsHuman": true }
]
```

T3 is a leaf: nothing depends on it. The `JwtPayload` shape was inferred from T1, so the approval message flags it.

## The choice

With two non-manual tasks, ask:

> Publish as an epic (default)? Subtasks merge into an `epic/<n>` branch and are reviewed together as a unit before anything reaches the default branch. Or as independent issues (`as_epic: false`), each reviewed and merged on its own?

The developer picks independent issues.

## Dry run

Call: `colony_import_plan` with `repo: "acme/webapp"`, the tasks, `as_epic: false`, `dry_run: true`. Response:

```json
{
  "roots": [{ "key": "T1", "title": "Implement JWT validation middleware" }],
  "blocked": [{ "key": "T2", "title": "Migrate session endpoints to JWT", "dependsOn": ["T1"] }],
  "manualTasks": [{ "key": "T3", "title": "Deploy Redis deny-list to staging", "reason": "ops" }],
  "dependencies": [],
  "skipped": [],
  "errors": [],
  "cycles": []
}
```

Presented:

```
Dry run for acme/webapp (nothing created). Independent issues, no epic.

Roots: T1 Implement JWT validation middleware
Blocked: T2 Migrate session endpoints to JWT, waits for T1
Manual (not entered into Colony's queue): T3 Deploy Redis deny-list to staging (ops)
Skipped: none. Errors: none.

Note: I inferred the JwtPayload shape ({ sub, iat, exp }) from T1. Please check it.

Ready to publish? (yes/no)
```

## Publish

After "yes", call the same arguments with `dry_run: false`, once. Response:

```json
{
  "roots": [{ "key": "T1", "title": "Implement JWT validation middleware", "issueNumber": 211, "url": "https://github.com/acme/webapp/issues/211" }],
  "blocked": [{ "key": "T2", "title": "Migrate session endpoints to JWT", "issueNumber": 212, "url": "https://github.com/acme/webapp/issues/212", "dependsOn": ["T1"] }],
  "dependencies": [{ "childIssue": 212, "parentIssue": 211, "childKey": "T2", "parentKey": "T1" }],
  "manualTasks": [{ "key": "T3", "title": "Deploy Redis deny-list to staging", "reason": "ops" }],
  "cycles": [],
  "skipped": [],
  "errors": []
}
```

Reported:

```
Published to acme/webapp as independent issues:
  #211 Implement JWT validation middleware (starts now)
  #212 Migrate session endpoints to JWT (blocked on #211)
Dependency edge: #212 waits for #211.
Manual task, not published: T3 Deploy Redis deny-list to staging.
```

Had the developer chosen an epic, the preview would also show `mode: "epic"` and `epicBranch: "epic/<pending>"`, and the live response would add an `epicParent` with its number, URL and `epic/<n>` branch.

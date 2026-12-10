# Prompt 0003 — Add Root Monorepo Scripts

**Date:** 2026-12-09  
**Branch:** feature/PFL-17-repository-finalization  
**Status:** Partial

## Original Prompt

Update the root `package.json` scripts to support both applications in the monorepo:

```json
"scripts": {
  "start": "nx serve portfolio-webapp",
  "start:webapp": "nx serve portfolio-webapp",
  "start:api": "nx dev portfolio-api",
  "build": "nx run-many -t build",
  "build:webapp": "nx build portfolio-webapp",
  "build:api": "nx build portfolio-api",
  "test": "nx run-many -t test",
  "test:webapp": "nx test portfolio-webapp",
  "test:api": "nx test portfolio-api"
}
```

- Confirm that each script references a valid Nx target.
- Update the README to reflect the new commands, including the API's database and environment prerequisites.
- Audit CI, deployment configuration, and active documentation for references that depend on the previous frontend-only root scripts. Report any conflicts.
- Preserve historical deployment and rollback instructions.
- Verify the new scripts. Report any verification limitations.

Keep existing application-level scripts, dependencies, Nx project names, and previous changes intact.

Do not modify AWS infrastructure, commit, or push.

## Codex Actions

Updated the root scripts and README with monorepo commands and API prerequisites. Confirmed each script maps to an existing Nx target. Audited CI and deployment instructions: CI and proposed deployment commands use app-local scripts; historical rollback instructions remain unchanged.

## Files Changed

- `package.json`
- `README.md`

## Decisions

Preserved the root package identity, prior metadata/source changes, app-level scripts, dependencies, and Nx project names. Left the historical rollback instruction using the prior root `npm run build` semantics untouched as requested. That historical frontend-only command would invoke both builds if replayed from the current repository root.

## Verification

- Nx target audit confirmed the requested `serve`, `dev`, `build`, and `test` targets exist for their referenced projects.
- `npm.cmd run build` — passed for both applications.
- `npm.cmd test` — frontend passed (8 tests); API build and 12 non-database tests passed, while 7 PostgreSQL-backed tests could not run because Docker is unavailable on PATH.
- `git diff --check` — passed.

## Outcome

Root scripts and README now support both applications. CI and proposed deployment configuration have no conflict because they call app-local scripts. Historical rollback guidance was preserved; its old frontend-only root build command now maps to both project builds. API database tests remain limited by the missing Docker executable.

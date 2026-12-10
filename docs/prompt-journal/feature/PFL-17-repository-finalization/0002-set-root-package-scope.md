# Prompt 0002 — Set Root Package Scope

**Date:** 2026-12-09  
**Branch:** feature/PFL-17-repository-finalization  
**Status:** Completed

## Original Prompt

Change the root package name from `portfolio` to `@portfolio/source` to preserve the original Nx scoped naming convention while reflecting the new repository name.

Update both `package.json` and the corresponding name entries in `package-lock.json`.

Preserve all other changes from the previous prompt. Do not modify dependencies, application package names, or Nx project names.

Verify that the package metadata is consistent and both applications build successfully.

Do not commit or push.

## Codex Actions

Changed the root package name to `@portfolio/source` in `package.json` and both root name fields in `package-lock.json`. Confirmed existing application package names and Nx project names remain unchanged.

## Files Changed

- `package.json`
- `package-lock.json`

## Decisions

Limited package metadata changes to the requested root package name and matching lockfile entries. No dependencies were changed.

## Verification

- Node metadata consistency check confirmed `package.json`, `package-lock.json`, and `package-lock.json`'s root package entry all contain `@portfolio/source`.
- `npx.cmd nx run-many -t build` — passed for `portfolio-webapp` and `portfolio-api` (after an initial sandbox access denial, the elevated retry passed).
- `git diff --check` — passed.

## Outcome

Root package metadata is consistent and both applications build successfully. No commit or push was made.

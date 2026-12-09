# Prompt 0014 — Remediate API Dependencies

**Date:** 2026-12-09  
**Branch:** feature/PFL-17-monorepo-migration  
**Status:** Completed

## Original Prompt

Implement the targeted API dependency remediation identified in Prompt 0013.

Update the following transitive dependencies in `apps/api/package-lock.json` to their compatible patched versions:

- body-parser: 2.2.2 → 2.4.0
- proxy-addr: 2.0.7 → 2.0.8
- path-to-regexp: 8.3.0 → 8.4.0
- qs: 6.15.0 → 6.16.1

Use npm to resolve the updates within the existing dependency ranges. Preserve direct dependency versions and package.json. Minimize unrelated lockfile changes.

Do not use npm audit fix --force, introduce overrides, manually edit lockfile integrity values, or upgrade unrelated dependencies. If the specified versions cannot be resolved within existing dependency ranges, report the blocker before proceeding.

Verify:

- Clean dependency installation with npm ci.
- Installed versions and dependency tree.
- Production dependency audit using npm audit --omit=dev.
- All 19 backend tests.
- Standalone and Nx backend builds.
- Backend Docker image build.

Report the dependency changes, remaining vulnerabilities, and verification results.

Do not modify application code, IP handling, frontend dependencies, existing functionality, or AWS infrastructure.

Record this implementation as Prompt 0014 in the existing prompt journal directory.

Do not commit or push.

## Codex Actions

Resolved the four requested transitive dependency versions through npm lockfile resolution. Confirmed the versions were available in the registry and compatible with the existing Express/router dependency ranges. Used temporary npm package metadata pins only to guide lock generation, removed them, and verified the final `package.json` is unchanged. Retained only compatible dependency updates needed by the patched packages.

## Files Changed

- `apps/api/package-lock.json`

## Decisions

Kept direct dependency declarations and versions unchanged. The final lockfile contains `body-parser` 2.4.0, `proxy-addr` 2.0.8, `path-to-regexp` 8.4.0, and `qs` 6.16.1. Also updated the minimum supporting transitive packages required by those versions: `content-type` 2.1.0 (nested for body-parser and type-is), `iconv-lite` 0.7.3, `type-is` 2.1.0, `side-channel` 1.1.1, and `side-channel-list` 1.0.1. No application code, overrides, frontend dependencies, AWS settings, or npm audit fixes were used.

## Verification

- Node.js 22.13.1 `npm ci` in `apps/api` — passed.
- `npm ls body-parser proxy-addr path-to-regexp qs --all` — passed; all four requested versions are installed at the expected Express/router paths.
- `npm audit --omit=dev` — passed with 0 production vulnerabilities.
- Full `npm audit` — one low severity development-only finding remains: `esbuild` 0.27.3–0.28.0 (Windows development-server arbitrary file read, GHSA-g7r4-m6w7-qqqr). No production findings remain. No audit fix was run.
- `npm test` — all 19 tests passed, including PostgreSQL integration tests using the disposable local Docker test database.
- `npm run build` from `apps/api` — passed.
- `npx nx run portfolio-api:build` — passed.
- Backend Docker image build using the existing Dockerfile and Node.js 22 — passed.
- `git diff --check` — passed; `apps/api/package.json` has no diff.
- An initial accidental root `npm run build` invoked the frontend build and was blocked by sandbox access to a parent directory; it was not the backend verification command. The standalone and Nx API builds both passed.

## Outcome

The requested API production dependency patches are installed through a reproducible lockfile, and the API test, build, audit, and Docker checks passed. The only remaining audit issue is low severity and development-only (`esbuild`). No production vulnerability was reported by the production dependency audit.

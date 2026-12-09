# Prompt 0003 — Isolate Application Dependencies

**Date:** 2026-12-08  
**Branch:** feature/PFL-17-monorepo-migration  
**Status:** Completed

## Original Prompt

Refactor the Nx monorepo to establish a clean, consistent structure with independently buildable frontend and backend applications.

- Move frontend-specific dependencies and development tooling into `apps/webapp/package.json` with its own lockfile.
- Keep only Nx, shared workspace tooling, and orchestration scripts in the root package.json.
- Preserve the backend's independent package.json and lockfile.
- Ensure both applications can be installed, built, and run independently without requiring Nx or root dependencies.
- Update Nx targets, Vite, TypeScript, ESLint, and affected configuration paths accordingly.
- Preserve the existing project names, root npm commands, dependency versions, and frontend build output at `dist/portfolio-webapp` when built through Nx.
- Update the README to reflect the final dependency management and application structure.

Avoid unnecessary configuration duplication, abstractions, dependency upgrades, or architectural complexity.



Preserve all existing application functionality. Do not modify business logic, environment configuration, AWS settings, or repository names.



Verify both standalone and Nx-orchestrated builds, project discovery, and frontend startup. Do not connect to the production database.



Report all changes, architectural decisions, verification results, and outstanding issues. Do not commit or push.

## Codex Actions

- Split the frontend toolchain and runtime dependencies into its own package and lockfile. Reduced the root dependencies to Nx and Prettier.
- Replaced Nx frontend plugin inference with explicit targets that call the app's npm scripts.
- Made the frontend's Vite, TypeScript, and ESLint configuration self-contained. Updated the README with standalone and Nx workflows.

## Files Changed

- Added `apps/webapp/package.json`, `apps/webapp/package-lock.json`, and `apps/webapp/.gitignore`.
- Updated root `package.json`, `package-lock.json`, `nx.json`, `.prettierignore`, and `README.md`.
- Updated `apps/webapp/project.json`, `vite.config.mts`, `tsconfig.json`, and `eslint.config.mjs`.
- Removed the root TypeScript and ESLint configs and the redundant frontend `tsconfig.app.json`.

## Decisions

- Verify builds without starting the backend.
- Use separate npm installs and seed both lockfiles from the existing root lockfile to preserve package versions. Declare `globals` directly at its already locked version for the frontend's ESLint config.
- Use Vite's native asset handling. The deleted Nx Vite plugins supported unused path aliases and a Markdown copy pattern with no matching files.
- Keep output selection at the Nx command boundary. Vite defaults to local `dist`, while Nx passes the original workspace output path. Disable Nx caching for frontend builds so each build uses the app's independently installed toolchain.
- Keep the existing root script names and commands. Use Vitest for frontend tests and allow the current empty suite.
- Use native ESLint plugin configurations with TypeScript, React, hooks, and accessibility rules. Account for the existing React scroll event and report accessibility findings as warnings.

## Verification

- Separate `npm ci` runs passed for the root and both applications. The frontend install printed deprecation notices for existing transitive dependencies.
- Nx discovered `portfolio-webapp` and `portfolio-api`.
- Standalone `npm run build` and Nx builds passed for both apps. API output is `apps/api/dist`. Frontend outputs were `apps/webapp/dist` and `dist/portfolio-webapp`, and all frontend artifacts matched byte-for-byte.
- Root startup on port 4200 and standalone frontend startup on port 4201 passed HTTP checks for HTML, a transformed entry module, styles, and public assets. Stopped both verification servers afterward.
- Root `npm test` exited successfully. Vitest found no test files.
- Vite and Vitest initially hit sandbox read restrictions and passed after approved execution outside the sandbox. Commands used the Windows `npm.cmd` launcher.
- Frontend ESLint passed with 13 warnings, including two surfaced by the standalone accessibility rules. TypeScript reports the existing `AppButton` target prop error in `app-project-card.tsx:53`.
- Compared the split lockfiles with the original and found no new package versions. Git confirmed the backend files and frontend source, assets, and entry HTML are unchanged.
- No API runtime command was executed and no production database connection was made.

## Outcome

- Both applications have independent install, build, and run commands with Nx orchestration at the root. No changes were committed or pushed.

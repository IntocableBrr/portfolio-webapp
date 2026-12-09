# Prompt 0001 — Restructure Frontend Workspace

**Date:** 2026-12-08  
**Branch:** feature/PFL-17-monorepo-migration  
**Status:** Completed

## Original Prompt

Restructure the existing Nx workspace in preparation for a monorepo containing a frontend and backend.

- Move the existing frontend application into `apps/webapp`, including its source files, public assets, application-specific configuration, and entry point.
- Keep workspace-level configuration, dependency management, documentation, and prompt journals at the repository root.
- Update Nx, Vite, TypeScript, ESLint, and any affected paths to accommodate the new structure.
- Preserve the existing project name, npm commands, and production build output at `dist/portfolio-webapp`.
- Use Git moves where appropriate to minimize unnecessary changes.
- Preserve all existing application functionality, styling, assets, and responsive behavior.

Do not import the backend, change dependencies, rename branches, or modify AWS configuration yet.



Verify that `npm run build` succeeds and that `npm run start` serves the application correctly. Report the changes, verification results, and any issues encountered.



Do not commit or push.

## Codex Actions

- Inspected the current branch, clean working tree, and workspace configuration.
- Created this journal before development changes.
- Used `git mv` to relocate the frontend source, public assets, entry point, Nx project configuration, Vite configuration, and application TypeScript configuration into `apps/webapp`.
- Added application TypeScript and ESLint configurations extending the root shared configurations; kept React-specific settings in the application.
- Updated Nx source paths and shared configuration inputs, Vite cache/build paths, and TypeScript references/output paths.
- Documented the workspace layout and preserved commands in the root README.
- Verified build output, development HTTP responses, inferred Nx targets, unchanged application content, and dependency/script preservation.

## Files Changed

- Moved `src/**` to `apps/webapp/src/**` without content changes.
- Moved `public/**` to `apps/webapp/public/**` without content changes.
- Moved `index.html` to `apps/webapp/index.html` without content changes.
- Moved and updated `project.json`, `vite.config.mts`, and `tsconfig.app.json` under `apps/webapp/`.
- Created `apps/webapp/tsconfig.json` and `apps/webapp/eslint.config.mjs`.
- Updated root `tsconfig.json`, `eslint.config.mjs`, `nx.json`, `package.json`, and `README.md`.

## Decisions

- Preserve the branch and existing dependencies, npm scripts, and project name.
- Removed the root package's `nx.includedScripts` marker so Nx no longer selects the root workspace package as the default project. Existing npm script strings remain unchanged and resolve through `nx.json`'s existing default project.
- Preserve `dist/portfolio-webapp` and the existing public asset URLs by making `apps/webapp` the Vite application root.
- Leave the unrelated existing TypeScript button-prop error and ESLint warnings unchanged.
- Do not import a backend, modify AWS configuration, commit, or push.

## Verification

- `npm run build`: PowerShell blocked its `npm.ps1` launcher under the system execution policy. Used the equivalent Windows launcher, `npm.cmd run build`, successfully; Nx ran `portfolio-webapp:build` and generated HTML, CSS, JavaScript, and public assets at `dist/portfolio-webapp`.
- The sandbox blocked the Git index update and Nx/Vite configuration loading. The requested Git moves and build succeeded after approved execution outside the sandbox.
- An initial build after moving files exposed root-package default-project selection. Removing its Nx project marker resolved this issue without changing npm scripts.
- `npm.cmd run start`: succeeded; Vite served `http://localhost:4200` on port 4200.
- HTTP checks returned 200 for the HTML entry, transformed entry/application modules, stylesheet, every public asset, and `/projects` SPA fallback. Confirmed HTML references the entry module and the transformed entry imports the application module.
- All 50 application source/style modules served successfully over HTTP; stopped the verification server afterward.
- Nx project inspection confirmed `portfolio-webapp` has root `apps/webapp`, source root `apps/webapp/src`, the expected build output path, and inferred build, serve, lint, and typecheck targets.
- Git clean-filter hashes matched HEAD for all 59 moved source, public asset, and entry files; all copied production public assets matched their originals byte-for-byte.
- npm scripts, dependency declarations, and dependency lockfile are unchanged.
- ESLint completed with 0 errors and 11 existing warnings.
- TypeScript checking reported TS2322 at `apps/webapp/src/app/components/app-project-card/app-project-card.tsx:53`: `target` is not declared in the button component's props. Repeated checking with the original compiler options reproduced the same error against unchanged application source.
- `git diff --check HEAD`: passed; Git also reported normal LF/CRLF conversion notices.
- No browser-based visual or responsive checks were performed.

## Outcome

- Frontend migration completed, with build and development serving verified. Source, styles, entry content, and assets remain unchanged; documentation and journals remain at the root.
- Existing TypeScript error and 11 lint warnings remain. No backend or AWS changes, dependency changes, commits, or pushes were made.

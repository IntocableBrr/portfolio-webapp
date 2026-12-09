# Prompt 0015 — Remediate Frontend Router and Cleanup

**Date:** 2026-12-09  
**Branch:** feature/PFL-17-monorepo-migration  
**Status:** Completed

## Original Prompt

Address the frontend React Router security findings identified in Prompt 0013 and remove obsolete components from the previous portfolio design.

### React Router

- Keep React Router and the existing BrowserRouter provider for future page routing.
- Apply the latest compatible security fixes within React Router v6.
- Do not migrate to v7.
- Report any remaining vulnerabilities and their applicability to the current application.

### Legacy cleanup

Remove the following obsolete components and page after verifying they are not used by the current application:

- `components/form/form.tsx`
- `components/project-accordion/project-accordion.tsx`
- `components/about/about.tsx`
- `pages/projects/projects.tsx`

Remove their associated styles, barrel exports, imports, and empty directories where applicable. Remove dependencies or assets only if they are exclusively used by these deleted files.

If you identify additional unused components or pages, report them rather than deleting them without approval.

### Requirements

- Preserve all existing functionality, visual appearance, responsive behavior, navigation, section snapping, scrolling, animations, and accessibility.
- Do not redesign or refactor active components.
- Do not upgrade unrelated dependencies or run npm audit fix --force.
- Preserve historical implementations through Git history.

### Verification

- Run the frontend production dependency audit.
- Run all 8 frontend tests, TypeScript checks, ESLint, and standalone and Nx builds.
- Verify desktop and mobile behavior, section navigation, project card interactions, and contact form functionality using the local environment.
- Confirm no broken imports or references remain.

Report deleted files, dependency changes, remaining vulnerabilities, and verification results.

Record this implementation as Prompt 0015 in the existing prompt journal directory.

Do not commit or push.

## Codex Actions

Updated React Router v6 to its latest release, 6.30.6, through npm and removed the four named legacy files plus the project accordion stylesheet. Verified the deleted files had no active references. Kept the existing BrowserRouter provider and made no changes to active component implementation or design.

## Files Changed

- `apps/webapp/package.json`
- `apps/webapp/package-lock.json`
- Deleted `apps/webapp/src/app/components/form/form.tsx`
- Deleted `apps/webapp/src/app/components/project-accordion/project-accordion.tsx`
- Deleted `apps/webapp/src/app/components/project-accordion/project-accordion.module.scss`
- Deleted `apps/webapp/src/app/components/about/about.tsx`
- Deleted `apps/webapp/src/app/pages/projects/projects.tsx`

## Decisions

Kept React Router and BrowserRouter as requested. Set the direct `react-router-dom` version to 6.30.6; npm resolved `react-router` 6.30.6 and `@remix-run/router` 1.23.4. This is the latest v6 release. React Router advisories GHSA-2j2x-hqr9-3h42 and GHSA-jjmj-jmhj-qwj2 are cleared by the v6 patch line.

The production audit still reports two package entries (one moderate, one high) covering four React Router advisories: GHSA-wrjc-x8rr-h8h6 (navigation open redirect), GHSA-337j-9hxr-rhxg (SSR hydration), GHSA-7m2v-44vx-v55w (data/framework redirect), and GHSA-x8j4-g9rr-8j87 (route matching ReDoS). The current app mounts BrowserRouter but defines no Routes/Route, uses no Link/useNavigate, loaders/actions/redirects, or SSR/hydration. The affected APIs are therefore not exercised by the current app. Route matching findings may become applicable if routing is added later. Fixes for the remaining advisories are only in v7.18.x; the user explicitly excluded v7.

No other unused components or pages were identified; current section and shared components have active imports. The named legacy files had no barrel exports to remove. Their code did not reference local assets, and no dependencies or assets were removed.

## Verification

- Node.js 22 `npm ci` in `apps/webapp` — passed; npm's all-dependency install summary reported 30 findings (3 low, 12 moderate, 12 high, 3 critical), including development dependencies.
- `npm ls react-router-dom react-router @remix-run/router --all` — passed at 6.30.6, 6.30.6, and 1.23.4 respectively.
- `npm audit --omit=dev` — reports two React Router vulnerability entries (1 moderate and 1 high) covering the four advisories listed above; applicability assessed in Decisions.
- `npm test` — all 8 frontend tests passed.
- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm run build` from `apps/webapp` — passed.
- `npx nx run portfolio-webapp:build` — passed.
- Initial sandboxed Vitest and Vite preview attempts were blocked when esbuild tried to read the repository parent; both completed when rerun with workspace access.
- Headless Edge against localhost Vite preview: desktop at 1440×900 retained section snap, navigated to Work, showed both project cards, and activated all five external controls with navigation intercepted; all used `noopener noreferrer`, and the page had no horizontal overflow. Mobile at 390×844 showed the menu and all four section choices; selecting Contact closed the menu, reached the section, and had no horizontal overflow. Contact form validation errors and successful submission were verified; `fetch` was stubbed and targeted only the loopback API URL.
- `rg` found no remaining source references to the deleted paths; `git diff --check` passed.

## Outcome

The legacy design files are removed, the existing Router provider remains on the latest v6 release, and all requested tests, static checks, builds, and local desktop/mobile interaction checks passed. Production audit findings remain in React Router v6 because their fixes require v7; their affected APIs are not currently used by this app. No commit or push was made.

# Prompt 0010 — Complete project card design

**Date:** 2026-11-27  
**Branch:** feature/PFL-15-face-lift  
**Status:** Completed

## Original Prompt

Complete the design of the existing reusable `AppProjectCard` component, using the attached screenshot as a reference for the project information area. The screenshot shows a title, description, technology pills, and GitHub/Visit actions. The full prompt's detailed layout, responsive behavior, prop, security, and verification requirements are omitted here for brevity.

Attached file: screenshot reference for the project information area.

## Codex Actions

Added the project title, description, wrapping technology pills, and URL-dependent GitHub and Visit actions. Updated the portfolio project data with title and technologies visible in the supplied screenshot, and reused the GitHub profile URL already present in the work section. Kept the website URL unset because none was available. Added card-scoped sizing styles and retained the original container and media query conditions and image sizing.

## Files Changed

- `src/app/components/app-project-card/app-project-card.tsx`
- `src/app/components/app-project-card/app-project-card.module.scss`
- `src/app/pages/main-page/sections/work-section/work-section.tsx`

## Decisions

- Did not add a Visit URL because no project website URL exists in the supplied project data.
- Render each action independently and render the action container only when at least one URL is set.
- Applied smaller pill, GitHub, and Visit sizing through component-scoped styles so shared component usages are unaffected.

## Verification

- `npm.cmd run build` succeeded; Vite transformed 958 modules and completed the production build.
- `git diff --check` passed (Git only reported line-ending normalization warnings).
- Reviewed the CSS: horizontal and vertical grids use 65fr/35fr tracks, with the original aspect-ratio container query and under-500px media query conditions intact. The image remains at 95% width/height with `object-fit: contain`.
- Reviewed the optional URL conditions for all cases: neither URL gives no actions container; GitHub only, Visit only, or both render the corresponding button(s). A browser-based viewport preview and interactive rendering check were unavailable.

## Outcome

The card now follows the supplied information-area reference, with responsive 65/35 layout tracks and optional external actions. Build passes. The portfolio card displays GitHub using the existing profile URL and omits Visit until a known website URL is provided.

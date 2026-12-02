# Prompt 0011 — Align project actions with title

**Date:** 2026-11-27  
**Branch:** feature/PFL-15-face-lift  
**Status:** Completed

## Original Prompt

Update the layout of the existing `AppProjectCard` component.

Move the GitHub and Visit buttons from below the technologies to the same row as the project title. Keep the title left aligned, actions right aligned, and vertically centered. Keep GitHub first, preserve button sizes, styling, functionality, and conditional rendering, remove spacing left by the prior button placement, and keep the layout responsive without overflow. Preserve all other styling, layout proportions, image scaling, and component behavior. Do not make unrelated changes.

## Codex Actions

Moved the title and existing conditional action group into a shared row. Added right alignment, vertical centering, and title wrapping constraints in the component stylesheet. Left the information column gap and other styles in place, with the prior action-row spacing removed by moving the row.

## Files Changed

- `src/app/components/app-project-card/app-project-card.tsx`
- `src/app/components/app-project-card/app-project-card.module.scss`

## Decisions

- Kept the actions as a non-shrinking group and allowed long titles to wrap within the remaining row width to avoid horizontal overflow.

## Verification

- `git diff --check` passed (Git reported line-ending normalization warnings only).
- Reviewed the row CSS for right alignment, vertical centering, and title wrapping. Existing action order and optional URL conditions are unchanged.
- No build or browser viewport preview was run for this layout-only change.

## Outcome

The title row now places the project title on the left and available actions on the right, centered vertically, with GitHub preceding Visit. Other project card styling and behavior remain as before.

# Prompt 0018 — Constrain Project Card Scrolling

**Date:** 2026-12-06  
**Branch:** feature/PFL-15-face-lift  
**Status:** Completed

## Original Prompt

Update the `AppProjectCard` component so that only the project description and technology pills scroll when the content exceeds the available space.

- Keep the project title and its horizontally aligned action buttons visible and stationary.
- Place the description and technology pills within a shared scrollable content area.
- Only enable scrolling when the content overflows.
- Preserve the existing styling, spacing, card proportions, and responsive behavior across desktop and mobile layouts.

Keep changes localized to the project card component and its styles. Do not modify the scroll-stack behavior or section navigation.

## Codex Actions

Moved the description, technology pills, and existing scroll-stack overflow marker into a shared container below the title and action buttons.

## Files Changed

- `src/app/components/app-project-card/app-project-card.tsx`
- `src/app/components/app-project-card/app-project-card.module.scss`

## Decisions

Kept the existing padding, row spacing, and breakpoints. Let the content area shrink within the card and used automatic vertical overflow so the title row stays visible and content that fits has no scroll range.

## Verification

- The production build passed with `npm.cmd run build`.
- Headless Edge layout checks passed for fitting and overflowing content at desktop and mobile viewport sizes. The checks verified that both content elements moved together while the title and action buttons stayed stationary.
- `git diff --check` passed.
- The standalone TypeScript check reported an existing error in the Visit button because `AppButton` does not declare a `target` prop. The original card passes the same prop.

## Outcome

The project description and technology pills scroll together when they exceed the available space. The title and action buttons stay visible.

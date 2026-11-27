# Prompt 0009 — Extract reusable project card

**Date:** 2026-11-27  
**Branch:** feature/PFL-15-face-lift  
**Status:** Completed

## Original Prompt

Refactor the existing project card prototype in `work-section.tsx` into a reusable component named `AppProjectCard`.

### Component structure

- Create an `app-project-card` folder inside the existing `components` folder containing:
  - `app-project-card.tsx`
  - `app-project-card.module.scss`
  - `index.ts`
- Update the barrel export in the root `components/index.ts`.
- Extract the project card starting from the first `div` inside `AppScrollStackItem` (`projectCardContainer`).
- Keep `AppScrollStack` and `AppScrollStackItem` outside the reusable component so that the project card remains independent of the scrolling mechanism.

### Styling

- Move the following SCSS classes and all their existing properties from `work-section.module.scss` to `app-project-card.module.scss`:
  - `projectCardContainer`
  - `projectImageContainer`
  - `projectImage`
- Replace the description `div` with MUI's `Typography` component using `component="p"`.
- Move all existing inline styles from the description into a new `projectDescription` SCSS class.
- Ensure MUI's default styling does not override the existing description styling.

### Project data

- Define a typed props interface for `AppProjectCard` containing `description`, `imageSrc`, and `imageAlt`.
- Create an array of project objects in `work-section.tsx`, with each object containing a unique `id` and the corresponding project card properties.
- Populate the array with the existing portfolio project data.
- Iterate over the array using `.map()`, rendering an `AppProjectCard` inside an `AppScrollStackItem` for each project.

### Constraints

- This is strictly a refactoring task, not a redesign.
- Preserve the existing layout, spacing, typography, responsive behavior, container queries, media queries, and image scaling.
- Preserve eager image loading.
- Do not modify the existing scroll stack, scroll-snap, or section navigation behavior.
- Do not introduce unnecessary abstractions or make unrelated changes.

### Verification

- Verify that the project builds successfully.
- Verify that the project card maintains its existing appearance and responsive behavior across different viewport sizes and aspect ratios.

## Codex Actions

Extracted the portfolio card into `AppProjectCard`, moved its layout and image styles into its component stylesheet, converted the description to MUI `Typography` with explicit style overrides, and changed `WorkSection` to render project data from an array. The project data retains the existing description and image, and eager image loading is preserved. Scroll stack code and section navigation were left in place.

## Files Changed

- `src/app/components/app-project-card/app-project-card.tsx`
- `src/app/components/app-project-card/app-project-card.module.scss`
- `src/app/components/app-project-card/index.ts`
- `src/app/components/index.ts`
- `src/app/pages/main-page/sections/work-section/work-section.tsx`
- `src/app/pages/main-page/sections/work-section/work-section.module.scss`

## Decisions

- Used the original description inline properties as the `projectDescription` styles and increased selector specificity against MUI's root Typography styles.
- Preserved the existing portrait container query and under-500px media query unchanged in the new component stylesheet.

## Verification

- `npm.cmd run build` succeeded (Vite production build completed).
- `git diff --check` reported no whitespace errors.
- Responsive rendering was checked from the preserved CSS rules: the same container aspect-ratio and viewport-width breakpoints are present. No interactive viewport screenshot review was run.

## Outcome

`AppProjectCard` is reusable and rendered for each project object from `WorkSection`. Build passed. No unresolved implementation issues.

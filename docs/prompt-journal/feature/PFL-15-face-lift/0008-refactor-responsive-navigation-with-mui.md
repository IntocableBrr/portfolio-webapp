# Prompt 0008 — Refactor Responsive Navigation with MUI

**Date:** 2026-11-27  
**Branch:** feature/PFL-15-face-lift  
**Status:** Completed

## Original Prompt

Refactor the responsive navigation implementation in `app-header`.

### Responsive behavior

- Use MUI's `useMediaQuery` hook to detect when the viewport width is below 700px.
- Use React conditional rendering to switch between desktop and mobile navigation instead of using SCSS to hide and display the respective interfaces.
- Continue using SCSS for responsive styling where appropriate.
- Preserve the existing logo alignment and position the hamburger button on the right.

### Hamburger button

- Replace the custom hamburger icon made from span elements with MUI's `MenuIcon` and `IconButton`.
- The hamburger button should consist of three white horizontal lines with no visible border or background in its default state.
- Remove the obsolete CSS associated with the custom hamburger icon.

### Mobile navigation

- Use MUI's `Menu` and `MenuItem` components to implement the dropdown menu, anchored to the hamburger button.
- Leverage MUI's built-in keyboard navigation, focus management, outside-click handling, and Escape key functionality.
- Continue using the existing reusable `AppButton` component with `variant="navigation"` for all navigation options. Compose it with MUI's menu components without nesting interactive elements.
- Keep the navigation buttons vertically stacked and aligned to the left.
- Fix the distorted hexagonal highlight and misaligned text shown in the attached screenshot.
- Remove CSS overrides that interfere with the reusable button's existing design.
- Preserve the existing hexagonal active-state highlight and ensure it correctly surrounds the selected button.
- Keep the menu consistent with the website's existing color scheme.
- Automatically close the menu when a navigation option is selected.

### Constraints

- Preserve the existing desktop header layout, styling, and behavior.
- Preserve active section tracking, smooth scrolling, sticky header behavior, and scroll-snap behavior.
- Remove obsolete code and styles from the previous implementation.
- Avoid unnecessary abstractions, component duplication, and unrelated refactoring.
- Do not introduce additional visual or layout changes beyond the specified requirements.

Attachment: screenshot (no filename supplied), illustrating the stretched active highlight and text alignment in the previous mobile menu.

## Codex Actions

Replaced CSS visibility switching with useMediaQuery and conditional rendering. Replaced the custom hamburger with MUI IconButton and MenuIcon. Added an anchored MUI Menu with MenuItem rendered through AppButton, retaining the existing navigation callback and aria-current highlight. Removed obsolete toggle and full-width button styles. Kept menu items sized to their content and aligned left. Cleared the anchor on selection and desktop resize.

## Files Changed

- `src/app/components/app-header/app-header.tsx`
- `src/app/components/app-header/app-header.module.scss`

## Decisions

Render MenuItem through AppButton to produce one interactive element per navigation option. Use MUI menu dismissal and focus behavior. Disable menu scroll locking to avoid changing page scrolling. Retain content-sized buttons so the existing hexagon geometry is preserved.

## Verification

TypeScript check passed: `npx.cmd tsc --noEmit -p tsconfig.app.json`. The initial `npx` invocation was blocked by PowerShell execution policy; using the CMD launcher succeeded. `git diff --check` passed with line-ending notices only. No browser visual verification or automated tests were run.

## Outcome

Completed the MUI responsive navigation refactor within the header files. Desktop navigation, sticky positioning, and existing navigation callbacks are preserved.

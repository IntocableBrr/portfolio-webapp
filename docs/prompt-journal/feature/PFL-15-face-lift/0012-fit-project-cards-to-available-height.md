# Prompt 0012 — Fit Project Cards to Available Height

**Date:** 2026-12-02  
**Branch:** feature/PFL-15-face-lift  
**Status:** Completed

## Original Prompt

## Objective

Improve the responsive sizing and positioning of the project cards in the My Work section.



Currently, the cards end up stacked in different vertical positions depending on the available viewport height. This is particularly noticeable across mobile browsers with different browser toolbar heights.



I want the cards to take up as much of the available vertical space as possible while maintaining consistent relative sizing, spacing, and stacking positions across different screens and browsers.

## Phase 1: Responsive layout

Review the relationship between `main-page`, `app-header`, `work-section`, `app-scroll-stack`, and `app-project-card`.

- Keep `100dvh` at the application shell level as the foundation for viewport sizing.
- Use Flexbox to automatically account for the actual heights of the main header, My Work section header, Contact me button, and their respective spacing.
- Avoid hardcoding or manually subtracting header heights.
- Make the scroll stack container occupy the remaining vertical space within the My Work section without expanding the section itself.
- Replace viewport-based heights and vertical padding within the scroll stack with container-relative units (`cqh`) where appropriate.
- Make card height, spacing, and padding easy to tweak through centralized CSS variables.
- Ensure the layout responds dynamically to changes in available viewport height, including mobile browser toolbars expanding or collapsing.

Verify the layout before proceeding to the next phase.

## Phase 2: Scroll stack positioning

Review the existing scroll stack animation logic and determine whether any calculations contribute to inconsistent card positioning.

- Make stacking offsets relative to the actual scroll container height where appropriate.
- Review the pinning start and end calculations to ensure the cards maintain their intended positions throughout the scrolling sequence.
- Ensure the card positions and transforms are recalculated when the scroll container changes dimensions, using `ResizeObserver` if appropriate.
- Ensure the last card reaches its intended stacking position before scrolling hands off to the next section.

Only modify the animation logic where necessary to achieve consistent positioning.

## Constraints

- Preserve the existing section scroll-snap behavior.
- Preserve Lenis scrolling and the existing scroll handoff between sections.
- Preserve the existing project card design, responsive horizontal and vertical layouts, 65/35 split, and screenshot aspect ratio.
- Preserve the existing header, section header, and Contact me button styling.
- Do not change the existing horizontal sizing or alignment.
- Do not introduce unnecessary components, dependencies, or architectural changes.
- The My Work section must remain within the available screen space.

## Verification

Test the implementation across different desktop and mobile viewport dimensions, including viewports with identical widths but different heights.



Verify that:

- The scroll stack dynamically occupies the remaining available vertical space.
- Cards maintain consistent relative sizing and stacking positions.
- Cards do not overflow or become unintentionally clipped.
- The layout adjusts correctly when the viewport height changes without requiring a page refresh.
- Section navigation, scroll snapping, and scroll handoff continue to work.

Run the build and summarize the changes made, the cause of the original inconsistency, and which CSS variables I can adjust to fine-tune the card sizing and positioning.

## Codex Actions

Traced the shell, headers, work section, stack, and project card layout. Implemented and verified the flex sizing before updating the pinning calculations. Then tested the built app with wheel and touch input and resized it while the stack was open.

## Files Changed

- `src/app/pages/main-page/sections/work-section/work-section.module.scss`
- `src/app/components/app-scroll-stack/app-scroll-stack.css`
- `src/app/components/app-scroll-stack/app-scroll-stack.tsx`
- `src/app/components/app-project-card/app-project-card.module.scss`
- `src/app/components/app-project-card/app-project-card.tsx`

## Decisions

Kept the shell at `100dvh` and let the stack fill the space left by the heading and Contact me button. Centralized the stack sizing, spacing, and pin positions in CSS variables based on the stack height. Preserved the 65/35 card layout and screenshot aspect ratio. The information panel scrolls on unusually short screens so its content stays reachable.

Pinned the cards through the real scroll limit. Added a resize observer to preserve progress and refresh Lenis dimensions and card transforms. Contained animation overflow so temporary transforms cannot change the scroll limit during a resize.

## Verification

- `npm run build` passed. The sandbox initially blocked Nx from loading the Vite configuration. The build succeeded outside the sandbox.
- Chromium and WebKit passed layout and pinning checks at 1440×1000, 1440×700, 768×800, 600×1024, 390×844, 390×664, 375×530, 320×568, 320×480, and 844×390. Checks covered the available height, 65/35 split, screenshot fit, card gaps, mid-stack pinning, and final card fit.
- Both engines passed live resize checks at the middle and end of the stack, desktop and mobile navigation, section snapping, wheel handoff in both directions, and scrolling within the information panel on a short screen. Chromium also passed emulated mobile touch scrolling and forward handoff after a live height change.
- Firefox could not start in the local headless environment. Mobile height changes were emulated.
- `git diff --check` passed. Standalone TypeScript checking reported a pre-existing error for the `target` prop on the project card's Visit button.

## Outcome

My Work fills one section scrollport. The cards use the available stack height and reach their final pinned positions before the next section takes over.

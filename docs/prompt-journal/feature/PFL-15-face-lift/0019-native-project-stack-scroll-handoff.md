# Prompt 0019 — Native Project Stack Scroll Handoff

**Date:** 2026-12-06  
**Branch:** feature/PFL-15-face-lift  
**Status:** Completed

## Original Prompt

Implement the native scroll handoff approach recommended in your inspection.



Replace the explicit section navigation at the project card stack boundaries with a handoff to the existing page-level native scrolling and scroll-snapping mechanism.



Requirements:

- At either end of the project card stack, allow intentional outward scrolling to reach the page scroller.
- On touchscreens, match the existing section-dragging behavior, allowing the adjacent section to become partially visible and snap back if the user releases before committing to the transition.
- Preserve the existing scrolling behavior between project cards.
- Preserve internal project card content scrolling, including the stationary title and actions.
- Prevent residual input or momentum from scrolling within a card or navigating between cards from accidentally initiating a section transition.
- Support both directions and touch, mouse wheel, and trackpad input.

Reuse the existing native section-snapping functionality rather than introducing a separate snapping mechanism.



Review and remove any boundary thresholds, callbacks, momentum absorbers, or overscroll restrictions that are no longer necessary, provided they are not needed elsewhere.



Keep changes focused on this behavior. Preserve existing styling, responsive layouts, accessibility, and navigation functionality.



Verify the implementation and report any input behaviors that could not be reliably tested.

## Codex Actions

Removed the Work section's direct navigation from the stack boundaries. Let a fresh outward gesture chain to the native page scroller when neither the targeted project content nor the stack can scroll farther.

## Files Changed

- `src/app/components/app-scroll-stack/app-scroll-stack.tsx`
- `src/app/components/app-scroll-stack/app-scroll-stack.css`
- `src/app/pages/main-page/sections/work-section/work-section.tsx`

## Decisions

Kept Lenis for scrolling between cards and used the existing CSS snap targets for section transitions. Removed the distance threshold and window-level wheel absorber. Kept the 180 ms wheel idle interval to distinguish a fresh wheel burst from momentum that started inside the card or stack. Applied vertical containment during native card touch scrolling and cleared it after scrolling settled.

## Verification

- The production build and `git diff --check` passed.
- Headless Edge passed 24 browser-generated input checks. They covered both stack boundaries, touch previews and snap-back, committed transitions, residual input, content scrolling with a stationary title, switching between touch and wheel, desktop and mobile navigation, and the Work section's Contact button.
- The standalone TypeScript check reported the existing Visit button error for the `target` prop on `AppButton`.
- Physical touchscreen and trackpad momentum and cross-browser behavior were outside the verification environment.

## Outcome

Intentional outward gestures at either stack boundary use the page's native scroll snapping. Gestures that begin by scrolling the cards or content stay within the stack.

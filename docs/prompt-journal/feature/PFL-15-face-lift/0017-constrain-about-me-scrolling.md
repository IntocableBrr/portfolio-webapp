# Prompt 0017 — Constrain About Me Scrolling

**Date:** 2026-12-05  
**Branch:** feature/PFL-15-face-lift  
**Status:** Completed

## Original Prompt

Make the following adjustments while preserving the current About Me visual design.



**Layout and scrolling**

- Revert the changes made to the active section detection logic in `main-page.tsx`, restoring the original implementation.
- Keep the About Me section constrained to the available viewport space, consistent with the other sections.
- Make only the paragraphs container scrollable when its content exceeds the available space. The title and portrait should remain stationary on both desktop and mobile.
- Determine the available space dynamically, accounting for the header, title, portrait, spacing, and viewport dimensions. Avoid hardcoded height calculations.
- Preserve scroll snapping and allow scrolling to transition naturally to the previous or next section when reaching the beginning or end of the paragraphs container.

**Unexpected white outline**



After scrolling within the About Me section in mobile view and closing browser Developer Tools, a white outline appears around the section. It disappears after pressing Tab.



I performed two console tests:

- `document.activeElement` returned `section#about`, with `focusVisible: false`, no outline, no border, and no box shadow.
- Calling `document.activeElement.blur()` prevented the white outline from appearing.

Investigate the existing section focus management, including programmatic focus and `tabIndex` usage. Identify and fix the root cause consistently across all sections.



Do not globally disable focus outlines or use `.blur()` as a workaround. Preserve keyboard accessibility.



**Scope and verification**



Keep layout and scrolling changes scoped to the About Me section. Only modify shared components or navigation logic where necessary to resolve the focus issue or restore the original active section detection logic.



Verify the behavior across desktop and mobile resolutions, including switching between them. Explain the root cause of the white outline and any changes made outside the About Me section.

## Codex Actions

Restored the original active-section detection in `main-page.tsx` and verified it matches HEAD. Constrained About Me to the main scrollport and made the biography its only internal scroll area. Audited section markup and navigation for section focus calls and tab stops.

## Files Changed

- `src/app/pages/main-page/main-page.tsx` (restored the original implementation)
- `src/app/pages/main-page/sections/about-section/about-section.tsx`
- `src/app/pages/main-page/sections/about-section/about-section.module.scss`

## Decisions

Used grid to allocate the available scrollport height and kept browser scroll chaining enabled. Removed the tab stop and white focus style from the About Me wrapper, the only section wrapper that had them. Kept a named, keyboard-focusable biography region with its own focus indicator. Site navigation scrolls to sections, and the audit found no application-level calls that focus a section.

## Verification

- Production build, Prettier, and `git diff --check` passed. `main-page.tsx` matched the original file in HEAD.
- Headless Edge passed at 1680×936, 1024×460, 700×500, 600×1250, 390×844, 390×620, 320×480, 667×375, and 320×300. It verified stationary title and portrait, biography overflow, wheel and touch handoff at both ends, and keyboard scrolling with visible focus.
- About Me stayed snapped through live switches to 1440×900, 390×620, and 390×844. The check verified that section wrappers lack tab stops and no section outline appears during those switches. The visible Developer Tools close sequence was outside headless verification.

## Outcome

About Me occupies one snap position and the biography handles overflow within it. The keyboard focus indicator belongs to the biography region. The original active-section calculation is restored.

# Prompt 0013 — Implement Contact Section

**Date:** 2026-12-04  
**Branch:** feature/PFL-15-face-lift  
**Status:** Completed

## Original Prompt

Implement the Contact section based on the attached desktop and mobile design mockup, following the project's existing structure, styling patterns, and naming conventions.

### Reusable AppCard component

- Create a new reusable `AppCard` component in its own `app-card` directory with its own SCSS module and barrel export.
- Accept `children` and an optional `className`.
- Replicate the visual styling of `AppScrollStackItem`, including its background gradient, border radius, and box shadow.
- Do not inherit any scroll-stack-specific sizing, animation, transformation, or functionality.
- Keep `AppCard` completely independent. Do not modify, refactor, or extract shared styles from `AppScrollStack` or `AppScrollStackItem`.

### Contact section design

- Replace the existing Contact section placeholder with the attached design using the new `AppCard` component.
- Use a horizontal layout on desktop and a vertically stacked layout on mobile, as shown in the mockup.
- Do not include a separate section title, decorative hexagons, or divider lines.
- Use the following exact heading and body copy:

  **Good work starts with a conversation.**

  Have a project, opportunity, or question? Let's discuss it.
- Implement LinkedIn and email as white, icon-only buttons placed horizontally next to each other, without surrounding borders, backgrounds, or hexagon shapes. Reference the existing GitHub icon button in the My Work section.
- Use the same border color for the form fields as the existing `AppButton` secondary variant.
- Use the existing `AppButton` primary variant for the Send button. Keep it compact and centered beneath the form.

### Functionality

- Implement the LinkedIn and email buttons with the same functionality as those in the old `contact-me` component.
- Implement a new contact form with the same fields, validation, backend endpoint, request payload, limiters, and submission behavior as the existing form.
- Use the old `contact-me` component strictly as a functional reference, not a visual reference.
- Leave the old `contact-me` component untouched.

### Layout and responsiveness

- Preserve the existing scroll-snap behavior across all four sections.
- The Contact section must occupy the full available screen height, accounting for the existing header.
- Use dynamic sizing that adapts to the available width and height, including mobile browser viewport changes.
- Ensure all content and form controls remain accessible on smaller screens and when the mobile keyboard is open without breaking scroll-snap behavior.
- Reuse existing reusable components wherever appropriate.

### Constraints and verification

- Do not modify the design or functionality of Hero, My Work, or About Me.
- Avoid unnecessary refactoring or introducing dependencies.
- Verify the Contact section across desktop, tablet, and mobile resolutions.
- Verify that the existing sections and scroll-snap behavior remain unaffected.
- Run the relevant build and tests.

Attachment: Desktop and mobile Contact section mockup (filename unavailable).

## Codex Actions

Created the reusable `AppCard` and replaced the Contact placeholder with the mockup's introduction, icon links, and form. Matched the legacy form's contact destinations, validation rules, request, loading state, and dismissible response messages.

## Files Changed

- `src/app/components/app-card/app-card.tsx`
- `src/app/components/app-card/app-card.module.scss`
- `src/app/components/app-card/index.ts`
- `src/app/components/index.ts`
- `src/app/pages/main-page/sections/contact-section/contact-section.tsx`
- `src/app/pages/main-page/sections/contact-section/contact-section.module.scss`
- `src/app/pages/main-page/sections/contact-section/contact-form.tsx`

## Decisions

- Used the existing secondary `AppButton` outline color for the fields and the primary `AppButton` for Send.
- Let Contact grow inside the existing snap scroller when content needs more height. Added bottom space to Contact when the keyboard reduces the visual viewport independently of the layout viewport.
- Applied the existing field validation on submit as well as on blur so a short message cannot slip through before blur. The legacy source defines no additional client-side length or rate limits beyond the required fields, validation rules, and in-flight submission guard.

## Verification

- `npm.cmd run build` passed. Prettier and `git diff --check` passed for the source changes.
- Headless Edge checks passed at 1440×900, 820×1180, 390×844, 320×480, and 844×390. Verified navigation to all four snap points, layout direction, available section height, field styling, link destinations, and Send button visibility on focus.
- Browser checks covered required fields, invalid email and short messages, the exact POST payload, the in-flight submission guard, a mocked 429 response, retry, and the success reset. Keyboard coverage used a simulated visual viewport inset and an emulated layout viewport resize.
- `npm.cmd test` could not run because Nx has no `portfolio-webapp:test` target. The standalone TypeScript check reported the pre-existing `AppProjectCard` use of the unsupported `target` prop on `AppButton`.

## Outcome

Contact is implemented and verified in the production build. The legacy form, existing sections, and scroll-stack source retain their pre-task contents. Browser verification used mocked backend responses and keyboard viewport emulation.

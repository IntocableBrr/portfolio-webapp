# Prompt 0014 — Fix Contact Autofill Styling

**Date:** 2026-12-04  
**Branch:** feature/PFL-15-face-lift  
**Status:** Completed

## Original Prompt

Fix the browser autofill styling in the Contact section form.



When selecting a saved name or email from the browser's autofill suggestions, the input receives a light background and dark text that persist even after losing focus.

- Override the browser's autofill styling so autofilled inputs retain the same background and text colors as manually filled inputs.
- Preserve the existing border colors, label styling, focus states, and validation states.
- Scope the fix to the Contact section form.
- Do not disable autocomplete or browser autofill functionality.
- Do not modify the form's functionality, layout, or any unrelated components.

Verify the styling before, during, and after autofill selection, including when the input loses focus.

## Codex Actions

Added an autofill style to the outlined inputs in the Contact form.

## Files Changed

- `src/app/pages/main-page/sections/contact-section/contact-section.module.scss`

## Decisions

Used the existing field background color for an inset shadow over the browser's autofill background. Set text and caret colors on enabled autofilled inputs. The rule covers both the standard and WebKit autofill selectors and leaves the MUI outline and label rules intact.

## Verification

- Production build, Prettier, and `git diff --check` passed.
- In headless Edge, checked empty inputs, the focused autofill styling with a forced browser pseudo-state, and both name and email filled by Edge's native autofill engine using a test profile. Checked the displayed background pixels, computed text colors, outline colors, and floating labels with focus and after blur.
- Removing the rule in the browser reproduced the light autofill background. Editing the saved email to an invalid value restored the manual input state and showed the existing validation colors and message.

## Outcome

Contact autofill uses the dark field background and white text while focused and after blur. Autocomplete attributes and form behavior were preserved. Headless Edge simulated the suggestion preview state and used the native engine to commit the autofill values.

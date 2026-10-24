# Project instructions

## Component test page

- After adding or changing a UI component, prop, variant, interaction, or responsive behavior, update `src/routes/gallery/+page.svelte` in the same change.
- Add a focused example that visibly exercises the new behavior so the test page remains a complete component gallery and manual regression page.
- Edit the existing test page in place. Do not delete and recreate it.
- Keep examples concise and reuse the test page's existing sections, styles, and components when practical.

## Before implementing

- Read the relevant code before editing. Find the closest existing implementation of similar behavior and follow its structure and conventions.
- Before adding a component, helper, dependency, or CSS pattern, check whether the project already provides one. Prefer extending or composing existing pieces over creating a parallel solution.
- Match nearby naming, file organization, component APIs, styling, and error handling. Use existing shared tokens and utilities where appropriate.
- Keep exploration proportional: inspect the relevant implementation, its callers, and representative examples—not the entire repository.
- If an existing pattern doesn't fit, explain the concrete mismatch before introducing a different approach.
- In your completion summary, briefly name the existing files or patterns you followed, and explain any intentional departure.

# Style Guide

- Use [MOIST](https://medium.com/@slavik57/why-should-you-write-moist-code-8d127e2c0075) principle whenever possible.

  > The MOIST principle (Modularize Only If Something Tangible) is a balanced approach between WET (Write Everything Twice) and DRY (Don’t Repeat Yourself).
  >
  > WET code creates duplication, extra testing, and bugs spread across multiple places.
  > Overly DRY code often leads to premature abstraction, wasted time, complex or inconvenient APIs, and frequent refactoring.
  >
  > MOIST suggests allowing repetition until clear patterns naturally emerge. Only then should code be modularized—when there are multiple real use cases, a clear API, and a meaningful component name. This avoids unnecessary complexity while still reaping the benefits of reuse.

- Only create Type files for components that involve both typescript filse and svelte files.
- Code should be simple and easy to read
- Use tabs for indentation
- Use camelCase for naming variables, functions, and classes
- Use PascalCase for naming components
- Use kebab-case for naming files
- Design for the current use cases; reuse existing pieces and avoid speculative flexibility.
- Keep components focused; split them when it creates a meaningful boundary, not merely to reduce file length.
  - If you start repeating yourself a lot, consider using components .\_.
- Create seperate container components if its contents may vary a lot in size and form
  - For example Popovers could have anything in them so we use a Popover element with <slot></slot>.

## CSS

- Use the [BEM](https://en.bem.info/methodology/quick-start/) methodology for naming classes.
- Don't use tailwind css
- Keep your styles accessible
- idk how to put this but use DRY code but for css. for example instead of creating dark variants of every "success" "warning" "error" button, just use a Darkness filter.

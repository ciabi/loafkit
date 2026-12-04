# Project instructions

## Project context and handoffs

- In a fresh chat, read [PROJECT-HANDOFF.md](PROJECT-HANDOFF.md) for current context, [DESIGN.md](DESIGN.md) for visual direction and inspirations, and [DOCUMENTATION.md](DOCUMENTATION.md) for voice and writing. The handoff is a snapshot, not authorization to resume old tasks.
- Keep Loafkit-specific preferences, decisions and work status in the appropriate project Markdown file, not Mnemosyne. Update the existing guide when it owns the subject; use the handoff for temporary state and unresolved work.
- Keep delegated work focused: give a short goal, scope and acceptance criteria, and reuse established tools or sessions where suitable. Let the worker inspect the relevant code instead of duplicating its investigation or rebuilding orchestration for routine work. Preserve existing tool configuration and permission boundaries.
- Brainstorming is discussion, not permission to implement. Don't start a design process, edit files or launch a worker when the user is only bouncing ideas around.
- Respect explicit code-only instructions: edits and source/diff review only, with no tests, lint/type checks, browser checks, servers, builds or packaging. State the verification limit honestly; this is not a permanent exemption for other tasks.
- A code-change request does not authorize commits, pushes, tags, publication or deployment. Preserve unrelated and concurrent work.

## Component test page

- After adding or changing a UI component, prop, variant, interaction, or responsive behavior, update `src/routes/gallery/+page.svelte` in the same change.
- Add a focused example that visibly exercises the new behavior so the test page remains a complete component gallery and manual regression page.
- Edit the existing test page in place. Do not delete and recreate it.
- Keep examples concise and reuse the test page's existing sections, styles, and components when practical.

## Before implementing

- Read the relevant code before editing. Find the closest existing implementation of similar behavior and follow its structure and conventions.
- Before adding a component, helper, dependency, or CSS pattern, check whether the project already provides one. Prefer extending or composing existing pieces over creating a parallel solution.
- Follow the public prop naming conventions in `COMPONENTS.md`; preserve native HTML semantics and domain-specific names.
- Match nearby naming, file organization, component APIs, styling, and error handling. Use existing shared tokens and utilities where appropriate.
- Keep exploration proportional: inspect the relevant implementation, its callers, and representative examples—not the entire repository.
- If an existing pattern doesn't fit, explain the concrete mismatch before introducing a different approach.
- In your completion summary, briefly name the existing files or patterns you followed, and explain any intentional departure.

## Writing and docs

- Before any docs, README, API/reference or user-visible example-copy work, read [DOCUMENTATION.md](DOCUMENTATION.md). It is the canonical practical recipe for documentation structure, voice, examples, shared reference presentation and verification.
- Use `write-as-wheatwhole` as the default voice guide for prose, including explanations, READMEs, docs and release notes. Use `technical-docs-writing` for documentation structure and completeness, not to override the personal voice. Follow an explicitly requested task-specific voice when one is supplied.
- Ground claims in the current implementation and public exports. Report implementation/documentation mismatches rather than silently changing the library during a writing task.
- Use a configured code graph for targeted navigation when available, then verify the relevant source. A local graph installation isn't required for every contributor.
- Preserve executable identifiers and their casing. Lowercase prose never authorizes lowercasing code or API names.
- A fresh rewrite means newly explaining and organizing the material, not just replacing a few sentences. Review representative prose early; changed files, syntax checks and voice scores alone don't establish that the requested rewrite is complete.
- Keep content-only work separate from redesigns and API changes.

## UI decision framework

- Start with the user's task and the approved design direction in `DESIGN.md`, including its inspirations. Preserve intentional hierarchy, density, personality, and delight; simplicity is not a requirement to make everything visually minimal.
- Find the closest working Loafkit composition and check the actual component APIs. Reuse components for the behavior they provide, not just their appearance. Existing patterns support the design direction rather than limit it; explain the concrete reason when a different approach fits better.
- Treat existing styles as a foundation, not a limit. Proactively use CSS to adapt an element's size, shape, layout, emphasis or imagery when that makes its purpose clearer or its interaction more intuitive. Preserve semantics, accessibility, theme coherence and component contracts; consistency doesn't require every use of an element to look identical.
- Keep contextual styling with the composition and shared defaults with the component. Use existing styling hooks and tokens where appropriate. Avoid copying default declarations or piling on compensating overrides; custom styling should serve a clear purpose, not be restricted to layout alone.
- Give visible elements a useful purpose, whether functional or expressive. Consolidate repeated information when doing so remains clear. Let the task determine the composition rather than treating a particular control arrangement or level of density as universally correct.
- Treat examples as illustrations of a principle, not required patterns or an exhaustive list of acceptable designs, unless the user explicitly requests them.
- Provide accessible names and sufficient visible cues for controls. Use surrounding context where it clearly identifies their purpose; add labels, instructions, and feedback to resolve actual uncertainty rather than narrate obvious interactions. An accessible name alone does not guarantee enough context for sighted users. Preserve keyboard behavior, focus visibility, and usable targets when making layouts compact.
- Explicit task requirements, component contracts, and accessibility requirements remain binding. This framework guides judgment; it does not replace them or authorize unrelated redesigns.

### Design review

- For repeated UI patterns, review one representative rendered composition before extending it across variants. Check that it follows the intended design direction, uses existing components appropriately, avoids duplicated information and styling, and lets the user complete the task clearly and efficiently.
- Review the result as a whole, not just a checklist of included controls. Passing functional tests or importing the right component does not establish good composition. Keep verification proportional to the change; do not turn this review into a full-site audit.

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
- Separate reusable container behavior from variable content when it creates a useful composition API. Follow the project's supported content-composition patterns rather than prescribing a particular component or markup example.

## CSS

- Use the [BEM](https://en.bem.info/methodology/quick-start/) methodology for naming classes.
- Don't use tailwind css
- Keep your styles accessible
- Reuse semantic color tokens for light and dark flavors. Keep foregrounds paired with their backgrounds and use explicit overrides where needed; see `DESIGN.md`.

---
name: Loafkit UI
description: Flavor-driven, approachable Svelte components
colors:
  surface: '#ffffff'
  surface-secondary: '#eaeef5'
  text: '#282828'
  accent: '#4273fa'
  accent-secondary: '#455fa8'
typography:
  body:
    fontFamily: 'Bricolage Grotesque, system-ui, sans-serif'
    fontSize: '1rem'
    lineHeight: 1.6
  code:
    fontFamily: 'Fira Mono, ui-monospace, monospace'
rounded:
  sm: '8px'
  md: '12px'
  lg: '24px'
spacing:
  sm: '6px'
  md: '12px'
  lg: '24px'
---

## Overview

Loafkit's existing component system provides the visual foundation. The frontmatter colors are reference values for the rain palette. The site currently initializes `skypiea` as its default flavor; registered flavors replace semantic colors across the app.

## Creative Direction and Inspirations

Loafkit should feel cozy, creative and playful, with some retro and indie-web character. Keep useful density, expressive artwork, clear typography and interactions that feel considered. Don't flatten that into a generic corporate dashboard or assume that simpler always means more minimal.

The user's reference sites inform different parts of that direction:

- `folk.com/dashboard`: cozy, creative, playful UI. Don't copy its iOS-inspired heavier shadows and gradients.
- `cobalt.tools`: typography, spacing, sizing and efficient design, with an indie-web feel.
- meow: the same typography, spacing, efficiency and retro/indie-web reference. The original note spells its address `meow.camea`; confirm the address before treating it as a working URL rather than silently correcting it.
- `ui.shadcn.com`: stable, well-implemented component-library features, not a replacement visual identity.
- `heyclicky.com`: creative, playful UI.
- [Purpl](https://tinyantproductions.com/purpl): creative, playful UI.

Adapt the useful principles, not whole layouts or another system's palette and controls. Build on Loafkit's components, artwork and flavor tokens while giving each composition a presentation suited to its purpose. Copy follows [DOCUMENTATION.md](DOCUMENTATION.md): plain, conversational, mostly lowercase prose, with personality from useful details rather than forced jokes or marketing filler.

## Colors

Use `--loaf-surface`, `--loaf-surface-secondary`, `--loaf-text`, `--loaf-text-on-accent`, and the accent/status/navigation tokens. Do not introduce page palettes. Draft preview variables belong to its isolated document. Light/dark treatments use `data-flavor-type`.

For supported accent and status controls, CSS chooses white below local OKLCH lightness `0.7` and black at or above it. Explicit foreground tokens such as `--loaf-text-on-accent` override that choice; Tags uses its own `textColor` override. Browsers without relative-color support fall back to the flavor text color. This is a readability heuristic, not a WCAG contrast guarantee, so check the actual foreground and background pair.

## Typography

Bricolage Grotesque is the existing text voice; Fira Mono is for code. Short UI headings have compact line heights and no prose heading decoration. Documentation retains its reading styles. Home's display heading uses `clamp(2.75rem, 5.8vw, 5.5rem)` with a 1.04 line height.

## Layout

Home has an open hero and a showcase of two independent vertical stacks, collapsing to one column at 46rem. Workshop settings sit left of the live preview, stacking below 45rem. Native dialogs use bounded scrolling content with persistent controls; code scrolls horizontally inside its own panel.

Home introduces Loafkit through compact, interactive compositions. Docs teach current usage and composition. Gallery compares capabilities and variants and provides manual interaction regression coverage. Try it out offers fuller workflows with settings and an isolated live draft preview. Keep the cozy personality without outdated interactions; simplifying a composition shouldn't remove useful feedback, detail, hints or recovery such as Undo.

## Elevation & Depth

Reuse the existing small, medium and large soft shadow tokens and Card variants. Default light shadows use `rgb(20 24 32 / 0.12)`; dark shadows use `rgb(0 0 0 / 0.32)`. Ghost Card remains transparent with a dashed outline mixing 28% foreground, giving quieter hierarchy on light and dark surfaces.

## Shapes

Use the existing radius tokens and control treatments as defaults, not a requirement that every element have the same silhouette or scale. Adapt shapes and sizing where the interaction benefits, keeping the result coherent with Loafkit. Preserve reduced-motion behavior.

## Components

Compose the library's actual components and public contracts rather than treating a fixed component list as a recipe. Reuse existing behavior, and use purposeful CSS to make an element's presentation fit its role. Styling can change its scale, shape, arrangement or visual treatment without changing its semantics. Concrete site examples can be reused between discovery and preview. App artwork is registered by the app, not automatically supplied to package consumers.

### Composed Examples

- Keep examples focused but substantial enough to communicate a coherent use case. Choose controls, content and feedback that work together for that task rather than filling a card with an isolated widget.
- Demonstrate varied, credible workflows. Let the scenario determine the composition instead of repeating a fixed template or restricting examples to one domain.
- Don't substitute bare HTML controls or homemade labels when a Loafkit component provides that behavior.
- Check actual component APIs before composing them. Importing a component isn't enough if its props, labels, validation or interaction are wrong.
- Compact variants should prioritize the core workflow. Remove redundancy and secondary content before meaningful capabilities, and keep validation and feedback consistent with what's visible. Preserve other variants unless the task includes them.
- Keep examples appropriate to their surface and audience. Adding an example in one place doesn't require registering it in every interactive tool.
- Demo feedback should match what the implementation does. Make simulated behavior clear without implying real-world actions that haven't happened.

## Do's and Don'ts

- Do preserve flavor semantics and app-owned artwork.
- Do distinguish real site navigation and setup actions from simulated example interactions.
- Do keep generated setup tied to the same draft as the preview.
- Don't apply playground draft variables to the site's root or persisted flavor store.
- Don't import another library's palette or component system.

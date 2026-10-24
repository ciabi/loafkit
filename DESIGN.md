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

Loafkit's existing component system owns the visual language. These values describe the default rain palette; registered flavors replace semantic colors across the whole app. Discovery uses realistic component compositions, while the workshop keeps settings and preview distinct.

## Colors

Use `--loaf-surface`, `--loaf-surface-secondary`, `--loaf-text`, `--loaf-text-on-accent`, and the accent/status/navigation tokens. Do not introduce page palettes. Draft preview variables belong to its isolated document. Light/dark treatments use `data-flavor-type`.

## Typography

Bricolage Grotesque is the existing text voice; Fira Mono is for code. Short UI headings have compact line heights and no prose heading decoration. Documentation retains its reading styles. Home's display heading uses `clamp(2.75rem, 5.8vw, 5.5rem)` with a 1.04 line height.

## Layout

Discovery has an open hero and a twelve-column showcase with varied proportions, collapsing to one column at 46rem. Workshop settings sit left of the live preview, stacking below 45rem. Native dialogs use bounded scrolling content with persistent controls; code scrolls horizontally inside its own panel.

## Elevation & Depth

Reuse the existing small, medium and large soft shadow tokens and Card variants. Default light shadows use `rgb(20 24 32 / 0.12)`; dark shadows use `rgb(0 0 0 / 0.32)`. Ghost Card remains transparent with a dashed outline mixing 28% foreground, giving quieter hierarchy on light and dark surfaces.

## Shapes

Keep the existing 8px, 12px and 24px radii and rounded control treatments. Dialog shapes and motion come from DialogContainer. Reduced-motion behavior remains supported.

## Components

Compose actual Card, Field family, Input, Selector, Toggle, Switcher, Tags, Emoticon, PickerDialogView and DialogContainer APIs. Concrete site examples can be reused between discovery and preview. App artwork is registered by the app, not automatically supplied to package consumers.

## Do's and Don'ts

- Do preserve flavor semantics and app-owned artwork.
- Do keep navigation and installation actions outside showcase examples.
- Do keep generated setup tied to the same draft as the preview.
- Don't apply playground draft variables to the site's root or persisted flavor store.
- Don't import another library's palette or component system.

---
name: Loafkit UI
description: Flavor-driven, approachable Svelte components

typography:
  body:
    fontFamily: 'Bricolage Grotesque, system-ui, sans-serif'
    fontSize: '1rem'
    lineHeight: 1.6
  code:
    fontFamily: 'Fira Mono, ui-monospace, monospace'
---

## Overview

Loafkit is cozy, creative and playful, with some retro and indie-web character. Expressive artwork, approachable typography, rounded controls and soft surface depth give it warmth. Useful density and clear interactions keep that character practical rather than decorative.

Personality comes from the interface and its informal writing, not repeated slogans or a fixed set of themed scenarios. Plain labels are welcome. Copy is conversational and mostly lowercase, while proper names and technical identifiers keep their spelling.

The component system and semantic flavors provide a shared foundation, not a single layout recipe. Compositions can vary in scale, density and emphasis without losing that identity. Simplicity means removing friction and redundancy, not flattening every interface into a minimal corporate dashboard.

**Key characteristics:**

- flavor-driven color with clear visual hierarchy
- expressive artwork and readable, approachable type
- rounded forms and soft, purposeful depth
- varied compositions with useful detail and complete interactions
- comfortable density that preserves useful information and clear choices

### Design references

Folk and Cobalt are the primary UX references as well as visual inspirations. Their influence concerns how an interface introduces a task, makes choices understandable and keeps the next action clear, not just its appearance.

- **[Folk](https://folk.com/dashboard):** a primary UX reference for comfortable density, approachable discovery and clear entry actions. Summaries retain meaningful labels, status and context; categories, search and curated collections offer distinct ways to browse. Readable item descriptions and reversible previews support a decision before adding anything. Navigation keeps the current area recognizable as the presentation changes. Its playful hierarchy and expressive headings matter too; its heavier iOS-inspired shadows and gradients are not part of Loafkit's identity.[1][7][10]
- **Cobalt:** a short primary workflow, related modes beside the input they affect, and advanced settings separated into understandable categories. Supporting text explains consequential choices close to their controls. Compact navigation and a clear current location keep the same task recognizable at different sizes.[2][8]
- **meow.camera:** efficient browsing tied to a selected detail view. Search and filtering support discovery, while item actions and status stay close to the content they affect. Compact controls leave more room for the subject itself.[3]
- **shadcn/ui:** thoughtful control defaults, consistent states and substantial compositions that show components working together. Different content shapes share a common control language without requiring identical containers or arrangements.[4]
- **heyclicky:** product-related imagery, familiar interface cues and informal details give a composition character. Expressive surroundings leave a calm, readable area for the main message and action.[5]
- **Purpl:** a coherent illustrated identity frames a concrete product preview. Expressive display treatment, legible supporting text and selective highlights keep personality connected to the product; control explanations and demonstrations make unfamiliar capabilities easier to understand.[6]

These references inform reusable principles rather than a mandatory arrangement. Loafkit retains its own fonts, components, artwork and flavor system; another product's palette, operating-system chrome or decorative theme is not a substitute for that foundation.

### Sources

[1] https://folk.com/dashboard — Folk
[2] https://cobalt.tools — Cobalt
[3] https://meow.camera — meow.camera
[4] https://ui.shadcn.com — shadcn/ui
[5] https://heyclicky.com — heyclicky
[6] https://tinyantproductions.com/purpl — Purpl
[7] https://www.folk.com — Folk public site
[8] https://cobalt.tools/settings/appearance — Cobalt settings
[10] https://www.folk.com/dashboard/skills — Folk skills

## Colors

Flavors (what you would call a theme) replace semantic roles rather than the meaning of individual controls; their colors are not fixed to the reference swatches.

| Role                                                              | Application                                             |
| ----------------------------------------------------------------- | ------------------------------------------------------- |
| `--loaf-surface`                                                  | the main background and surface                         |
| `--loaf-surface-secondary`                                        | quieter grouping, controls and selected surfaces        |
| `--loaf-text` / `--loaf-text-muted`                               | main content and supporting information                 |
| `--loaf-accent` / `--loaf-accent-secondary`                       | emphasis, interaction and related secondary accents     |
| `--loaf-info`, `--loaf-success`, `--loaf-warning`, `--loaf-error` | feedback with an actual informational or status meaning |
| navigation tokens                                                 | navigation surfaces and their hover and active states   |

Strong accent fills are selective. A secondary surface with an accent title can identify selection without making a whole row compete with the primary action. Neutral or transparent secondary controls keep nearby actions distinct.

Foregrounds stay paired with their backgrounds, including locally themed elements. Theme-specific treatments follow `data-flavor-type`; independent hardcoded palettes break flavor coherence. A local flavor override stays within its composition rather than changing unrelated surfaces.

For supported accent and status controls, CSS chooses white below local OKLCH lightness `0.7` and black at or above it. Explicit foreground tokens such as `--loaf-text-on-accent` override that choice; Tags has its own `textColor` override. Browsers without relative-color support fall back to the flavor text color. This is a readability heuristic, not a WCAG contrast guarantee. Readable contrast remains a requirement in light and dark flavors, and status is not conveyed by color alone.

## Typography

Bricolage Grotesque gives interface text its approachable character. Fira Mono distinguishes code and technical values. The font stacks in the frontmatter describe that pairing; the corresponding CSS roles are `--loaf-font-family-text` and `--loaf-font-family-code`.

Size, weight and spacing establish hierarchy before extra decoration. Short interface headings have compact line heights and no prose-style heading ornament. Longer reading text has a more generous rhythm, using the readable line-height token rather than the density of a control label.

Labels, hints and feedback remain legible at compact sizes. Technical values and long labels wrap or scroll within their own content region instead of forcing the surrounding interface wider.

Expressive type establishes character where it helps the hierarchy. Labels and supporting copy stay direct and easy to scan; ornamental treatment does not spread into every control or explanation.

Folk's contrast between expressive headings and straightforward interface text is a useful reference. Titles, descriptions, metadata and actions have distinct typographic roles, so information remains scannable without making every secondary detail tiny or faint. Loafkit applies that hierarchy through its own font pairing rather than adopting Folk's font stack.[1][10]

## Layout

Spacing follows the shared scale: small gaps connect related controls, while larger gaps separate groups and tasks. Density follows the content and purpose; neither a sparse layout nor a fixed two-column arrangement is a system-wide default.

Inputs, choices and their next action form a clear task sequence. Less frequent preferences remain available without competing with the primary workflow. Global destinations, local choices and content actions have distinguishable scopes, whether they appear together or in separate views.

Components provide their own internal spacing, borders and surface treatments. Compositions handle the space and alignment between them. Redundant wrappers and duplicated padding obscure that relationship.

Responsive layouts preserve reading order, hierarchy and the core workflow. Secondary content can move or collapse without removing essential actions, validation, feedback or recovery. Compact interfaces retain accessible names, visible cues, usable touch targets and keyboard focus.

Space goes to the content that carries the task. Supporting controls can be dense while reading and media areas remain comfortable. A change of view preserves a clear current location and a way back to the relevant context rather than making people start over.

Motion explains state changes and gives transitions continuity. It does not delay access to content, trap scrolling or leave hidden controls in the focus order. Reduced-motion presentations remain complete and usable.

## Elevation & Depth

Surface color, subtle borders and soft shadows establish depth together. The small, medium and large shadow tokens provide the shared vocabulary; elevation distinguishes a surface's role rather than decorating every container.

Visual richness can come from artwork, typography and the relationship between surfaces instead of stronger shadows. Expressive framing stays behind the task and leaves text and controls unobstructed.

Card variants range from flat to bordered, elevated and ghost treatments. Their existing surfaces and shadows are the starting point. Stronger shadows or stacked borders are not a substitute for clear grouping, and borrowed heavy shadows or gradients should not overwhelm the softer component language.

## Shapes

Rounded forms are a shared characteristic, with the frontmatter radius scale as the baseline. Existing control treatments remain recognizable when their size, silhouette or arrangement changes for a particular purpose.

Consistency does not require every element to have the same outline or scale. Compact icon actions, broader primary controls and quieter secondary surfaces can coexist. Shape changes preserve semantics, focus visibility and usable interaction areas.

## Components

Loafkit's components and styled native controls supply the shared interaction and visual language. Matching existing behavior is preferable to recreating labels, fields, navigation or feedback from unrelated markup. Composition follows the actual public contracts, including states, labeling and validation.

### Information and discovery

Comfortable density comes from organizing useful information rather than discarding it. A concise overview retains enough meaning to compare options and choose a next action. Fuller details remain available through an understandable, reversible path; they do not all need to compete in the overview at once.

Search, topic categories and recommendation or sorting choices answer different questions. Their roles remain distinguishable rather than blending into one ambiguous filter. An item's identity, description, relevant state and action read as one coherent unit.[10]

Inspecting an option is separate from committing to it. Previews keep the browsing context available and have a clear exit. Current location, selected state and the distinction between already available content and a new addition remain recognizable. These principles apply across presentation changes without requiring the same arrangement everywhere.[1][10]

### Actions

Primary actions carry the strongest emphasis. Secondary and incidental actions can use quieter surfaces or transparent treatments. Icons communicate familiar actions where their meaning is clear; accessible names and visible context remain necessary. Button styling can adapt to its role without making every action equally prominent.

### Containers and content

Cards group related content rather than enclosing every visible element. Passive containers support independent actions inside them; interactive containers remain a single coherent target. Artwork and emotions add meaning and character without displacing the content or controls they support.

### Forms and navigation

Labels, hints, validation and feedback form one readable interaction. Navigation uses consistent current, hover and focus states, with an arrangement suited to its available space rather than a parallel set of homemade controls.

Useful defaults let the main workflow begin without unnecessary setup. Related options are grouped, and additional settings appear at the level where they matter. Explanations sit by choices with a non-obvious consequence; they do not narrate every familiar control.

Loading, empty, success and error states describe the actual situation near the affected content. Long waits and recoverable failures offer a useful next action instead of leaving an unexplained blank region. Status and selection remain understandable without relying on a strong color fill alone.

### Composed examples

Examples demonstrate credible tasks with related controls, content and visible outcomes. Their scenarios and arrangements vary instead of repeating a fixed template or theme. Compact presentations remove repetition and secondary content before essential capabilities. Feedback accurately reflects what the example does, including any simulated behavior.

Previews make a capability understandable before a long explanation is necessary. They show enough connected behavior to reach an outcome, not just a decorative arrangement of controls. Familiar interaction cues keep expressive presentation usable.

## Do's and Don'ts

- **Do** preserve semantic flavor roles and readable foreground/background pairs.
- **Do** use existing components and interaction patterns where they fit, with contextual styling that serves a clear purpose.
- **Do** keep expressive artwork, useful density and varied compositions alongside clear hierarchy.
- **Do** keep actions with the content they affect and distinguish frequent tasks from advanced preferences.
- **Do** preserve the information needed to compare choices, inspect details and return to the current context.
- **Do** preserve keyboard behavior, focus visibility, reduced motion and meaningful feedback across sizes.
- **Don't** introduce independent palettes, duplicate component styling or import another system's visual identity.
- **Don't** make every surface a Card or every action an accent-filled button.
- **Don't** equate simplicity with removing useful capabilities or forcing a generic minimal layout.
- **Don't** turn cozy into repeated slogans, forced jokes or the same themed scenario everywhere.
- **Don't** replace a working task sequence with decorative controls, unexplained waiting or unnecessary setup.
- **Don't** mistake a cleaner overview for permission to remove meaningful descriptions, state or access to fuller information.

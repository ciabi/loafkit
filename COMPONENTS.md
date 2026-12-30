# Building Loafkit components

Start here when you add or change a Loafkit component. [DESIGN.md](DESIGN.md) covers how the UI should look and feel. [AGENTS.md](AGENTS.md) covers how to work in this repo.

Use these guidelines for what you're changing. If an older component does something differently, that doesn't mean you need to migrate it as part of a small fix.

## Shared CSS classes

Every class utility defined by `src/lib/styles/loaf.css` uses the `loaf-` prefix (for example, `loaf-primary` and `loaf-md`). Keep native element, attribute and pseudo selectors unchanged.

## Start with HTML

Before making a component, check whether native HTML and existing CSS already do the job. A normal `<button>` doesn't need a `Button.svelte` wrapper just to get button styling. Different text, an icon or a different color usually isn't enough reason either.

Make a component when it saves the caller real work, such as:

- behavior or state that needs to be coordinated;
- a meaningful reusable structure;
- repeated markup or setup that callers would otherwise have to assemble correctly each time;
- a piece callers need to place or style on its own, such as a card heading.

When you do need one, use appropriate native elements underneath. Navigation uses `nav` and links. Fields use the right input types, labels and form behavior. Independent selections can use checkboxes instead of rebuilding checkbox behavior with clickable divs.

Using Svelte doesn't mean replacing HTML behavior. A segmented control can use Svelte to move its highlight while still using native radios for selection. Check what the browser already gives you before building the interaction yourself.

Native elements have limits. If they genuinely don't fit, explain the specific mismatch and keep the relevant semantics, keyboard, focus and form behavior in the custom implementation. Don't force native markup into a role it doesn't support, but don't discard browser behavior just because custom markup looks easier.

This isn't permission to bypass a useful existing component. Check what Loafkit already provides before recreating its behavior at each call site.

## Component families and naming

Decide what the component should handle for the caller:

- **Native styles** give standard HTML Loafkit's appearance without requiring a component wrapper.
- **Controls** provide a distinct interaction and its state, such as Input, Checkbox or Slider. Related native input types can share a control when their interaction and structure fit; accepting a `type` attribute doesn't make Input a universal control.
- **Field composition** connects a control with its label, description and errors. It should work with different controls rather than repeat that structure for every input type.
- **Patterns** combine pieces into a reusable task, such as a plan selector or file uploader. Keep their task-specific behavior out of the underlying controls.

Name components for what callers can do with them. If the name is specific to Loafkit, introduce it with a familiar description, like “Switcher is a segmented control for choosing one option.” These categories help you decide what code belongs together, not how many folders to make.

Loafkit is a public library, not just a toolkit for this site's examples. Common consumer needs can justify a component before our own examples repeat it. Useful structure, consistent accessibility and an ergonomic API can be tangible value even without complex JavaScript. Design for established use cases beyond our demos; avoid speculative machinery, not ordinary capabilities consumers reasonably expect.

## Where things belong

| Location | Purpose |
| --- | --- |
| `src/lib/components/layout/` | Layout primitives such as Basket and Loaf. |
| `src/lib/components/inputs-and-buttons/` | Fields and controls such as Input, Selector, Switcher and Toggle. |
| `src/lib/components/dialog/` | Dialog containers, views and their supporting pieces. |
| `src/lib/components/nav/` | Navigation and related controls. |
| `src/lib/components/misc/` | Existing components that don't belong to another current family. Check nearby files before adding another catch-all. |
| `src/lib/types/` | Contracts shared between Svelte components and TypeScript modules. |
| `src/lib/state/` | Shared state, registries and behavior that actually need to live outside a component. |
| `src/lib/styles/` | Shared styles, reset, fonts and semantic tokens. |
| `src/lib/site/` | Site examples and their compositions. These aren't automatically library components. |
| `src/lib/index.ts` | Intentional public exports. |
| `src/routes/gallery/+page.svelte` | Working examples of variants and interactions. |
| `src/routes/lab/` | Editable props and previews, grouped by component family. |
| `src/docs/content/components/` | Current component usage and API guidance. |

Use the closest existing family. Don't create a new directory, helper, store and type file for every component by default.

Follow `AGENTS.md`: tabs, PascalCase component names, camelCase variables/functions and kebab-case new filenames. Use BEM for CSS classes, for example `card__title` for a part and `card--elevated` for a variant. Existing filenames have mixed casing; preserve imports and public names rather than renaming unrelated files during a feature or fix.

## Give each component a clear job

Keep components focused, but don't split them just to reduce line count. Split when the boundary makes the code and API easier to understand.

A useful pattern for variable content is a container plus content or specialized views. A dialog container can own modal behavior, positioning and containment, while a view arranges its content. Don't make every possible dialog layout another mode in the container.

Use children or named Svelte snippets when callers should supply their own markup. For example, let them put an icon and text inside a button instead of adding a prop for every way those two things could be arranged.

### Give callers parts they can style directly

Composition means putting the smaller pieces in the caller's own markup. A part is public when it's exported from [`src/lib/index.ts`](src/lib/index.ts), so someone using Loafkit can import it from `@ciabi/loafkit-ui`. An internal wrapper that nobody needs to place or style on its own can stay inside the component.

Keep shorthand for common cases. A Card with a title and description doesn't need extra markup:

```svelte
<script>
	import { Card } from '@ciabi/loafkit-ui';
</script>

<Card title="reading list" description="two books to come back to" />
```

Use the parts when you need more control. Here, the caller can change just the title's font size without looking up an internal selector or changing a token:

```svelte
<script>
	import { Card, CardHeader, CardTitle, CardDescription } from '@ciabi/loafkit-ui';
</script>

<Card>
	<CardHeader>
		<CardTitle style="font-size: 1.25rem">reading list</CardTitle>
		<CardDescription>two books to come back to</CardDescription>
	</CardHeader>
</Card>
```

For a control, keep the interaction in the parent. For example, `SwitcherItem` renders a real button and accepts content, `class`, `style`, and attributes like `aria-label`. Switcher still manages selection, arrow keys, the moving highlight, and form submission:

```svelte
<script>
	import { Switcher, SwitcherItem } from '@ciabi/loafkit-ui';
</script>

<Switcher aria-label="layout" selected="list">
	{#snippet items()}
		<SwitcherItem value="list" style="padding-inline: 1.25rem">list</SwitcherItem>
		<SwitcherItem value="grid">grid</SwitcherItem>
	{/snippet}
</Switcher>
```

Put `class` and `style` on the element the caller means to style. For `SwitcherItem` that's the button, not a wrapper around it. Keep defaults, including hover styles, easy to override with ordinary CSS. Use the same implementation for shorthand and composition when practical: Switcher already renders `SwitcherItem` when you pass `options`.

Split out a part when it solves a real problem, not to match the number of elements in the DOM. A local snippet is enough for markup that's only reused inside one component. Show the public parts together in one gallery example, use the [usage tabs](DOCUMENTATION.md#usage-tabs-for-composable-components) in the component docs, and group the parts under the parent in [Lab](LAB.md).

## Props and types

Make required props, defaults and callback behavior easy to find. Use names that explain what the caller is choosing, not names tied to one demo.

- Use one prop when only one choice can apply. For example, Card uses `variant: 'flat' | 'bordered' | 'elevated' | 'ghost'` instead of separate `flat` and `elevated` flags that could both be true.
- Define what happens when props overlap. A Card receiving both navigation and action props needs a clear contract, not surprising precedence.
- Keep component-only types in the `.svelte` file. Don't extract a Props file just because the component uses TypeScript.
- Create a shared type file when the contract is used by both Svelte and TypeScript files. The dialog definitions in `src/lib/types/dialog.ts`, used by dialog components and `src/lib/state/dialogs.ts`, are an existing example.
- Export types intentionally if consumers need them. Internal helper types aren't automatically public API.
- Forward native attributes/events where the component's role calls for them. Don't silently discard useful form, accessibility or identification attributes.
- Add configuration for real use cases, not every hypothetical future variation.

Keep naming compatible with the existing API when fixing a component. A naming cleanup that breaks consumers is a separate decision.

### Public prop naming

Use these conventions for new public APIs and intentional breaking migrations. They describe meaning; don't rename a domain field just because it has the same spelling.

| Meaning | Convention | Notes |
| --- | --- | --- |
| Visible control/action name | `label` | Use `legend` for a fieldset group and `title` for a document, card or dialog heading. Keep domain names such as `author` and `name` when they describe data. Native `title` remains a tooltip attribute. |
| Visible option/action item name | `label` | Use for Selector options and dialog button/picker item configs; keep descriptive plain text such as `description` distinct. |
| Availability | `disabled` | `true` means unavailable or non-interactive. A positive state such as a switch's `checked` is its value, not availability. |
| Dismissal permission | `dismissible` | `true` allows the component's documented dismissal paths; explicit parent or action-based closing remains available. |
| Native element state and attributes | Native spelling | Keep `value`, `checked`, `selected`, `open`, `name`, `id`, `class`, `style`, `href`, `src`, and native `aria-*` attributes when their HTML meaning applies. |
| Component-defined options | camelCase | Use descriptive words such as `fullWidth`, `minWidth`, `multiline`, and `imageSrc`; don't carry CSS shorthand or visual-state words into public APIs. |
| Events and data callbacks | Native lowercase event props; `onChange(value)` for committed control changes | Native handlers receive native events. Component callbacks document their specific payload. Bindable state remains distinct from callbacks. |
| Content and assets | Role-specific names | Keep plain text and rich snippets distinct; use `href` for anchor destinations and `imageSrc`/`iconSrc` for image sources. A `src` field that is itself a native image attribute can keep that spelling. |

ARIA props use their native kebab-case names and target the actual focusable control or dialog. Keep visible labels separate from `aria-label` and `aria-labelledby`; don't invent a universal label prop for headings, people and item content.

## Extensibility without guessing every future use

Support real use cases beyond the first example. A Selector should handle an option with a long label even if the demo only says “list” and “grid.” It doesn't need a setting for every possible layout.

Before defining the API, check the relevant native HTML element's variants and behavior, and look at [shadcn/ui](https://ui.shadcn.com/) when it helps establish a useful component contract. Consider both sides: what developers need to configure or compose, and what users need to do. Use current authoritative documentation for specific behavior rather than assuming a reference screenshot shows the whole API. Keep this lookup targeted to the component, not a new library-wide research pass.

- Preserve useful native capabilities where relevant: names and values, form participation, required/disabled/readonly states, validation, labels, keyboard behavior and standard attributes. Not every attribute applies to every component; forward or expose them deliberately.
- Support realistic content, not just short strings. Children or named snippets can allow richer labels, icons, descriptions, actions and custom item rendering without a growing list of special-case props.
- Give callers a direct way to make common changes. For example, a custom option needs room for an icon and text, while an icon-only button needs an accessible name. Document where content and attributes go.
- Don't require consumers to copy the component, reach into private DOM structure or override fragile descendant selectors for a normal use case. If the same workaround appears across callers, reconsider the public contract.
- Make state ownership and event behavior predictable so components can fit into a larger application. A convenient default shouldn't prevent a caller from coordinating the state when the use case calls for it.
- Keep defaults useful and ordinary usage simple. Add flexibility at meaningful boundaries, not through dozens of speculative switches, arbitrary configuration objects or an abstraction for every possible future element.

The goal is room to grow without a rewrite, not a promise to support every feature another library has. Borrow knowledge of expected capabilities and composition patterns, not its implementation, dependencies or visual identity. If a useful capability is intentionally unsupported, say so in the usage docs instead of silently dropping it.

## State ownership and lifecycle

Decide where the current value lives. For example, a parent can use `bind:selected` on Switcher to read or change the selected value. Don't keep a separate copy in each item that can get out of sync with Switcher.

Keep state local unless something outside the component actually needs to own it. A global store isn't a shortcut for avoiding a couple of props. Shared registries and managed dialogs have different needs from an input's open state.

- Derive values instead of storing duplicates that need manual synchronization.
- Don't mutate caller-owned data unexpectedly.
- Keep instance state independent. Two rendered copies shouldn't fight over IDs, focus, timers or selection.
- Clean up listeners, observers, timers and subscriptions when their owner goes away.
- Only access the DOM, storage, or clipboard in the browser. For example, measure a highlight in `onMount` and copy text in response to a button click, not while rendering on the server.
- Treat storage as unavailable or invalid when necessary. Don't make the whole component fail because a saved value is malformed.
- Don't put per-user/request state into an accidental server-wide singleton. Shared definitions and consumer state aren't the same thing.

Reuse existing state conventions before introducing another store or registry. Don't build a persistence framework for a single local setting.

Managed dialogs opened with `createDialog` and directly rendered dialogs using `bind:open` are both supported. `DialogHolder` is deprecated; `createDialog` mounts its own view.

Flavor definition registration, caller/global selection and optional app-owned persistence are separate responsibilities. Registering a definition doesn't itself select it, and supplying definitions to one picker doesn't automatically register them globally. Caller-owned selection must be able to update an isolated preview without changing the app's selected flavor. Persistence is optional and belongs to the app, whether it uses browser storage, account data or another backend.

## Semantics and interaction

Native semantics are the starting point, not the entire accessibility check.

- Use buttons for actions and anchors for navigation. Give non-submit buttons inside forms an explicit `type="button"`.
- Keep interactive targets separate. A clickable Card must not accidentally wrap another button or link; make complex content passive or provide a separate action when needed.
- Ensure custom children can still provide an accessible name. A convenience `name` prop shouldn't be the only route to one.
- Preserve labels, disabled states, selected states and error relationships. Don't communicate these through color alone.
- Implement the keyboard behavior promised by the control. Adding a listbox, tab or other ARIA role doesn't implement its interaction contract.
- Define focus on opening, selection, cancellation and dismissal. Outside interaction shouldn't unexpectedly steal focus from the target someone chose.
- Keep pointer, keyboard and touch capabilities coherent without permanently duplicating the same operation as several competing controls.
- Provide useful status/error feedback and recovery. Simplify unnecessary machinery without deleting helpful progress, hints, shortcuts or Undo.

Don't assume a passing lint check proves this behavior. Exercise the interaction that changed.

## Styling and customization

Use existing semantic tokens, shared control styles and variants. `DESIGN.md` explains the visual choices; don't create a competing palette, spacing system or theme mechanism inside a component.

Keep responsibilities clear:

- Shared native-element defaults belong in the existing shared styles/reset layer according to its role.
- Component structure and local layout belong with that component.
- Example-specific composition belongs in the example, not the library's default padding or width.
- A real shared defect should be fixed in the component, not patched in every caller.

Default sizing should cooperate with ordinary width/max-width, flex and grid layouts. Don't force callers to undo a minimum width just to place a field beside a button.

Use `class` or `style` for a one-off change and tokens for defaults shared across a theme. Say which element a styling prop affects. For example, set a Card's `background-color` directly to make only that card transparent; changing an inherited token could affect cards nested inside it.

Keep content flexible: long labels, empty content, narrow containers, errors and expanded states should fit. Clip media where it needs cropping, not the whole content tree by default. Check child shadows, focus rings, menus and scroll boundaries before using `overflow: hidden`.

Use specific transition properties instead of `transition: all` when possible, and respect reduced motion. Avoid observer feedback loops, continuous layout churn and remounting content just to reposition it.

Don't strip outlines, shadows or other intentional styling from nested components to make a composition easier. Choose the right variants and layers instead.

### Authoring tokens

use a [shared semantic token](src/lib/styles/loaf.css) when its role matches. use the underlying scale for a measurement with no shared role, and keep intrinsic measurements local. use shared roles across components instead of borrowing another component's tokens. add a component token only when callers need to change that component independently. keep existing public overrides working.

- name public tokens `--loaf-{category}-{property}-{variant}-{state}` in lowercase kebab-case. leave out parts you don't need. use `bg` for backgrounds and `x` / `y` for axes. put size and layout variants after the property (for example, `--loaf-control-padding-x-sm`), and put state last. use `pressed` for a held press, `selected` for a choice that persists and `active` for the current destination or item. `--_loaf-*` names are private.
- use `rem` for type and scalable control sizes, `em` for things that follow nearby text, and `px` for fixed strokes and the existing spacing and radius scales. `--loaf-radius-md-lg` fills the 16px gap without changing `--loaf-radius-lg` (24px).
- use the `-hover` and `-pressed` colors for solid palette fills and `--loaf-hover-overlay` / `--loaf-press-overlay` for transparent controls. if a component owns a different fill, derive its states from that fill at the point of use. `--loaf-text-on-*` tokens are optional overrides, so keep a foreground fallback and check contrast at rest, on hover and while pressed. don't stack a legacy filter over a state color.
- define shared defaults in `loaf.css` and read the token directly for both styling and any geometry that depends on it. leave an override hook unset only when its absence matters, such as when the component needs to choose a foreground for the current fill. keep existing rename fallbacks at the consuming element so legacy overrides still work.
- palette-derived tokens recalculate at `:root` and `[data-loaf-flavor]`. changing a spacing token on one card won't change a padding token that already inherited its value from the root. for a local change, set `padding` directly on the part or override the padding token the component actually reads.
- read motion durations and distances where you use them so the reduced-motion defaults take effect. size the interactive hit area with `--loaf-touch-target`, not the icon that sits inside it.

### Icons

Use appropriate Hugeicons through the installed `@iconify-svelte/hugeicons` package's direct component exports. Check actual exported names before importing; no separate Iconify renderer is needed for this package.

Search by a few action-specific terms and inspect a small candidate set. Don't dump the entire icon catalog into model context. Choose for meaning and visual consistency, not just the first filename that matches.

Don't download raw SVGs and create a new hand-authored Svelte file for every icon. A shared wrapper is only useful if it provides actual shared behavior. Keep text where it helps; icon-only actions need accessible names, and decorative icons shouldn't repeat those names to assistive technology.

## Personality and little quality-of-life touches

When there's a good opportunity, add a little personality or a useful extra touch. This is encouraged, not a requirement to decorate every component or invent more features before it can ship.

The docs' On this page widget is a useful reference: its scrollbar-like presentation connects to the reading task, with sections you can click to navigate and a draggable position control. A smaller touch can be enough too: a clear animation, satisfying selection feedback, a helpful shortcut, keeping focus in the right place or an easy Undo.

Start with something that helps the person using it. Personality should make the interaction clearer, more pleasant or more recognizably Loafkit, not add noise or work. Keep enhancements optional where appropriate, honor reduced motion and preserve keyboard/touch alternatives. Don't make a playful gesture the only way to use a feature.

Use judgment about scope. A small thoughtful improvement is welcome; an unrelated feature, new dependency or complicated animation system needs its own reason. Get the basic behavior right first, and don't mistake extra decoration for quality.

## Public API and package boundaries

Only export pieces you intend callers to use and rely on. Keep helpers that exist just to share code inside the library out of `src/lib/index.ts`.

Library code must work in a consumer project, not just inside this SvelteKit site. Don't depend on site routes, example state, private app aliases or app-owned artwork being present. Follow existing relative import and explicit `.js` specifier conventions where used by the TypeScript/package files.

Check what a dependency means for consumers before adding it. Don't introduce another package for behavior the project already supports, and don't casually pull a large app dependency into a primitive.

Treat public props, exports, callbacks, documented styling hooks and important defaults as contracts. Flag breaking changes deliberately and document migration when needed. Don't silently reshape the API to make one example easier.

The repo already has packaging, quality and consumer-smoke scripts. Use those for changes that affect packaging or consumer integration; they're not a mandatory full release pipeline for every small visual correction.

## Gallery, docs and verification

These have different jobs:

- **Gallery shows capabilities.** Add or extend a focused example in the existing page when a component, prop, variant, interaction or responsive behavior changes. Don't duplicate a variant already covered. Keep useful labels and interaction instructions; leave out implementation narration, obvious visual descriptions and bug-fix history.
- **Docs teach current usage.** Follow the recipe in [DOCUMENTATION.md](DOCUMENTATION.md).
- **Lab lets people edit props.** For a family like Card, keep the parent and all its parts in one preview rather than listing each part as a separate example. See [LAB.md](LAB.md).
- **Tests verify contracts.** Focus on observable behavior, not private implementation details that make harmless changes expensive.

### Documentation

Match verification to what changed:

| Change | Useful checks |
| --- | --- |
| Local styling/layout | Relevant lint/type checks, rendered desktop/mobile containment and the changed visual state. |
| Interaction | Relevant pointer/keyboard/focus behavior, dismissal or form behavior, plus focused regression coverage where useful. |
| Theme/default styling | Representative light/dark behavior and preservation of intentional variants. |
| Public API/types/package | Type/export checks, package validation and an appropriate consumer check. |

Run necessary checks, not a whole-site audit after every edit. Actual pointer dragging isn't proved by a synthetic drop event. A page loading isn't proof that its dialog, scroll area or copy action works. State what was exercised and what remains unverified.

When a design direction is uncertain, make one working representative composition reviewable before applying it everywhere. Don't use detector scores or an old audit's “fixed” label as a substitute for the rendered result.

## Before calling it done

- Is native HTML plus existing CSS enough, or does this component provide something meaningful?
- Did you reuse the nearest existing pattern and explain any real departure?
- Are props, types, state ownership and public exports clear?
- Can ordinary consumers extend the content and behavior without copying the component or depending on private markup?
- Do native semantics, keyboard/focus behavior and multiple instances work as intended?
- Do long content, narrow layouts, nested surfaces and relevant flavors still work?
- Are listeners/timers cleaned up and browser-only work safe for SSR?
- Is the existing Gallery updated without redundant coverage, and do usage docs match?
- Did relevant checks pass, with remaining gaps reported honestly?

Keep it readable. A component should make the caller's job easier without making the library harder to understand.

## ChatMessage

`src/lib/components/misc/ChatMessage.svelte` owns the displayed article: avatar, author, optional timestamp and Markdown or custom children. Consumers own actions, reactions, conversation state and the composer. See [ChatMessage docs](src/docs/content/components/chat-message.svx).

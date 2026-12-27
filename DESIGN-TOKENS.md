# Loafkit design tokens

use this reference when you're choosing a token, changing a default, or deciding whether a component needs its own override. [loaf.css](src/lib/styles/loaf.css) owns the shared defaults and control styles; [reset.css](src/lib/styles/reset.css) applies tokens to native elements and text. for app-facing examples, see the [public token guide](src/docs/content/foundations/tokens.svx).

## choose a token

1. use the shared role that matches the job. use `--loaf-panel-padding` for a panel, not a Card hook or a spacing value that happens to match.
2. use the scale when there's no shared role. Selector uses `--loaf-spacing-xs` for its trigger's block padding and related geometry, alongside the regular control tokens. Switcher uses `--loaf-switcher-padding` for its own inner padding and item sizing.
3. keep intrinsic measurements and one-off layout local. don't turn an icon's internal geometry into a public knob. wait for repeated uses before adding a shared role (rule of three); add a component hook only when callers need to change that component independently.

name new public tokens `--loaf-{category}-{property}-{variant}-{state}` in lowercase kebab-case, leaving out parts that don't apply. use `bg` for backgrounds and `x` / `y` for axes. put the variant after the property (`--loaf-control-padding-x-sm`) and state last. `pressed` is a held press, `selected` is a choice that persists, and `active` is the current item or destination. `--_loaf-*` is private. use `rem` for type and scalable controls, `em` for sizing relative to nearby text, and `px` for fixed strokes and the existing spacing and radius scales.

## shared families and defaults

these are stylesheet defaults, not a promise that each component reads every role. check the consumer before adding an override.

| family | what to reach for |
| --- | --- |
| palette | `--loaf-surface` is the main surface; `--loaf-surface-secondary` is the neutral fill used by default on Card, Selector and Switcher. raised, inset, glass, selected and overlay surfaces are separate roles. `--loaf-text` is the main foreground; muted, subtle, placeholder and disabled roles handle quieter text. use accent for primary actions, accent secondary for links, and info, success, warning and error for status. navigation has its own background, hover and highlight roles. |
| spacing and layout | `--loaf-spacing-*`: `2xs` through `5xl` = 2, 4, 8, 12, 16, 24, 32, 48, 64, 96px. inline, stack, group and section gaps default to 8, 12, 16 and 32px. container, panel and popup padding default to 16px; Switcher padding defaults to 4px. page gutter and section spacing are fluid. content and readable widths default to 75rem and 48rem. navbar dimensions, mobile safe heights and safe-area insets handle navigation layout. |
| type | `--loaf-font-size-*`: `2xs` through `4xl` = 0.6875, 0.75, 0.875, 1, 1.125, 1.25, 1.5, 2, 2.5rem, plus a fluid display size. weights run from 400 to 800. use body, heading, label, description, caption and code roles where they fit. body defaults to 1rem/400, label to 0.875rem/700, and headings to 800. compact control line height is 1.35; readable line height is 1.8. the shared text and code font defaults are system sans and system mono stacks. |
| controls and icons | `--loaf-control-height-*` for `sm/md/lg` = 2/2.375/3rem; horizontal padding = 8/12/16px, vertical = 4/8/12px. unsuffixed height and padding use `md`; the control gap is 8px. control text defaults to 0.875rem/500. `--loaf-icon-size-*` has a fixed scale from 0.875rem to 2.5rem and role sizes for inline (1em), controls (1.25rem), navigation and features (2rem). |
| shape, border and focus | `--loaf-radius-*`: `none/xs/sm/md/md-lg/lg/xl` = 0/4/8/12/16/24/32px, plus pill and circle shapes. control, container and item radii use 12px; panel and overlay use 24px. borders are 1px (strong: 2px). the focus ring uses the accent, with a 2px width and offset. |
| depth and layering | `--loaf-shadow-*` runs from `xs` to `xl`, plus an inner shadow. prefer elevation roles (raised → small, floating → medium, overlay → large, pressed → inner). `--loaf-sheen` is an inset top highlight, not elevation; Selector's menu layers it over the floating shadow. blur runs from 4px to 24px. use `--loaf-z-*` roles from base through navbar, popover, overlay, dialog, toast and tooltip rather than picking a new layer number. |
| component fills | `--loaf-popup-bg` defaults to the main surface, `--loaf-popover-bg` to the secondary surface, and `--loaf-toggle-bg-enabled` to the accent. `--loaf-code-bg` mixes the secondary surface with black, using a different weight in light and dark flavors. use these hooks for targeted changes, not as the source for a new shared surface. |

`--loaf-popup-padding` defaults to `--loaf-spacing-lg` and sets dialog padding and Popover's inline padding. Popover keeps `--loaf-spacing-md` for block padding. dialog geometry that compensates for the padding reads the same popup token. keep defaults and derived geometry in sync rather than repeating a fallback length in each consumer.

## defaults, fallbacks and local overrides

give shared roles an explicit default in `loaf.css` and read the role directly. leave a public override unset when its absence is part of the behavior. for example, an unset `--loaf-text-on-accent` lets the consumer pick a foreground; defining it globally would take that choice away. an unset button filter hook lets browsers with the newer state-color path use a state fill.

renamed hooks are another reason to leave the canonical name unset in shared CSS. use the canonical name for new overrides and keep the legacy default and fallback at the consumer. a canonical value inherited from a parent still wins over a legacy value on the element itself. to override it on the element, set the canonical name there too. don't move the fallback into a root alias: it would resolve before the consumer sees a local legacy override.

| use this name | legacy fallback |
| --- | --- |
| `--loaf-card-bg`, `--loaf-card-shadow` | `--loaf-card-background`, `--loaf-card-box-shadow` |
| `--loaf-button-bg`, `--loaf-button-shadow` | `--loaf-button-default-background`, `--loaf-button-box-shadow` |
| `--loaf-nav-bg-hover`, `--loaf-nav-highlight-active` | `--loaf-nav-hover-bg`, `--loaf-nav-active-highlight` |
| `--loaf-font-family-text`, `--loaf-font-family-code`, `--loaf-line-height-readable` | `--loaf-text-font`, `--loaf-code-font`, `--loaf-readable-line-height` |
| `--loaf-navbar-height-mobile` | `--loaf-mobile-navbar-height` |
| `--loaf-navbar-safe-height-top-mobile`, `--loaf-navbar-safe-height-bottom-mobile` | `--loaf-mobile-navbar-top-safe-height`, `--loaf-mobile-navbar-bottom-safe-height` |
| `--loaf-navbar-tab-padding-x` | `--loaf-navbar-tab-padding-horizontal` |

for example, Card reads `var(--loaf-card-bg, var(--loaf-card-background))`. Card and button hooks aren't shared surface roles; use `--loaf-surface-secondary` for a shared fill change. a horizontal NavTab reads the canonical padding for inline padding and its icon gap, but still reads the legacy name for block padding.

a custom property resolves its `var()` references where it's declared. if you change `--loaf-control-height-md` on a plain wrapper, the inherited `--loaf-control-height` is already resolved. set the role the consumer reads, as in the example below. likewise, if you override mobile navbar height locally, set the matching safe-height role there too: for bottom placement, use `calc(var(--loaf-navbar-height-mobile) + var(--loaf-safe-area-bottom))`. scope overrides to the intended subtree; nested instances inherit public hooks. use Card's own variant if you want one transparent Card without changing the Cards inside it.

## Flavor, states and foregrounds

[Flavor](src/lib/components/layout/Flavor.svelte) sets `data-loaf-flavor` on a local wrapper. it can take a registered `name`, a `colors` map (or an object with `cssVariables` and `isDark`), or both. local colors override the named palette; an inline `style` comes last. a known light/dark type sets `data-flavor-type`, which drives defaults such as popup stroke, dialog backdrop and shadow color. the wrapper uses `display: contents` by default, so put layout on an element that generates a box. Flavor doesn't change the app's selected flavor.

palette-derived roles resolve on `:root` and again on `[data-loaf-flavor]`. use Flavor to change a local palette and get matching derived colors, not a bare accent override on an ordinary wrapper. size and layout aliases don't generally recalculate on a Flavor boundary; set those roles directly.

```svelte
<script>
	import { Card, Flavor } from '@ciabi/loafkit-ui';
</script>

<Flavor
	colors={{ '--loaf-accent': '#566b3a', '--loaf-text-on-accent': '#fff' }}
	style="--loaf-control-height: var(--loaf-control-height-lg);"
>
	<Card title="reading preview">
		<button type="button" class="loaf-primary">keep reading</button>
	</Card>
</Flavor>
```

- for a solid palette fill, use its hover and pressed colors, such as `--loaf-accent-hover` and `--loaf-accent-pressed`. relative OKLCH moves lightness up below 0.55 and down otherwise (0.035 for hover, 0.065 for press), retaining chroma, hue and alpha in the formula. the base rules mix the fill with 5% or 10% of the text color instead. use translucent tints for quiet accents and status backgrounds, and `--loaf-hover-overlay` / `--loaf-press-overlay` for transparent controls. if a component owns a different fill, derive states from that fill where it's used.
- native buttons and `.loaf-button` use state fills when both relative color and the CSS style query are supported. otherwise they use light/dark brightness filters. an explicit `--loaf-button-hover-filter` or `--loaf-button-press-filter` opts that state back into filter feedback without the state fill. don't layer both effects by accident.
- supported accent and status controls choose white below OKLCH lightness 0.7 and black at or above it. an explicit foreground wins (`--loaf-text-on-accent`, `--loaf-text-on-success`, `--loaf-text-on-warning` or `--loaf-text-on-error` on the corresponding button variant). without relative color, consumers fall back to `--loaf-text` if there's no override. native buttons can compute from the current state fill on the newer path. Tags uses its own fill and per-tag `textColor`. this is a readability heuristic, not a contrast guarantee. check paired colors at rest, on hover and pressed, in light and dark scopes, and keep focus visible.

## motion and touch

- use `--loaf-duration-*`: instant 0ms, press 100ms, hover 150ms, exit 180ms, enter 250ms, glide 350ms, settle 500ms. pair them with the role-appropriate `--loaf-ease-*` curve; shared buttons use ease-out. default press scale is 0.98, hover lift 2px, enter and exit distances 8px and 4px, and stagger 40ms.
- with `prefers-reduced-motion: reduce`, shared durations, distances, hover lift and stagger go to zero and press scale goes to 1. read these tokens at the point of use. handle hardcoded transitions and programmatic scrolling separately; NavTab, for example, switches off smooth scrolling itself.
- `--loaf-touch-target` is 2.25rem by default and 2.75rem for `pointer: coarse`. size the actual hit area, not the icon. shared buttons take the greater of control height and touch target for block size and add a touch minimum inline size on coarse pointers. Selector and Switcher make their choices taller on coarse pointers without enlarging the icons. gate hover-only feedback with `hover: hover`.

## keep this reference current

when a token changes, check its declaration, its actual consumers, and any geometry, state or fallback that depends on it. check both global and local overrides, including nested flavors, and keep the [public token guide](src/docs/content/foundations/tokens.svx) and [migration notes](MIGRATING.md) aligned when a public contract changes. update this file with the shared CSS, not ahead of it. use the [component conventions](COMPONENTS.md) for implementation and the [documentation guide](DOCUMENTATION.md) for examples and prose.

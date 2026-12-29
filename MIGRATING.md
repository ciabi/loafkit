# migration

upgrading to v2? if you're on v1, start below. if you're on 0.2.x, do the 0.2.x steps first, then the v1 steps. you don't need to switch between `@ciabi/loafkit-ui` and `@ciabi/loaf-web`; both use the same API and styles.

## from v1 to v2

### required: update renamed and removed tokens

replace old token names in CSS, JavaScript and custom flavor `cssVariables`. you don't need to add any new colors to existing flavors.

| 1.1.0 token | use instead |
| --- | --- |
| `--loaf-card-background` | `--loaf-card-bg` |
| `--loaf-card-box-shadow` | `--loaf-card-shadow` |
| `--loaf-button-default-background` | `--loaf-button-bg` |
| `--loaf-button-box-shadow` | `--loaf-button-shadow` |
| `--loaf-nav-hover-bg` | `--loaf-nav-bg-hover` for NavTab; use `--loaf-hover-overlay` for SubNav |
| `--loaf-nav-active-highlight` | `--loaf-nav-highlight-active` |
| `--loaf-mobile-navbar-height` | `--loaf-navbar-height-mobile` |
| `--loaf-mobile-navbar-top-safe-height` | `--loaf-navbar-safe-height-top-mobile` |
| `--loaf-mobile-navbar-bottom-safe-height` | `--loaf-navbar-safe-height-bottom-mobile` |
| `--loaf-navbar-tab-padding-horizontal` | `--loaf-navbar-tab-padding-x` (horizontal padding and icon gap) |
| `--loaf-readable-line-height` | `--loaf-line-height-readable` |
| `--loaf-text-font` | `--loaf-font-family-text` |
| `--loaf-code-font` | `--loaf-font-family-code` |
| `--loaf-red` | `--loaf-error` |
| `--loaf-button-elevated-background` | removed; use `--loaf-button-bg` for both neutral and elevated buttons, or set it on just the elevated button |
| `--loaf-button-elevated-hover` | removed; for your own hover styles, use a palette state such as `--loaf-surface-secondary-hover` |
| `--loaf-input-focus-stroke` | removed; use `--loaf-focus-ring` for focus color |
| `--loaf-actions-and-stuff-ahh-transition` | removed; use `--loaf-ease-spring` for a spring easing |

if you override `--loaf-navbar-height-mobile` on a wrapper instead of `:root`, also set the matching safe height there. for a bottom Navbar, set `--loaf-navbar-safe-height-bottom-mobile: calc(var(--loaf-navbar-height-mobile) + var(--loaf-safe-area-bottom))`. for a top Navbar, use the top equivalents.

### required: update custom classes and nav queries

- replace `hr.loaf-medium` with `hr.loaf-md`.
- Navbar no longer has a `tablist`. update CSS and tests that look for `#tab`, `role="tab"` or `aria-selected`: NavTab is a link and has `aria-current="page"` when `active` is true.

### behavior to check: overrides, scrolling and sizing

- **shared styles:** button and Card overrides no longer style unrelated components. use `--loaf-surface-secondary`, `--loaf-border-color` or `--loaf-shadow-md` for shared styling. for local overrides, see the [token guide](https://loafkit.ciabi.dev/docs/foundations/tokens/).
- **control sizing:** `--loaf-switcher-padding` only insets Switcher's choices. use `--loaf-control-padding-y` for Toggle or `--loaf-control-height` for Selector instead.
- **layout:** the reset no longer locks scrolling or shrinks the root font on small screens. if you relied on fullscreen layout, put Navbar and Loaf inside Basket or set height and overflow on your app shell. move scroll listeners and restoration to the element that now scrolls.
- **forms:** named controls can now submit on their own, so remove any duplicate hidden inputs. disabled controls and unchecked Toggles don't submit; readonly values still do. form reset restores initial values without calling `onChange`.

### optional: use bindings and committed change callbacks

keep your bindings for live state. use capital-C `onChange(value)` to react when the user commits a change. Selector, Checklist and ColorPicker still call `onValueChange` if you don't pass `onChange`. FlavorPicker's `onSelect` gets the full definition; `onChange` gets the flavor name.

Toggle flips on its own unless you pass `onclick`. to let it own the update, remove `onclick`, use `bind:checked` if you need the value, and move side effects to `onChange`.

### optional: replace FormField with Field

FormField still works. if you move to [Field](https://loafkit.ciabi.dev/docs/components/field/), use `description` instead of `hint`. replace FormField's `long` with CSS if you need the wrapper height, or use Input's `multiline` if you need a textarea.

## from 0.2.x to v1

### required: props and configuration

| previous name | current name | where |
| --- | --- | --- |
| `name` | `title` | Card |
| `tiny`, `pad` | `subtitle`, `padded` | Card |
| `url`, `urlshort` | `href`, `displayUrl` | Card |
| `img`, `banner` | `imageSrc`, `bannerSrc` | Card |
| `title` | `label` | Toggle, Selector |
| `name` | `label` | NavTab, URLButton |
| `enabled`, `locked` | `checked`, `disabled` | Toggle |
| `locked` | `disabled` | Selector |
| `full` | `fullWidth` | Toggle, Selector, Switcher |
| `onClick` | `onclick` | Toggle |
| option `text` | option `label` | Selector |
| `onSelect` | `onValueChange` | Selector |
| `long`, `min_width` | `multiline`, `minWidth` | Input |
| `link`, `iconPath` | `href`, `iconSrc` | Tag |
| `iconPath` | `iconSrc` | FlavorDefinition; now optional |
| `image` | `imageSrc` | CarouselItemType; now optional |
| `url`, `urlshort`, `img` | `href`, `displayUrl`, `imageSrc` | URLButton |
| `text`, `link` | `label`, `href` | dialog buttons |
| `text`, `url`, `thumb` | `label`, `imageSrc`, `thumbnailSrc` | dialog picker items |
| `dismissable` | `dismissible` | dialogs |

keep the casing of component props like `Icon` and `ButtonIcon`, the hyphens in ARIA attributes, and lowercase native event names.

in 1.0.0, update Toggle's `checked` in `onclick` instead of using `bind:checked`. Selector uses `bind:selected` and passes the selected string to `onValueChange`. Input's `onValueInput` and `onValueBlur` receive native events.

### required: dialogs

`createDialog` mounts its own view, so remove `<DialogHolder />`. call it from a browser event or `onMount`, not during SSR. pass `{ target: element }` as the second argument to inherit a local flavor. for directly rendered dialogs, use `bind:open` to close and reopen the view; `bind:close` still works for imperative closing.

### required: shared styles

stylesheet import paths haven't changed.

| previous token | current token |
| --- | --- |
| `--loaf-padding-*` | `--loaf-spacing-*` |
| `--loaf-card` | `--loaf-card-background` |
| `--loaf-button-default` | `--loaf-button-default-background` |
| `--loaf-button-elevated` | `--loaf-button-elevated-background` |

prefix shared classes with `loaf-`: `primary` becomes `loaf-primary`, `paragraph-text` becomes `loaf-paragraph-text`, and `class:active` on custom Switcher buttons becomes `class:loaf-active`. leave your own classes and native selectors alone.

### behavior to check: registration and notifications

- register flavors before calling `initializeFlavors({ defaultFlavor, storageKey })`. set `storageKey` to restore the saved selection. keep explicit foreground tokens if your flavor needs them; otherwise Loafkit calculates them.
- register custom emotions with `registerEmotion` or `registerEmotions`, using an image `src` or a Svelte `Component`.
- `createToast` mounts its own renderer. call it from a browser event or `onMount`. to keep your own renderer, use `createToaster({ autoMount: false })` with one `<Toasts>`.

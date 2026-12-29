# migration

start with the version your app uses. if you're on 0.2.x and going all the way to the next release, follow the 0.2.x guide first, then apply the changes from 1.1.0. both package names, `@ciabi/loafkit-ui` and `@ciabi/loaf-web`, use the same API and styles.

## from 1.1.0 to the next release

### required: update renamed and removed tokens

if your app overrides these tokens or reads them with `var()` or JavaScript, update those references. check `cssVariables` in custom flavor definitions too: registering a flavor doesn't translate old keys. you don't need to add any new colors to a flavor just to keep using it.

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
- Navbar is still a `nav`, but there's no inner `tablist`. NavTab now renders a link with `aria-current="page"` when `active` is true. update CSS and tests that look for `#tab`, `role="tab"` or `aria-selected`. in tests, find the destination by link role and name, then assert `aria-current="page"` for the active link. keep deriving `active` from the current route.

### behavior to check: overrides, scrolling and sizing

- button and Card fills, outlines and shadows no longer double as styling hooks for unrelated components. to change the default fill of Card, Selector and Switcher together, set `--loaf-surface-secondary` on `:root` or in a `Flavor` scope. use `--loaf-border-color` for shared edges and `--loaf-shadow-md` for the depth shared by elevated Cards, elevated buttons and Toasts. on a plain wrapper, inherited aliases may already have resolved, so set the component hooks directly when you need a local override.
- `--loaf-switcher-padding` only insets Switcher's choices; it doesn't size Toggle or Selector. to adjust those controls, use their shared sizing tokens, such as `--loaf-control-padding-y` on Toggle or `--loaf-control-height` on Selector. `--loaf-popup-padding` still controls dialog padding and Popover's inline padding.
- `--loaf-button-hover-filter` and `--loaf-button-press-filter` are still supported as button overrides. leave them unset if you want the new hover and pressed fills where supported.
- the reset no longer locks the document to the viewport or shrinks the root font size on small screens. if you want a normal scrolling page, no layout change is needed. if you relied on the reset for a fullscreen app, put your Navbar and Loaf inside Basket so Basket owns the viewport and Loaf owns scrolling, or set the height and overflow on your own app shell. check small-screen layouts and move any scroll listeners or restoration to the element that now scrolls.
- SubNav still scrolls when constrained even though its scrollbar is hidden. check that you can reach the last link with touch and keyboard.
- controls with a `name` can submit their values through native forms. check your submitted data if you already add a hidden input for the same control. resets restore the initial values without calling `onChange`; disabled controls and unchecked Toggles don't submit, while readonly values still submit.

### optional: use bindings and committed change callbacks

use `bind:value` on Input, Slider, ColorPicker and Checklist, `bind:selected` on Selector, managed Switcher and FlavorPicker, and `bind:checked` on Toggle to read live values. Switcher can still render your own buttons with app-owned `loaf-active` state; use `options` if you want it to manage selection. FlavorPicker's `onSelect(definition)` still receives the full object, while `onChange(name)` receives the flavor name.

use capital-C `onChange(value)` when you need to react to a user commit rather than every live edit. Input's `onValueInput(event)` and `onValueBlur(event)` still receive native events, as do its lowercase event handlers. Selector, Checklist and ColorPicker still call `onValueChange(value)` if you don't supply `onChange`.

Toggle is the exception if you pass `onclick`: the handler still owns the update and the control won't flip `checked` or call `onChange` for you. to let Toggle handle it, remove `onclick`, use `bind:checked` if you need the live value, and move any side effects to `onChange`. a Toggle without a handler now flips on its own.

### optional: replace FormField with Field

FormField is deprecated, not removed. use Field's `label`, `description` (instead of `hint`), `error` and `required` when you want Loafkit to connect those states to a supported control. you can still compose FieldLabel and FieldDescription yourself. with native controls, wire the label and description IDs explicitly. FormField's `long` only gives its child wrapper a minimum height. use Input's `multiline` for a textarea or your own CSS if you need that height.

```svelte
<script>
	import { Field, Input } from '@ciabi/loafkit-ui';
</script>

<Field label="shelf name" description="shown on the cover" required>
	<Input name="shelf" />
</Field>
```

## from 0.2.x to 1.0.0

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

keep exact casing for component-valued props such as `Icon`, `Component`, `Illustration` and
`ButtonIcon`. native ARIA attributes keep their hyphens. native event handlers use lowercase names.

in 1.0.0, Toggle uses app-owned state. pass `checked` and update it in `onclick`; `bind:checked` isn't supported at this step. Selector uses `bind:selected` and passes the selected string to `onValueChange`. Input's `onValueInput` and `onValueBlur` receive native events.

FormField still takes `hint` and the boolean `long` prop. `long` sets the child wrapper's minimum height; it isn't a textarea switch or a renamed `minHeight` prop. use Input's `multiline` for a textarea.

```svelte
<script>
	import { Card, Selector, Toggle } from '@ciabi/loafkit-ui';
	let shelf = $state('garden');
	let quiet = $state(false);
</script>

<Card title="reading shelf" subtitle="choose where new notes go" padded>
	<Selector
		label="shelf"
		options={[{ value: 'garden', label: 'garden notes' }, { value: 'books', label: 'book notes' }]}
		bind:selected={shelf}
	/>
	<Toggle label="quiet reading" checked={quiet} onclick={() => { quiet = !quiet; }} />
</Card>
```

### required: dialogs

remove the required `<DialogHolder />` setup when using `createDialog`. its compatibility export
renders nothing. call the dialog API from a browser event or `onMount`, since creating a visible
dialog during SSR throws. imports themselves remain intended for SSR use.

```svelte
<script>
	import { createDialog } from '@ciabi/loafkit-ui';
	function confirmShelf() {
		createDialog({
			id: 'confirm-shelf',
			type: 'small',
			title: 'use this shelf?',
			bodyText: 'new notes will go here.',
			dismissible: true,
			buttons: [{ label: 'use shelf', main: true, action: () => {} }]
		});
	}
</script>

<button onclick={confirmShelf}>choose shelf</button>
```

pass `{ target: element }` as the second argument when a dialog should inherit a local theme.
for direct DialogContainer, SmallDialogView or PickerDialogView composition, use `bind:open` to
close and reopen the same view. `bind:close` remains available for imperative closing.

### required: shared styles

continue importing the style entry points your app needs. `styles.css`, `reset.css`, `fonts.css`
and `app.css` keep their package paths; `app.css` combines the other three.

| previous token | current token |
| --- | --- |
| `--loaf-padding-*` | `--loaf-spacing-*` |
| `--loaf-card` | `--loaf-card-background` |
| `--loaf-button-default` | `--loaf-button-default-background` |
| `--loaf-button-elevated` | `--loaf-button-elevated-background` |

classes provided by `loaf.css` now use the `loaf-` prefix. for example, `primary`, `button`,
`medium` and `paragraph-text` become `loaf-primary`, `loaf-button`, `loaf-medium` and
`loaf-paragraph-text`. update Switcher child buttons from `class:active` to `class:loaf-active`.
old shared-class aliases aren't retained. keep your own component classes and native selectors.

### behavior to check: registration and notifications

register your flavors before calling `initializeFlavors({ defaultFlavor, storageKey })`. use a storage key when the app should restore its saved selection. register custom emotions with
`registerEmotion` or `registerEmotions`, using an image `src` or Svelte `Component`.

flavor application calculates foreground colors when a flavor doesn't supply them. keep explicit foreground tokens where your theme needs an override, and pair each foreground with its matching background.

`createToast` mounts its default renderer on first use. show notifications from browser events
or `onMount`, just like dialogs. use `createToaster({ autoMount: false })` with one `<Toasts>`
renderer when your app owns placement or rendering. the built-in icons are included with the
library; consumers don't need the Hugeicons catalog.

# updating an existing app

these changes apply to the next release after the `0.2.x` API. update props, configuration objects
and shared CSS together. `@ciabi/loafkit-ui` and `@ciabi/loaf-web` use the same API and styles.

## props and configuration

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

Toggle updates `checked` automatically unless you pass `onclick`. use `bind:checked` for live state and `onChange(value)` for commits. Selector, ColorPicker and Checklist still accept `onValueChange` when `onChange` is absent. Input keeps its native event aliases.

use Field with `description` instead of FormField with `hint`. the deprecated adapter keeps the boolean `long` prop for its child wrapper's minimum height. it hasn't
been renamed to `minHeight`, and it doesn't turn the child into a textarea. use Input's
`multiline` for that.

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

## dialogs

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

## shared styles

continue importing the style entry points your app needs. `styles.css`, `reset.css`, `fonts.css`
and `app.css` keep their package paths; `app.css` combines the other three.

| previous token | current token |
| --- | --- |
| `--loaf-padding-*` | `--loaf-spacing-*` |
| `--loaf-card` | `--loaf-card-bg` |
| `--loaf-button-default`, `--loaf-button-elevated` | `--loaf-button-bg` |

keep using `--loaf-popup-padding` for dialogs and Popover, and `--loaf-switcher-padding` for Switcher. Selector no longer reads the Switcher token.

see the [token reference](src/docs/content/foundations/tokens.svx) for the rename table. the legacy alias names are removed; use the canonical names for overrides, reads and flavor keys. four unused tokens were removed:

- use `--loaf-button-bg` instead of `--loaf-button-elevated-background`. if your own CSS read `--loaf-button-elevated-hover`, use a palette hover token such as `--loaf-surface-secondary-hover`.
- use `--loaf-focus-ring` instead of `--loaf-input-focus-stroke`.
- use `--loaf-ease-spring` instead of `--loaf-actions-and-stuff-ahh-transition`.

classes provided by `loaf.css` now use the `loaf-` prefix. for example, `primary`, `button`,
`medium` and `paragraph-text` become `loaf-primary`, `loaf-button`, `loaf-md` and
`loaf-paragraph-text`. update Switcher child buttons from `class:active` to `class:loaf-active`.
old shared-class aliases aren't retained. keep your own component classes and native selectors.

flavor application calculates foreground colors when a flavor doesn't supply them. keep explicit
foreground tokens only where your theme needs an override, and pair each foreground with its
matching background.

## registration and notifications

register your flavors before calling `initializeFlavors({ defaultFlavor, storageKey })`. use a storage key when the app should restore its saved selection. register custom emotions with
`registerEmotion` or `registerEmotions`, using an image `src` or Svelte `Component`.

`createToast` mounts its default renderer on first use. show notifications from browser events
or `onMount`, just like dialogs. use `createToaster({ autoMount: false })` with one `<Toasts>`
renderer when your app owns placement or rendering. the built-in icons are included with the
library; consumers don't need the Hugeicons catalog.

# changelog

all notable changes to this project are documented here. the project follows Semantic Versioning;
before 1.0, breaking changes may ship in a minor version.

## 2.0.0

if you've customized Loafkit's CSS or built your own flavors, check [the migration guide](./MIGRATING.md) before upgrading. this release renames shared CSS tokens and no longer locks page scrolling when you import the library styles.

- use `Flavor` to apply a different palette to part of a page without changing the user's saved preference.
- add Pagination for previous and next links, and Table for styled tables that scroll when the columns don't fit.
- improve native form submission, validation and reset. use bindings for the current value and `onChange` to respond to user changes. use Field for new forms; FormField still works but is deprecated.
- add search and option icons to Selector, and show its options in a bottom panel on narrow screens.
- update the design tokens, focus indicators, touch targets and reduced motion support.

see the [full release notes](https://loafkit.ciabi.dev/updates/2.0.0/) for more.

## 1.0.0 

this update changes public props and shared CSS names. see [the migration guide](./MIGRATING.md)
before updating an existing app.

- add ColorPicker, Slider, Checklist, Steps, PricingCards, Codegroup, GitHubStars, OnThisPage and
  ChatMessage for color editing, tracking progress, choosing plans, presenting code and conversation.
- add `createToast`, independent toaster controllers and the Toasts renderer. notifications support
  promise updates, custom content, six placements, dismissal and accessible announcements.
- let `createDialog` mount its own view with an optional local target, removing the required
  DialogHolder setup. direct dialog views support `bind:open` for closing and reopening.
- expand FlavorPicker with illustrated previews, search and embedded selection. applying a flavor
  chooses readable foregrounds for accent, success, warning and error colors.
- add `class` and `style` customization across component roots. rename public props, configuration
  fields, shared CSS classes and tokens to the names in the migration guide.
- let URLButton discover a destination image or favicon when `imageSrc` isn't supplied.
  destination CORS rules can limit metadata discovery.
- add a documentation site with connected examples, grouped API references, content search and
  heading navigation.
- add a workshop for trying components and customizing flavors.
- expand the gallery with event planning and anime/manga tracking workflows.
- include the required native Hugeicons and their MIT notice with the library. keep the full icon
  catalog in site development dependencies and omit site compositions from published packages.

## 0.2.1

- name the component library Loafkit UI and make `@ciabi/loafkit-ui` the primary install and import name.
- keep `@ciabi/loaf-web` updated from the same build on every release.

## 0.1.0 - released sep 2 2026

- prepare the first public Svelte 5 package release.
- export the component library, dialog controls, flavor registration API, and public types.
- split component, application reset, and hosted-font styles into explicit package exports.
- replace the mutable flavor registry export with copied `getFlavor` and `listFlavors` results.
- remove Git-hosted runtime icon dependencies and include the required HugeIcons MIT notice.
- add focused interaction tests, packed-consumer verification, and release automation.

# 0.1.1 - fixed "missing prop use" error in Selector

- thats all folks

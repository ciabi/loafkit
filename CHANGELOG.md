# changelog

all notable changes to this project are documented here. the project follows Semantic Versioning;
before 1.0, breaking changes may ship in a minor version.

## 1.2.0 (unreleased)

- add Pagination for previous and next links, with optional sticky placement and room for a page label or search control.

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

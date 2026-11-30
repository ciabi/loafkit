# Loafkit UI

Loafkit UI is a cozy, themeable component library for Svelte 5. Use the components and styles you
need in a new site or one you already have.

- heavily inspired by [cobalt's ui](https://cobalt.tools), make sure to check them out

The Loafkit SvelteKit starter is planned. It will come with the initial setup in place, but won't
add components beyond this library. Use Loafkit UI to set up your own site, or choose the starter
when it's available if you'd rather start with the setup done.

## Install

```sh
npm install @ciabi/loafkit-ui
```

- `@ciabi/loaf-web` is also available for existing apps. It gets the same components and CSS on every
release. Existing imports like `import { Card } from '@ciabi/loaf-web'` and
`import '@ciabi/loaf-web/app.css'` keep working.

## versioning

This project follows SemVer. While the package is in `0.x`, breaking public API changes may ship in
a minor release and fixes in a patch release. Starting with `1.0.0`, breaking changes require a new
major version. See [CHANGELOG.md](./CHANGELOG.md) for release notes.

if you're updating a `0.2.x` app, read [MIGRATING.md](./MIGRATING.md) for renamed props,
shared CSS names and dialog setup. built-in component icons and the Hugeicons MIT notice are
included in the package; you don't need to install the icon catalog.

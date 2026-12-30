# component lab

open [lab](/lab/) from the site navbar to try Loafkit components and edit their props live. if you're working locally, run `npm ci` to install dependencies, then `npm run dev` and open `/lab/` on the local URL it prints.

## try an example

1. pick an example in the searchable selector. you can search for `NavTab`, for example, to find the **Navbar** example. related components share one preview, with a separate prop card for each piece.
2. edit the starting props, or open **more props** for other declared props. changes go straight to the preview. **use component default** and **unset**, where available, remove the override so the component can use its own default.
3. for objects and arrays, expand the items to edit their fields. try **Checklist → items → item 1 → description** to add a hint without writing JSON. use **raw JSON** to add or remove keys or array entries. **clear values** sets the leaf values to `null` without removing keys or array entries.

use **extra props** for JSON overrides that don't have a generated control. if the same prop is set in both places, the extra prop wins. **reset** restores the example's starting props, clears overrides, and remounts the preview.

**requires preview code** means the value needs to come from Svelte or JavaScript, like a snippet, component, or callback. it doesn't mean the prop is required. those values aren't editable as JSON.

## add a component or change its starting props

1. export the component from [`src/lib/index.ts`](src/lib/index.ts) using a named re-export of the `.svelte` file's default export, like the existing `Checklist` export. the lab picks up those public exports automatically. putting a file in `components/` doesn't add it to the lab by itself.
2. declare the component's props in TypeScript. [`scripts/lab-components.mjs`](scripts/lab-components.mjs) reads the prop types to pick controls, including literal choices and optional fields inside objects and arrays. there's no separate list of dropdown options to update.
3. if the component needs starting data, add an entry under `samples` in [`src/routes/lab/catalog.ts`](src/routes/lab/catalog.ts), keyed by the exported name. use JSON-compatible values and supply what the preview needs to render. these props appear first; other declared props go under **more props**. for example, the Checklist sample supplies a legend and a couple of items, but `description` still shows up for each item because it's in `ChecklistItem`.

## add a composition or preview behavior

use `families` in [`catalog.ts`](src/routes/lab/catalog.ts) when the pieces are meant to be tried together. the key is the main example and the array names the other public components, like `Navbar: ['NavbarLogo', 'NavTab']`. supporting pieces don't get separate picker entries unless you also add them to `sharedParts`. `Input` is shared: it has a prop card in the Field example and an example of its own.

the family entry only sets up the picker and prop cards. to actually render the pieces together, edit [`src/routes/lab/preview/+page@.svelte`](src/routes/lab/preview/+page@.svelte):

- add a snippet for the composition and pass it to the main component from the `props` block. follow `nav` for an example that spreads `parts.NavbarLogo` and `parts.NavTab` onto the child components so their cards can edit them independently.
- define non-JSON props and demo controls here too. for example, the dialog preview supplies `onClose` and shows an **open dialog** button after the dialog closes. keep this behavior in the preview rather than changing the public component just for the lab.

open the example when you're done. check that it renders before any edits, each prop card updates the right component, and reset takes you back to the starting state.

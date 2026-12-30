# writing Loafkit documentation

use this recipe before writing or changing docs, README content, API references or example copy. it is the canonical documentation guide for contributors and AI assistants. [AGENTS.md](AGENTS.md) sets project rules; [COMPONENTS.md](COMPONENTS.md) covers library implementation.

write for a Svelte developer trying to choose a component and use it successfully. these are authoring requirements, not a claim that every existing page already meets them.

## when to update the docs

when writing or updating docs, focus on what developers can do with Loafkit and how to do it. leave out details that don't affect usage. correct outdated guidance and add migration steps only when existing users need to take action.

the gallery shows component variants. adapt an existing example when it already covers the use case instead of adding a demo for every fix.

## start with the task and the actual contract

1. identify what the reader should be able to do after the page. choose the page's shape from that task.
2. inspect the relevant implementation, public exports and closest working example. use existing source evidence or a configured code graph to narrow the read; verify a concrete uncertainty in source. don't reopen the whole library for a local docs change.
3. list the distinct behaviors worth demonstrating and the facts that belong in reference. reuse sufficient examples. remove duplication before adding another demo.
4. implement the live example and complete copyable code together, then delete prose that merely narrates them.
5. check the changed contracts, examples, links and actual behavior proportionally. report what was checked and any real limitation.

public exports are defined by `src/lib/index.ts`, not by a component file merely existing. don't invent a prop, type export, default or callback to make a page convenient. use the existing Loafkit component when it supplies the behavior: Slider documentation should demonstrate Slider, not quietly substitute a native range input. report an import or implementation blocker and keep any source repair within the authorized scope.

## voice includes the example UI

use the installed `write-as-wheatwhole` skill and its STYLE/samples as the primary voice source. `technical-docs-writing` supports teaching structure and completeness; it doesn't replace that voice. don't load WRITING_STYLE.md or fall back to the older generic human-voice preference.

use plain, natural, mostly lowercase prose. labels, placeholders, button text, sample titles and feedback should sound like the same person. preserve proper nouns, brands, identifiers, imports, URLs, paths, enum values and strings used as state or test keys. don't lowercase files wholesale, invent jokes or add first-person filler for a resemblance score. source accuracy and a useful explanation take precedence over a number.

example UI copy can be as simple as `shelf name`, `garden-notes`, `save note` and `your note is saved.` keep the interaction understandable and the sample's story consistent. a placeholder suggests content; it doesn't replace a control's name.

## the component-page recipe

use this reading order:

1. **name, short purpose and main live example.** start with a representative use, not a prop inventory.
2. **usage.** show complete, copyable code for the main live example. when both shorthand and composed APIs work for that example, put them in one Codegroup (see below). keep the same content, initial state, and behavior in both tabs. prefer direct markup and sample data, and don't repeat the same demo under another heading.
3. **composition, when useful.** show public pieces, snippets or slots as a simple indented tree in a card. mark optional pieces. say when a flexible arrangement is only one possibility. don't diagram internal DOM or add an empty composition section.
4. **named capability examples.** show distinct supported features, variants or interactions with a live preview and matching complete code. use names such as “hint and error together”, “custom items and confirmation” or “tick destinations and a numeric editor”. don't manufacture a demo for every native passthrough attribute or small spacing choice.
5. **bottom API reference.** use named groups for the component, supporting public pieces and relevant nested object types.

### usage tabs for composable components

keep one live example above `## usage`. import `Codegroup` from `$lib` in the `.svx` script, then write two adjacent fences in this order:

````text
```svelte shorthand
[complete version using convenience props]
```

```svelte composed
[complete version using named parts]
```
````

the docs render these as **shorthand** and **composed** tabs. each tab should work on its own when copied, including any imports, state, snippets, and handlers. use one ordinary fence when there's only one way to write the example. don't add a second live preview or move a different capability into a tab just to fill it.

### outline example, not runnable Svelte

this is a page outline. bracketed lines describe authoring work; they are not component names or copyable code.

```text
# Field, FieldLabel and FieldDescription
[one-sentence purpose]
[main live label/control/hint example]

## usage
[complete code for that same example, in usage tabs if both APIs apply]

## composition
[one possible public arrangement in CompositionTree]

## hint and error together
[live validation with multiple description IDs]
[complete matching code]
[only a necessary relationship or behavior note]

## API reference
[Field group]
[FieldLabel group]
[FieldDescription group]
```

setup guides should instead lead through a working setup and show success. concept guides explain the mental model in a useful order. standalone references organize lookup facts, and release notes explain changes and any reader action. none needs fake component sections, a preview for every paragraph, or generic prerequisites and troubleshooting pasted onto every page.

## one canonical page per family

an API reference is a section, not a one-API-per-page restriction.

| canonical family page | bottom reference groups |
| --- | --- |
| Field | Field, FieldLabel, FieldDescription |
| PickerDialogView | PickerDialogView, DialogPickerItem |
| Steps | Steps, Step |

keep supporting-piece guidance and examples on that family page. repoint sidebar, chooser and internal links to the canonical page or its section. preserve old public URLs with the project's existing thin redirect mechanism where feasible; don't leave hidden full articles with parallel examples and reference to maintain.

use unique heading, group and property anchors. preserve established URLs and useful anchors. a nested data shape gets the same entry format as component props, not a separate Required-column table or a paragraph enumerating its fields. distinguish exported types from local shapes that consumers should let inline data infer.

## use the shared presentation

these are docs-only helpers, not package exports:

- [ApiReference](src/docs/presentation/api-reference.svelte) requires `kind="Type"`, `kind="Function"` or `kind="Component"` alongside `id`, `title` and `entries`. classify the actual subject: Type entries are fields or allowed values, Function entries are parameters with a `returns` object (`type`, `description`), and Component entries are props. optional `description` explains a relationship. each entry has `name`, `type`, `default` and `description`, plus optional `required` and `bindable` booleans. function-typed props remain props.
- [CompositionTree](src/docs/presentation/composition-tree.svelte) accepts `pieces` and an optional accessible `label` (default `public composition`). each piece has `name`, optional `optional`, and optional recursive `children`.

ApiReference renders one bordered Card per group, with fine dividers between entries. each entry has a bold property name, a muted `.loaf-subtext` Default line only when meaningful, actual Loafkit Tags for required/optional, exact type text and bindable metadata, then a short purpose. types must wrap on narrow screens. don't replace Tags with plain dot-separated text or homemade pills, hide ordinary properties in accordions, or turn descriptions into tutorials.

use `allowedValue: true` for union cases instead of object fields; those entries omit required/optional badges. keep established `id` anchors when correcting a card's title or kind.

### real helper authoring

this is valid authoring markup for a file under `src/docs/content/components/`. it uses the current Field contract and the helpers' actual relative imports. it is not a consumer package example.

```svelte
<script lang="ts">
	import ApiReference from '../../presentation/api-reference.svelte';
	import CompositionTree from '../../presentation/composition-tree.svelte';

	const fieldProps = [
		{ name: 'children', type: 'Snippet', default: '—', required: true,
			description: 'the label, control and supporting content to group.' },
		{ name: 'class', type: 'string', default: "''",
			description: 'extra classes on the outer group.' },
		{ name: 'style', type: 'string', default: 'undefined',
			description: 'inline styles on the outer group.' }
	];
</script>

<CompositionTree label="one possible field composition" pieces={[
	{ name: 'Field', children: [
		{ name: 'FieldLabel' },
		{ name: 'Input (or another control)' },
		{ name: 'FieldDescription', optional: true }
	] }
]} />

<ApiReference id="field-props" title="Field" kind="Component" entries={fieldProps} />
```

CompositionTree supplies the bordered card and nested reading order. don't wrap it in another Card for the same surface. its recursive list is a small presentation tool, not a schema, validator, component registry or layout engine.

### defaults are display strings backed by source

`default` is currently a required string in the helper's authoring API. preserve the exact source fact while using its existing display representation:

| source fact | entry data | rendered Default line |
| --- | --- | --- |
| required, no default | `default: '—'` | omitted |
| unset optional value | `default: 'undefined'` | omitted |
| boolean false | `default: 'false'` | `false` |
| numeric zero | `default: '0'` | `0` |
| empty string | `default: "''"` | `''` |
| actual null | `default: 'null'` | `null` |
| empty array or object | `default: '[]'` or `default: '{}'` | `[]` or `{}` |
| literal string undefined | `default: "'undefined'"` | `'undefined'` |

these are contributor authoring instructions. add no legend explaining markers or metadata to the consumer page. don't rewrite correct entry data to force a line to appear or disappear. a rendering fallback isn't necessarily an object field's default. mark required/optional and bindable accurately, including conditional requirements that need a short adjacent note.

## show behavior, reference facts, explain real caveats

### delete the inventory

**delete:** “Field takes required children plus optional class/style.”

**keep instead:** the Field reference entries. the introduction only needs the purpose; there is no replacement paragraph listing those facts again.

### demonstrate the relationship

“you can include several space-separated aria-describedby IDs” is worth a distinct working example. show a persistent hint, an app-owned error and the control's changing relationship. the [current Field example](src/docs/content/components/field.svx) provides this complete pattern:

```svelte
<script lang="ts">
	import { Field, FieldLabel, FieldDescription, Input } from '@ciabi/loafkit-ui';
	let address = $state('');
	let touched = $state(false);
	let addressError = $derived(touched && !/^[a-z]+(?:-[a-z]+)*$/.test(address)
		? 'use lowercase letters with a hyphen between words.' : '');
</script>

<Field>
	<FieldLabel htmlFor="shelf-address">shelf address</FieldLabel>
	<Input placeholder="garden-notes" id="shelf-address" bind:value={address}
		onValueBlur={() => touched = true}
		aria-invalid={addressError ? 'true' : undefined}
		aria-describedby={addressError ? 'address-hint address-error' : 'address-hint'} />
	<FieldDescription id="address-hint">this becomes part of the shelf link, like garden-notes.</FieldDescription>
	<div aria-live="polite">
		{#if addressError}
			<FieldDescription id="address-error" class="field__error">{addressError}</FieldDescription>
		{/if}
	</div>
</Field>
```

in a consumer page, pair this code with its live preview. the example already shows the hint/error relationships and live region; don't add a paragraph narrating them or explaining that the component doesn't do the app's work. copied code must work without relying on state or IDs declared in another demo.

### delete narration the example already supplies

| delete | what remains |
| --- | --- |
| “set each NavTab's active prop from your router's current path. its optional icon and layout change presentation; the destination remains a link.” | the named navigation example, its state and reference |
| “NavbarLogo renders an image, not a home link. wrap it in a named anchor if your brand should navigate. keep artwork app-owned.” | the complete named home-link example |
| “compare bottom, side and hybrid navigation. change the destination preview…” or “narrow the viewport to see the hybrid orientation change.” | the placement controls and descriptive example heading |
| “ChatMessage's avatar is decorative because the adjacent author already identifies the speaker.” | the rendered message and supported avatar reference facts |
| “the value updates when the callback runs” beside a handler that plainly assigns that value | the handler and its visible result |

when deleting a paragraph empties a prose-only section, remove that heading too. keep Usage or a capability heading that still introduces real code or a preview. don't add another example while leaving the old redundant explanation in place.

### keep a hazard or capability limit that changes usage

**keep:** “do not nest buttons or links inside an interactive Card. use a passive Card when its contents need their own actions.” the wrong composition creates a real interaction problem.

**keep:** “ColorPicker does not support alpha.” someone choosing a color control needs that limit even when the example uses only opaque colors.

keep a note only when omitting it could cause a real integration or accessibility failure, or hide a meaningful capability limit. let working code teach naming/description relationships, app-owned state and validation instead of narrating them. mention missing form participation when it changes submission code the reader must write, not as a generic warning. don't describe built-in decorative icons, repeat ownership reminders or append a caveat to every demo. failed internal checks belong in the work report; document a user-facing limitation when omitting it would misrepresent the component.

## check the result at the right scope

for prose-only changes, review the source/diff and affected links. preserve executable examples and API data. for changed executable examples, use existing focused compilation/example checks and compare live and fenced imports, state, markup and callbacks. include required companion files with clear filenames; don't present several required files as interchangeable alternatives.

when presentation or behavior changes, inspect a representative actual render and exercise the relevant control. check narrow type wrapping, family anchors and whether final reference entries can scroll clear of fixed chrome when those are affected. an HTTP 200, title, syntax pass or screenshot of a closed dialog doesn't establish that the interaction works. don't launch a broad suite or whole-site sweep for a local wording change. name actual checks and concrete blockers honestly.

## final author check

- [ ] the page helps a developer choose or complete a real task; its structure fits that kind of document.
- [ ] every prop, type, default, callback and import is supported by current source/public exports. an existing component hasn't been replaced with a different widget to hide a problem.
- [ ] the example code is easy to scan and matches the live UI exactly, including setup and companion files. additional examples teach distinct capabilities.
- [ ] prose and UI copy follow write-as-wheatwhole; exact identifiers, proper names, state values and accessibility relationships retain their casing and meaning.
- [ ] no repeated large demo, prop inventory, obvious callback narration or reference-UI legend remains. necessary caveats are short and placed where they matter.
- [ ] family guidance and nested shapes have one canonical home. links and preserved old URLs reach the right page/section; no hidden full duplicate article remains.
- [ ] reference groups use the shared helper, real Tags and meaningful defaults only. object fields follow the same convention; composition stays optional and public.
- [ ] the actual verification fits the change, supports the stated result and identifies anything unverified or blocked.

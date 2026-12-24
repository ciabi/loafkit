# Loafkit quality audit

working tree at `5ff6480`, including local changes to Popover and `loaf.css`. recommendations only.

## what i'd fix first

start with the code renderer. a language name from Markdown can become HTML when highlighting fails. next, fix the colors people get with the recommended stylesheet import, the nested link in Card and the buttons that can accidentally submit a form. none of those need a redesign.

keep the expressive type, rounded surfaces and dense, readable choices. the biggest design problem i found is that the same content can be readable in the gallery and almost disappear in a consumer's app. the gallery imports more CSS than the basic install does.

**evidence:** observed includes previous measurements supported by current source. see the verification record for checks repeated this pass. “observed” means a focused Chromium check or local dependency check. “source” means the implementation establishes the behavior, but i didn't run every scenario. “risk” marks a consequence that still needs a reproduction. paths below are relative to `src/lib/` unless otherwise noted. component names resolve to the exact files in the coverage table. docs references are under `src/docs/content/components/`.

## fix before shipping untrusted content

### 01 · high · Markdown, ChatMessage and Codeblock · observed

`ChatMessage:39` passes text to Markdown. `Markdown:18–26` sanitizes ordinary HTML but sends fenced code directly to Codeblock. `state/shiki.ts:49–64` inserts the raw exception message into an HTML string. `Codeblock:115–119` renders that string as trusted markup. escaping the code itself doesn't protect the message.

Marked preserved an inert `<audit-marker>` language label. the installed Shiki echoed it in its error. parsing the actual helper's fallback in a detached browser template created an element. that's confirmed HTML injection, not a claim that a script ran. no active payload was used.

return a failure result instead of error HTML. render the original source through the existing escaped Svelte fallback and keep diagnostic text separate. cover unknown languages, markup-like labels and ordinary highlighted code. until then, avoid passing untrusted fences to this path. no public API change needed.

## shared styles and flavors

`package.json:61–69` maps `styles.css` to `styles/loaf.css`. `styles/app.css:1–3` adds reset, then fonts. `styles/fonts.css:1–6` imports Google Fonts and sets the font tokens. those requests and the viewport reset aren't prerequisites for using a component. the basic sheet intentionally styles native elements (root `COMPONENTS.md:9–26`). preserve that useful default.

### 02 · high · code needs a foreground in the basic import · observed

`styles/loaf.css:114,128,414–421` sets a dark code background. only `styles/reset.css:101–106` supplies white text. with just the basic stylesheet in a clean browser frame, inline and preformatted code inherited black on roughly `#2a2b2c` (**1.48:1**). this includes ordinary code outside Codeblock. pair both colors in the same rule, with a foreground override. don't ask people to import the entire reset to fix it. check both imports and preserve syntax colors.

### 03 · high · defaults miss normal-text contrast · observed + calculated

| default pairing | ratio | where it matters |
| --- | ---: | --- |
| white on accent `#4273fa` | 4.15:1 | primary and active buttons |
| white on error `#f7374f` | 3.74:1 | destructive buttons |
| 50% `#282828` over white | 3.05:1 | hints and descriptions |

these are the base stylesheet defaults, not every flavor. measured computed colors, then calculated relative luminance after compositing. all fall below 4.5:1 for normal text. `styles/loaf.css:3–11,20,131–145,355–380`, `field-description:21`, `PricingCards:56`. the lightness heuristic is intentional (`DESIGN.md:72`), but doesn't guarantee contrast. check Tags (`Tags:43–48`) and selection (`styles/reset.css:63–69`) against the same pairs.

black on those two fills gives 5.06:1 and 5.61:1. use tested foreground pairs or adjust the fills if retaining white labels matters. give essential hints a stronger muted token. don't hardwire black at the root for every custom flavor. keep explicit overrides and check hover, selected and fallback colors too.

### 04 · high · local themes can inherit the wrong surface · observed

`styles/loaf.css:20–49,103–129,289–310,386–392` defines derived colors on the root. changing a dependency further down doesn't recompute an inherited custom property. inside a test wrapper with white text, black secondary surface and red accent, the button kept `#eaeef5`, muted text kept the old gray and the focus token stayed blue. the focus rule itself reads accent directly, so changing the ring token alone doesn't change that outline.

resolve derived values where used or redeclare them at supported flavor boundaries. let an explicit button override win. check Card, Popover, muted labels, focus and shadows in two adjacent flavors. `loaf.css:111–113,124–127` also nests a complete `rgb()` color inside `rgba(…, 0.05)` for the inner shadow. no internal consumer found; fix the token before relying on it. avoid moving all overrides to component-local declarations that would mask consumer values.

### 05 · medium · the reset assumes an application shell · source

`styles/reset.css:1–32` fixes the viewport and hides overflow on html and body. `Loaf:14–21,44–50` provides an inner scroller; a plain long document doesn't get one. `src/docs/content/getting-started/installation.svx:26–42` presents this as an optional reset and font setup. warn about scrolling and remote fonts at the import choice. show a normal document alongside the Basket/Loaf shell. moving scroll locking to the shell is cleaner but changes existing layouts. document first.

### 06 · medium · native styles and component styles overlap · observed + source

- `styles/loaf.css:289–310,332–380` styles `.loaf-button` links like buttons but only applies status fills to `button`. an anchor with both primary classes stayed gray. `DialogButton:58–61` puts `loaf-active` on exactly that kind of link. extend supported variants to the intended anchors. exclude disabled controls from hover feedback. `.loaf-disabled` only changes appearance; it doesn't block link activation.
- `Codeblock:198–220` overrides every `.shiki` block, including other renderers, with global rules and `!important`. anchor these under the component wrapper. `styles/loaf.css:184–188,404–406,423–479` also changes all images, SVGs and tables. keep deliberate native styling, but test host content and reduce specificity before adding more component exceptions. changing selector priority can affect consumer overrides.
- `styles/loaf.css:190–224` repeats identical paragraph selectors. remove duplicates when touching that block. this is cleanup, not a rendering defect.

## controls, forms and useful defaults

### 07 · high · a click listener changes who owns Toggle · source

`Toggle:19–31,42–48` **does** toggle with no handler. adding a logging-only `onclick` replaces the only state update, even with `bind:checked`. `toggle.svx:25` tells consumers to do the update themselves; `src/routes/gallery/+page.svelte:740–762` shows manual inversion. this is a documented usability problem, not missing uncontrolled behavior.

separate activation from notification. uncontrolled and bound instances should update once. define an explicit controlled path and cancellation rule, including what happens while async work is pending. don't infer ownership from a listener. blindly adding another inversion can undo existing handlers. migrate manual handlers and check plain, bound, controlled, disabled, canceled and analytics-only clicks. Checklist's update-then-notify pattern (`Checklist:25–39`) is a useful starting point.

### 08 · high · Carousel can submit its parent form · observed

`Carousel:79–94` and `CarouselItem:31–36` omit button types. gallery arrows and items reported `type=submit`. set all three to `button`. `Carousel:38–43,52–61,82–92` also bases arrow visibility on scroll position but announces disabled state from selection. scrolling doesn't change selection. use scroll boundaries for both, and expose the active item's actual selection separately. verify with the first item selected after scrolling right. consumers relying on accidental submission will need a real submit control.

### 09 · medium · read-only and disabled states have alternate paths · source

`Slider:9–19,149–152,163–180,193–203,224–228` accepts readonly, locks the number box and skips custom dragging. native range inputs don't enforce readonly. returning early doesn't cancel native behavior, and ticks still call commit. define a supported read-only interaction across pointer, keyboard, number and ticks, or exclude that prop. disabling the range instead changes form submission.

`Selector:62,171–188,246–254` and `ColorPicker:171,324–365,425–487` guard opening, but an already open editor can outlive its trigger becoming disabled. close on disable and guard commits, including pending async work. verify by disabling while editing. don't discard a committed value.

### 10 · medium · form wiring still needs glue · source

- `Input:3–32,46–104` forwards a whitelist, not ordinary `readonly`, `pattern`, `oninput` or `onkeydown`. `input.svx:44` calls the event type “not declared”. type the single-line and textarea branches, forward compatible native attributes and compose handlers without dropping focus bookkeeping or calling consumers twice. keep the existing aliases during migration.
- `Selector:11–24,205–220` has no native named value and exposes invalid styling through `data-invalid`. `selector.svx:69` describes the visual contract. add an optional form value and programmatic error state. Toggle is also a button, not a successful checkbox. agree on omitted vs unchecked values and reset behavior before adding form support. don't retrofit hidden fields when no name was supplied.
- `FormField:7–33` requires hint, long, required and value even for a basic label. it checks a trimmed string, but doesn't connect the hint to the child or enforce required. prefer the existing Field parts for custom controls. make the convenience props optional and provide stable description IDs rather than guessing at arbitrary children. `field-label:17–20` needs `htmlFor` to emit a native label.

## navigation, overlays and content

### 11 · high · Card creates its own nested action · observed

`Card:48–49,66–79` renders `URLButton:77` inside a linked or clickable card when href, displayUrl and title are present. the gallery's link card (`src/routes/gallery/+page.svelte:1049–1057`) contained an anchor inside another anchor, with different target behavior. `card.svx:128` warns consumers against the same nesting. use a noninteractive URL preview when the outer card owns navigation. keep a passive card for multiple destinations. check server-parsed markup as well as the hydrated DOM; parser repair is a risk, not a verified hydration failure.

### 12 · high · unnamed actions and broken label references · observed

- `Contact:2–7` gives the link only its icon. the gallery (`src/routes/gallery/+page.svelte:497`) passes a decorative SVG. Chromium exposed an unnamed link. `contact.svx:24` works around this in the icon. accept a name on the link and document it. requiring it immediately would break call sites.
- `ColorPicker:359–366` references `gallery-color-header` in the gallery. that ID didn't exist. `Popover:86–89` generates a different suffix and the header has no title here anyway. label the dialog with meaningful text, not just a corrected empty ID. accept an accessible name for untitled `SmallDialog:77–78` and `PickerDialog:62–63` through their existing props; make the requirement clear when omitting titles.

### 13 · medium · route links present themselves as tabs · observed + source

`Navbar:29–39` and `NavTab:58–80` apply tablist/tab to page links, with no corresponding panels or arrow navigation. the gallery had 26 copies of `id="tab"`. use native links and `aria-current="page"` for routes, reserving tabs for panel switching like `Codegroup:46–85`. remove the constant ID. migrate role selectors including `styles/reset.css:80`. `DialogBackdropClose:19–22` likewise emitted three copies of one ID; use a class. `FlavorPicker:156–176`, `FlavorPickerButton:9–14` and `state/flavor-picker-visibility.ts:3–9` assume one full picker. document that limit or isolate instances without breaking the global opener.

### 14 · medium · closed panels still occupy space · observed

`Popover:77–85,109–140` uses relative positioning, scale and inert. the closed gallery example (`src/routes/gallery/+page.svelte:1283`) and its static parent both measured 294px tall. hiding interaction is correct; hiding layout is separate. keep an explicit inline mode, and offer anchored placement with collision handling for floating menus. changing the default can shift existing pages. `ColorPicker:154–167` already computes a fixed position; `Selector:139–165` also considers the visual viewport. compare short screens and transformed ancestors before sharing placement code.

### 15 · medium · confirmations and failed images · source

`types/dialog.ts:4–13` allows timeout, href and async action together. `DialogButton:33–53,57–82` rounds milliseconds to seconds (a fractional second can round down), ignores the guard on links, and leaves the action button clickable while awaiting work. use a real deadline with a rounded-up display, guard pending actions and define error recovery. either disallow timed links or delay rendering an actionable href. narrowing the type needs migration. `dialogs.svx:88–90` should spell out the difference.

`PickerItem:50–69` clears its skeleton only on load. use an error fallback, reset on source change and decide whether a thumbnail alone is valid. keep the option's accessible label even without artwork.

### 16 · medium · focused Steps can go blank · source

`Steps:26–48,87–89` falls back only when the current ID is nullish. removing the selected step can hide every item and the navigation. choose a valid fallback and define what happens when all steps are disabled. move the nav outside the ordered list (confirmed as an `ol` child in Chromium) and keep it mounted so focus can survive a switch. likewise replace the direct `hr` children of `PricingCards:48–61` with styling on list items. preserve the visual separation.

### 17 · medium · work and requests consumers didn't ask for · source

- `state/shiki.ts:17–35,37–60` starts initialization at module evaluation and retains every code/language/result in a growing array. the initial promise can stay rejected outside the fallback. initialize on first use, allow retry and bound the cache. keep `Codeblock:80–81`'s stale-result check. actual bundle impact depends on tree shaking and wasn't measured.
- `URLButton:8–27,33–41,55–69` fetches a destination before a visitor follows it, potentially reading about a million characters per preview. `url-button.svx:47` documents discovery. preserve cancellation and explicit images, offer a no-fetch option and handle malformed URLs inside the error boundary. changing discovery to opt-in changes existing visuals.
- `state/flavor-registry.ts:49–72` and `state/flavors.ts:29–45` separate DOM application from store selection. directly applying a flavor needn't update the picker or saved preference. unregistering the active flavor leaves the applied state. distinguish preview from selection and define removal behavior before synchronizing them. automatic persistence would be a behavior change.

### 18 · medium · motion (source), stack and highlight (risks) · polish and accessibility risks to check next

`Carousel:58–61`, `CarouselItem:18–21` and `NavTab:47–48` request smooth scrolling. `Popover:124–130` scales from zero. respect reduced motion in these paths, following `Loaf:75` and `Toasts:62–69`. retain ordinary feedback; don't globally disable transitions.

`Toasts:159–182` caps stack height but leaves overflow visible. try several persistent messages on a short screen with bottom navigation. if dismiss actions become unreachable, bound the visible stack or give it a usable scroll area without losing announcements. `Switcher:43–70` measures the wrapper rather than each choice. verify the highlight after late fonts or a label change in a fixed-width group before adding observers. neither risk was reproduced here.

## what changes when these pieces meet

### 19 · medium · selection after a list changes · source

`Carousel:8–25,66–75` keys the rendered items by object but remembers the selected **index**. select the third item, then replace the list with two results. neither can be active. sort the same objects and the highlight can silently move to a different choice. changing `defaultSelected` can also overwrite a local pick. this is the same missing decision as Steps (16), not a reason to share a state machine.

define what survives a refresh. keep an existing choice when possible, fall back to a valid index for a shorter list and show no selection when empty. test removal, reorder and repopulation without firing a user callback for a data refresh. clamping is a small correction. changing index semantics or making the default strictly initial changes behavior, so document it before switching. don't require a new identifier just to fix an out-of-range index.

### 20 · medium · a picker can preview a choice it never selects · source

`FlavorPicker:39–59,102` reads the selected label from `selected ?? $flavor`. passing a local list alone changes preview but neither saves a local choice nor calls the global store. even with the registered collection, adding `onSelect` for analytics bypasses `flavor.set`. the controlled example and closing notes in `flavor-picker.svx` describe this correctly. the problem is how easy it is to fall into that mode.

keep draft palettes separate from site preferences. show the two modes side by side in the prop reference and describe the preview-only combination. for registered flavors, observe the store for changes today (including its initial emission). if changing the API, let explicit ownership decide whether to apply, not the presence of a callback. coordinate with 07 and 17. silently applying a draft globally would be worse than the current friction. docs are safe now; changing callback semantics needs migration.

### 21 · medium · global registration and local overrides · source + risk

`index.ts:55–71` exposes operations over module-level maps, not independent registries. `state/flavor-registry.ts:4–12,55–72` tracks which root properties it wrote but not what it replaced. start with an inline app accent, apply a palette defining accent, then one omitting it. removal exposes the stylesheet default rather than the app's original inline value. this affects hosts sharing ownership of those keys, not ordinary stylesheet overrides.

document which inline keys Loafkit owns. prefer host overrides on a wrapper with 04 addressed. if restoration is promised, restore only values Loafkit still owns so later app writes survive. restoration changes precedence for existing apps. `state/flavors.ts:6–29` also shares the selected name and storage key. **SSR risk:** request-specific initialization in a long-lived server can affect subsequent renders. keep static definitions global and initialize personal preferences in the browser. no request leak was reproduced. don't add a provider unless independent roots need one.

**low · large collections.** `state/emotion-registry.ts:7–27` and `state/flavor-registry.ts:15–42` clone and publish the growing list for every entry in a batch. a bad later entry leaves earlier entries registered. validate first and publish once for bulk imports if large packs are common. preserve replacement by name and reapplication of the active palette. fewer notifications and atomic failure change observable behavior. keep the two small registries separate.

### 22 · medium · reading before hydration · source

`Markdown:6–29` renders escaped raw tokens for ordinary prose until the sanitizer imports on mount. a heading or link in ChatMessage therefore starts as Markdown punctuation, not a navigable heading or link. if the import rejects, that branch never upgrades. this is a rendering change after mount, not evidence of a hydration mismatch. keep the safe text fallback, handle failure and document the JavaScript requirement. if server-rendered articles are a supported use, compare a single sanitized server/client path against the added server cost. no prop break needed. don't bypass sanitization to remove the flash.

### 23 · low · long documents and repeated code · source + risk

- `OnThisPage:40–61,139–159` reads the scroller and every heading rectangle on each scroll. passive listening doesn't reduce that work. profile a long guide while scrolling with a sticky header. if frames drop, coalesce reads before indicator writes and retain teardown. cached offsets can be wrong after fonts or images load. no measured slowdown or API change.
- `state/shiki.ts:37–60` looks up the raw language but stores the normalized one. repeated empty-string calls miss the plaintext entry. normalize before lookup as part of 17, not a new caching layer. Markdown already supplies plaintext. no public change.

### 24 · low · navigation type and the host page scale differently · source

`styles/reset.css:148–158` shrinks the entire page's root type at 600px wide or 500px tall. meanwhile `styles/loaf.css:72,408–411` sets the navbar to 11px on desktop and 0.8125rem on narrow screens. `NavTab:118` uses that token. a short desktop window can shrink a consumer's rem-sized content without changing the tab labels. increasing the browser's default font size won't enlarge those fixed-size labels either. this is separate from page zoom.

keep the compact navigation, but express its desktop size in rem and try tightening gaps before shrinking the host page's text. compare long labels at larger default font sizes and in landscape. more labels may wrap. the token can keep its name, but changing the root default affects every rem-based layout, so migrate it with the viewport rules in 05.

## design review by composition

**optional · keep the shape of the kit.** the strongest hierarchy is the one that lets a visitor pick out an action, read its supporting line and see the current choice without hunting. keep the type contrast, broad corners and colorful active surfaces. shrinking all controls would make the short-screen problem worse for touch users.

| composition | what i'd keep and what i'd try |
| --- | --- |
| Basket → Loaf → PageContainer with Navbar and SubNav (05, 13) | keep one obvious scroll area and the compact route strip. try a long current-page label at zoom with the fixed picker visible. reserve clearance in the shell, not on every page. that costs some vertical room. |
| Field + Input, Checklist, Selector and ColorPicker (09, 10, 12, 14) | line up labels and the start of values, not the bottoms of controls with different amounts of help. keep hints readable next to the field. let menu labels wrap before cutting off the distinction between similar choices. check keyboard focus and the last choice above a mobile keyboard. |
| Card + URLButton, PricingCards + Tags (03, 11, 16) | keep a visible destination and one clear action. compare different title lengths and a long feature list before equalizing card heights. align the actions where cards share a row, but avoid empty space on stacked cards. |
| DialogContainer + picker or confirmation, Toasts (12, 15, 18) | keep confirmation errors beside the action so the user can retry without leaving the modal. use a toast for background results. a body-mounted toast may sit behind a modal in the top layer; verify before relying on it for an in-dialog error. a larger z-index alone won't solve that. |
| Markdown → Codeblock and Codegroup (01, 02, 06, 22) | keep long lines scrolling within the code surface. at 375px the gallery document fit while a 334px code viewport contained 596px of content. keep copy and language controls reachable without horizontal scrolling. |

these are design suggestions, not measured failures. start with examples and layout adjustments, no new public variants. recheck custom spacing before changing dimensions.


## order of work

1. patch the renderer and give it a regression check. verify the fallback stays text even when the highlighter fails to load.
2. fix the standalone code pairing, default contrast, button types, nested link and accessible names. use a tiny consumer page without site CSS alongside the gallery. compare a light, dark and locally overridden surface.
3. address disabled editors, stale steps and dialog actions. check one real form with keyboard navigation, submission and reset. keep the current handlers working until the ownership change has migration notes.
4. schedule the larger contracts together: Toggle ownership, form participation, route semantics, shell scrolling and floating placement. settle the intended defaults before adding more knobs. handle cache limits and optional network activity independently.

5. handle dynamic lists (19) with Steps. document picker ownership and registry scope now (20–21). profile before optimizing large packs or guides (23). handle Markdown import failure alongside 01; decide SSR support separately (22).
6. reserve breaking changes for ownership, removed props, narrowed combinations, role/ID hooks and defaults changing layout or persistence. ship additive names, forwarding and documentation first. unless noted, recommendations preserve public signatures; visual fixes still need comparison in host CSS. try optional designs after interaction fixes.

## coverage and limits

66 Svelte files: 41 component exports from `src/lib/index.ts` and 25 internal files, including the decorative icons. “internal” means absent from the root component exports. two-digit references point to findings. the icons use currentColor and hide the drawing from assistive technology, so the parent action needs a name. rows without a number record a pattern worth keeping or a local observation, not a guarantee of correctness.

| file under `src/lib/` | export | review note |
| --- | --- | --- |
| `components/dialog/DialogBackdropClose.svelte` | internal | 13 · use a class for the backdrop |
| `components/dialog/DialogButton.svelte` | internal | 06, 15 · link and button behavior diverge |
| `components/dialog/DialogButtons.svelte` | internal | 15 · keep shared action rendering, including active state |
| `components/dialog/DialogContainer.svelte` | DialogContainer | 12, 13 · preserve native showModal, cancel and cleanup |
| `components/dialog/DialogHolder.svelte` | DialogHolder | keep the deprecated no-op until a breaking release |
| `components/dialog/PickerDialog.svelte` | PickerDialogView | 12, 15 · naming and image fallback |
| `components/dialog/PickerItem.svelte` | internal | 15 · handle broken sources |
| `components/dialog/SmallDialog.svelte` | SmallDialogView | 12, 15 · naming and action lifecycle |
| `components/icons/arrow-left.svelte` | internal | 12 · decorative SVG |
| `components/icons/arrow-right.svelte` | internal | 12 · decorative SVG |
| `components/icons/cancel-circle.svelte` | internal | 12 · decorative SVG |
| `components/icons/checkmark-circle-02.svelte` | internal | 12 · decorative SVG |
| `components/icons/chevron-down.svelte` | internal | 12 · decorative SVG |
| `components/icons/copy-01.svelte` | internal | 12 · decorative SVG |
| `components/icons/external-link.svelte` | internal | 12 · decorative SVG |
| `components/icons/github.svelte` | internal | 12 · decorative SVG |
| `components/icons/grid.svelte` | internal | 12 · decorative SVG |
| `components/icons/heart.svelte` | internal | 12 · decorative SVG |
| `components/icons/ice-cream.svelte` | internal | 12 · decorative SVG |
| `components/icons/link.svelte` | internal | 12 · decorative SVG |
| `components/icons/loading-03.svelte` | internal | 12 · decorative SVG |
| `components/icons/pipette.svelte` | internal | 12 · decorative SVG |
| `components/icons/play.svelte` | internal | 12 · decorative SVG |
| `components/icons/search.svelte` | internal | 12 · decorative SVG |
| `components/icons/tick-02.svelte` | internal | 12 · decorative SVG |
| `components/inputs-and-buttons/Carousel.svelte` | Carousel | 08, 18, 19 · separate selection and scrolling |
| `components/inputs-and-buttons/CarouselItem.svelte` | internal | 08, 18 · expose selection and avoid repeating the visible title in image alt text (37–39) |
| `components/inputs-and-buttons/Checklist.svelte` | Checklist | 07 · keep fieldset, legend, bindable value and native named checkboxes |
| `components/inputs-and-buttons/ColorPicker.svelte` | ColorPicker | 09, 12, 14 · fix naming before more positioning work |
| `components/inputs-and-buttons/Input.svelte` | Input | 10 · native attribute and event support |
| `components/inputs-and-buttons/PricingCards.svelte` | PricingCards | 03, 16 · feature copy and list structure |
| `components/inputs-and-buttons/Selector.svelte` | Selector | 09, 10, 14 · preserve keyboard focus restoration |
| `components/inputs-and-buttons/Slider.svelte` | Slider | 09 · one rule across all editing paths |
| `components/inputs-and-buttons/Switcher.svelte` | Switcher | 18 · verify highlight after content changes |
| `components/inputs-and-buttons/Toggle.svelte` | Toggle | 07, 10 · let listeners observe activation |
| `components/inputs-and-buttons/URLButton.svelte` | URLButton | 11, 17 · separate preview presentation and requests |
| `components/layout/Basket.svelte` | Basket | 05 · keep the shell opt-in |
| `components/layout/Loaf.svelte` | Loaf | 05, 18 · keep reduced motion and document scroll ownership |
| `components/misc/Card.svelte` | Card | 04, 11 · one primary action per interactive card |
| `components/misc/ChatMessage.svelte` | ChatMessage | 01 · keep snippet composition and semantic time |
| `components/misc/Codeblock.svelte` | Codeblock | 01, 02, 06, 17 · safe fallback and scoped highlighting |
| `components/misc/Codegroup.svelte` | Codegroup | keep the keyboard model, linked panels and active-only Codeblock |
| `components/misc/Contact.svelte` | Contact | 12 · give the anchor its own name |
| `components/misc/Emoticon.svelte` | Emoticon | keep decorative and labeled modes distinct |
| `components/misc/FormField.svelte` | FormField | 10 · reduce required props and connect hints |
| `components/misc/Link.svelte` | internal | keep the visible child label and decorative icon |
| `components/misc/LoveNote.svelte` | internal | keep inline placement and conditional navbar clearance |
| `components/misc/Markdown.svelte` | Markdown | 01, 22 · preserve sanitization on the normal path |
| `components/misc/PageContainer.svelte` | PageContainer | keep explicit main semantics; avoid nesting inside another main |
| `components/misc/Popover.svelte` | Popover | 04, 14, 18 · retain inert and Escape behavior |
| `components/misc/Profile.svelte` | Profile | 6–8 · name appears in alt and adjacent h1; prefer decorative alt for redundant portraits, reconsider fixed h1 in embedded views |
| `components/misc/Steps.svelte` | Steps | 16 · handle a removed selection |
| `components/misc/Tags.svelte` | Tags | 03 · retain the text color override |
| `components/misc/Toasts.svelte` | Toasts | 18 · keep stable live regions and pause on focus |
| `components/misc/callout.svelte` | Callout | preserve explicit status titles alongside tint and icons |
| `components/misc/field-description.svelte` | FieldDescription | 03, 10 · legible hints with stable IDs |
| `components/misc/field-label.svelte` | FieldLabel | 10 · native label when linked |
| `components/misc/field.svelte` | Field | 10 · keep the layout primitive separate from validation |
| `components/nav/FlavorPicker.svelte` | FlavorPicker | 13, 17, 20, 21 · distinguish a local preview from saved selection |
| `components/nav/FlavorPickerButton.svelte` | internal | 13 · fixed trigger and shared visibility |
| `components/nav/GithubStars.svelte` | GitHubStars | keep the descriptive repository link and invalid-input fallback |
| `components/nav/NavTab.svelte` | NavTab | 13, 18 · route semantics and motion |
| `components/nav/Navbar.svelte` | Navbar | 13 · distinguish links from tabs |
| `components/nav/NavbarLogo.svelte` | NavbarLogo | 2–6 · prefer meaningful alt over the generic logo default; the wrapper doesn't need a second label |
| `components/nav/OnThisPage.svelte` | OnThisPage | 23 · keep local heading tracking and listener teardown; separate from site navigation |
| `components/nav/SubNav.svelte` | SubNav | keep native disclosure, links and current page state |

Supporting sources checked: `components/inputs-and-buttons/color.ts`, `components/nav/visible-headings.ts`, `index.ts`, `state/dialogs.ts`, `state/emotion-registry.ts`, `state/flavor-picker-visibility.ts`, `state/flavor-registry.ts`, `state/flavors.ts`, `state/shiki.ts`, `state/toasts.ts`, `styles/app.css`, `styles/fonts.css`, `styles/loaf.css`, `styles/reset.css`, `types/carousel.ts`, `types/dialog.ts`, `types/emoticon.ts`, `types/flavor-definition.ts`, `types/tag.ts`.

## verification record

- [x] checked source inventory against the table, including internal SVG components, helpers, state, types, exports and four stylesheets. included local Popover, stylesheet and README changes. site-only code served as usage evidence. excluded `server/youtube-playlist.ts`, used by the music route, from the library count.
- [x] compared component reference pages and gallery examples with implementation. reviewed native styling, optional imports and flavor dependencies before component families. no published tarball comparison.
- [x] **repeated in the running Chromium gallery:** one nested anchor, 26 identical tab IDs, three unresolved ColorPicker label references, four sampled Carousel controls with submit type and a nav directly inside an ordered list. a switch changed from false to true and was clicked again to restore it. checked desktop and 375 × 812. DOM observations don't prove a submission occurred or how a screen reader announces a control.
- [x] **previous evidence only:** the detached renderer check, isolated stylesheet measurements, 390 × 844 Selector focus and Escape check, closed panel height, backdrop count and Contact accessibility inspection were not rerun. current source supports those paths. ratios describe the stated default pairs, not every palette. no script execution was tested.
- [ ] **next checks:** keyboard and assistive technology in nested overlays, real form reset and validation, browser and zoom matrix, touch and virtual keyboards, per-flavor contrast across states, SSR parsing and hydration, long-session memory and timing. no full suite, build or type check. these limits apply even to rows with no recommended changes.

# homepage and downloader plan

THIS PLAN IS IRRELEVANT TO THE LOAFKIT COMPONENT QUALITY AUDIT. IGNORE.

## status

The original request below remains historical. The two independent downloader implementations in the current scope are now authorized. Homepage changes, repository-wide Impeccable initialization and the VS Code tunnel side note are not part of this work.

## current downloader scope

Create two independent, self-contained downloader examples modeled as closely as possible on the live cobalt.tools interface and experience, composed with Loafkit. Use Impeccable. Each author independently inspects the entire public application with Webcmd, including its navigation, settings, secondary views and responsive behavior. Changelog and legal documents are excluded from the implementation. About content should explain the example's inspiration rather than copy Cobalt's identity or claims.

Use DESIGN.md and the library's internal component documentation as references. Prefer existing design tokens and component capabilities over invented hardcoded styling. Discover and follow the other applicable repository guidance without reproducing it here.

### task A

- Owner route: `Cloud-Free` (Solar Mini 4.5 Free).
- Main component: `src/lib/site/cobalt-clone-a.svelte`.
- Optional supporting files: `src/lib/site/cobalt-clone-a/` only.

### task B

- Owner route: `Main-Local` (the configured local model).
- Main component: `src/lib/site/cobalt-clone-b.svelte`.
- Optional supporting files: `src/lib/site/cobalt-clone-b/` only.

### ownership and constraints

- Each author creates only their assigned component and supporting files. Shared-file changes are handled by Croissant after both implementations return.
- Do not read `PROJECT-HANDOFF.md`, the current downloader implementation (`src/lib/site/media-downloader.svelte`), or archived copies of that implementation. Do not read the other new implementation.
- Do not add either example to the homepage, workshop, gallery or a route. Croissant handles shared preview integration and any gallery obligations afterward.
- Use an independent Webcmd Session for each task. Do not reuse or close another task's session.
- Make the interface interactive: navigation, settings, input validation and feedback should work. Real download behavior may use a publicly documented, authorized integration if available; do not invent an endpoint, fabricate successful downloads or conceal an unavailable backend. Do not add a service, proxy or dependency to obtain downloads.
- Keep any download and clipboard access user-initiated. A publicly available media link can be used to inspect the reference workflow if needed.
- Keep verification focused. No broad test suites or repeated whole-project checks. Return the changed paths, observed reference views, checks actually performed and remaining limitations.

### parent integration

After both implementations return, Croissant reviews the deliverables and adds both choices to the workshop preview and its source-selection plumbing. Preserve the current downloader as a separate example. Use a quick preview smoke check rather than extensive tests. Do not rewrite either implementation into a common design as part of integration.

## my rough draft plan — verbatim

```text
ok i removed the slide out from loafkit in action 

heres what im planning to do soon:


- i want each section to load in smoothly like how the whole site loads in smoothly on open

hand it all of these step by step

when thats done ur gonna move onto the next task which is refactoring the downloader example. this implementation task will use sol 6 med. the new and improved downloader will be a design clone of the cobalt.tools downloader navbar and everything (EXCEPT changelog and legal documents, and the about page of it will prob just be how loafkit was inspired by cobalt) and using loafkit components correctly and where appropriate. the idea behind this is how cobalt.tools would look with loafkit components. oh and ofc to clone cobalt.tools you'll need to do a browser inspection lol, the sol 6 med can spin up a luna 6 med subagent to do inspection. if it needs a link to test it can just use a random trending tiktok link

all coding tasks with codex btw

i also want to initialize this repository properly with impeccable ui.

oh and side note the vscode.dev keeps timing out like ill wait for 5 mins then it will show alert "the workbench failed to connect to the server" please restart it if needed
```


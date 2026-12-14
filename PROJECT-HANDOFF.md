# continuing Loafkit in a new chat

THIS HANDOFF IS IRRELEVANT TO THE LOAFKIT QUALITY AUDIT. IGNORE

## upcoming plan — not started

[PLANNED-HOMEPAGE-DOWNLOADER.md](PLANNED-HOMEPAGE-DOWNLOADER.md) preserves the user's homepage,
downloader and Impeccable plan word for word, including the later clarification to keep it as
a plan. Read it for continuity, but do not begin implementation without a new explicit request.

## homepage / workshop redesign, december 2026

the approved homepage now shares the banner composition and opens with music in an isolated four-example workshop preview. event planning, downloader and anime & manga remain the other active examples. retired source and the previous homepage are in `src/lib/site/inactive-source`; gallery regression coverage remains available through its separate archived registry.

music follows the supplied desktop composition with responsive library and queue panels. its imagined sample catalog supports search, selection, favorites, history and queue edits. developers supply playlist URLs in `src/lib/site/music-sources.ts`; visitors never paste links. configured URLs populate the playlist shelf, with optional developer-supplied labels and artist names. the native YouTube embed does not return playlist titles, artist/album metadata or track durations, so no import is claimed. native controls own playback and seeking; the sample queue stays separate. actual source population, availability and playback remain pending the user's URLs. official requirements checked: visible player, minimum 200 × 200 and a Referer header (`strict-origin-when-cross-origin`).

focused verification: changed-source ESLint and diff whitespace checks pass; the scoped Svelte check reports 0 errors and 7 existing warnings. desktop/mobile, reversible horizontal scroll, reduced motion, source dialogs, flavor isolation, workshop links, search/favorites/queue/reset and mobile keyboard panel checks passed. representative screenshots are in `artifacts/homepage-redesign`. real playlist playback remains unverified.

built-with component links and the separate starter remain deferred. no audio extraction, backend, OAuth or metadata service is part of this direction. homepage flavor selection is preview-only and carries into the workshop through the example/flavor URL parameters.

this is a handoff for the next collaborator, not a task queue or permission to resume old work. ask what the user wants next, then keep the work scoped to that request.

## where the project context lives

- [AGENTS.md](AGENTS.md): project rules, collaboration, permissions and gallery requirements.
- [DESIGN.md](DESIGN.md): visual personality, inspirations, composition standards and what to avoid.
- [DOCUMENTATION.md](DOCUMENTATION.md): Loafkit's prose and example-copy voice, documentation structure and source-backed API references. use `write-as-wheatwhole`, including its STYLE/samples, rather than the older WRITING_STYLE.md guide.
- [PRODUCT.md](PRODUCT.md): the library/site purpose and the roles of home, docs, gallery and workshop.
- [COMPONENTS.md](COMPONENTS.md): implementation conventions and public prop naming. inspect the actual implementation and exports for the component being used.

keep project-specific facts and preferences in these files, not Mnemosyne. update the guide that owns the subject rather than copying the same rules into every document. use this handoff for temporary state and unresolved work.

## working together

Croissant coordinates and reviews; Codex normally owns investigation and implementation. 

a short brief and the established launcher/session should be enough for a routine handoff. let Codex read the code. don't spend minutes recreating launchers, investigating the same files in parallel or polling progress. keep required permission and usage safeguards, but don't turn them into a new setup project each time.

when the user is brainstorming, discuss ideas. don't launch implementation or a design process. when the user requests code-only work, keep it to edits and source/diff review and state that rendered behavior is unverified. don't turn that task-specific limit into a permanent testing policy.

## current snapshot

this handoff concerns the `loaf-web` checkout, not the older `loaf-web-docs-fresh` checkout. the branch was `main` when this note was prepared. the working tree contains substantial existing changes across source, docs, artwork, configuration and tests, including deleted and untracked files. recheck current state before editing; don't reset, clean or restore files wholesale from an old baseline.

- the package version is `1.1.0`. the version change updated package.json and the root package-lock.json entries only. this chat did not publish, tag or push that bump; don't infer registry or release status from the local number.
- the site/toolchain migrated to SvelteKit 3, Vite 8, vite-plugin-svelte 7, TypeScript 6 and svelte-package 3. configuration moved into vite.config.ts, and tsconfig.json extends `$app/tsconfig`. Loafkit remains a Svelte 5 component library; don't describe it as requiring consumers to use Kit 3. compatibility with the oldest advertised consumer Svelte version has not been verified here.
- `--loaf-info` defaults to `#4273FA`, with Callout, flavor and workshop integration added in earlier work.
- multiline Input gained native `rows` and `cols` props. rows defaults to 4; explicit cols uses intrinsic sizing within width constraints. gallery/API examples were updated. this change received source review, not rendered verification.
- compact anime/manga hides its status filter and search. compact event-form changes also remain local. whether the reduced event form still shows a fair enough mix of field types was not fully settled; don't silently expand that work.
- the first ten new homepage cards were rejected for being mostly isolated controls and using bare labels/checkbox markup. their replacements are composed signup, sign-in, RSVP, reading shelf, grocery list, bill splitting, help request, outdoor planning, recipe scaling and garden-editor examples. signup uses Field/FieldLabel/FieldDescription and Checklist's required terms item. focused gallery coverage was updated, with no workshop registration. the replacement received source/diff review only.
- an untracked `src/routes/banner/` and other concurrent changes were present. their ownership and verification were not audited in this handoff; preserve them. the earlier repository-artwork conversation was brainstorming, not blanket authorization for more banner work.



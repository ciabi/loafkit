# continuing Loafkit in a new chat

this is a handoff for the next collaborator, not a task queue or permission to resume old work. ask what the user wants next, then keep the work scoped to that request.

## where the project context lives

- [AGENTS.md](AGENTS.md): project rules, collaboration, permissions and gallery requirements.
- [DESIGN.md](DESIGN.md): visual personality, inspirations, composition standards and what to avoid.
- [DOCUMENTATION.md](DOCUMENTATION.md): Loafkit's prose and example-copy voice, documentation structure and source-backed API references. use `write-as-wheatwhole`, including its STYLE/samples, rather than the older WRITING_STYLE.md guide.
- [PRODUCT.md](PRODUCT.md): the library/site purpose and the roles of home, docs, gallery and workshop.
- [COMPONENTS.md](COMPONENTS.md): implementation conventions and public prop naming. inspect the actual implementation and exports for the component being used.

keep project-specific facts and preferences in these files, not Mnemosyne. update the guide that owns the subject rather than copying the same rules into every document. use this handoff for temporary state and unresolved work.

## working together

Croissant coordinates and reviews; Codex normally owns investigation and implementation. the user has repeatedly requested Luna 6 / medium for recent UI work. honor the requested model and effort without changing saved Codex settings.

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

## verification and unresolved work

an earlier full quality run passed lint and source checking (0 errors, 33 warnings), then stopped with 93 passing tests and one failing Selector positioning test. packaging and build were not reached in that run. these are historical results, not the current checkout's verified status.

the earlier picker/Selector investigation was explicitly stopped. don't resume it or change its test expectations just to clear a gate without a new request. the later showcase and Input tasks were code-only, so don't report them as tested or visually verified.

no new commit, push, publication, deployment or release is authorized by this handoff. don't restart an old worker merely because its task appears in the history.

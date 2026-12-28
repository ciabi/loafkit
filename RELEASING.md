# releasing Loafkit UI

one GitHub release publishes the same built library as `@ciabi/loafkit-ui` and `@ciabi/loaf-web`.
the release workflow runs the clean preflight, then publishes both staged packages from that
checked copy. both names use the version in the root `package.json`.

## trusted publishing

both packages use GitHub Actions trusted publishing. if the repository or workflow changes,
check the trusted publisher on both npm package settings pages:

- organization: `ciabi`
- repository: `loafkit`
- workflow filename: `release.yml`
- environment: `npm`

the GitHub `npm` environment must allow the release job to run. the workflow uses Node 24 on a
GitHub-hosted runner with `contents: read` and `id-token: write`. it doesn't need an npm token
stored in the repository.

## release notes

compare the release against the previous published version. describe each new capability once,
and reserve fixes for bugs that were already shipped. keep development and recovery history in
commit notes, and put unresolved work in a release checklist. for breaking changes, show how to
move from the old usage to the new one.

for the site, add `src/routes/updates/[[version]]/releases/<version>.svx` (no `v` prefix).
set `title` and `date` (`YYYY-MM-DD`, in quotes) in the frontmatter, then write the notes in
Markdown. `/updates/` picks the highest version automatically, and `/updates/<version>/` stays
linked to that release. keep the root `CHANGELOG.md` for the packages.

## each release


`MIGRATING.md` ships with both packages. stage only after rebuilding the library; old `.release/`
directories don't establish that the current source is packed. check the individual native icons,
their Hugeicons notice, declarations, style exports and both package names in the consumer smoke.
the full icon catalog belongs to site development dependencies. site compositions, bundled site
artwork and the site's flavor presets are excluded; consumers supply their own registrations.

1. check the published versions with `npm view @ciabi/loafkit-ui versions --json` and
   `npm view @ciabi/loaf-web versions --json`. update the root version, lockfile and changelog.
   use a version higher than every published version under **both** names.
2. run `npm run release:preflight`. it installs and checks a fresh copy of your current source,
   including uncommitted changes and non-ignored untracked files. both CI workflows use this
   command too. keep the source unchanged while the copy is being made.
3. commit the changes, tag the exact version as `v<package-version>`, and create **one** GitHub
   release from that tag.
4. check that the `Release` workflow publishes both names and that both npm package pages show the
   same version. the workflow refuses to publish if the tag differs from `package.json`.

## what the preflight checks

you need Git and Node 24, matching CI. the preflight copies source files listed by Git into a
temporary directory, without your local dependencies, build output or release staging. deleted
files stay deleted. environment files, local npm configuration and common credential files are
not copied; symbolic links and submodules are rejected rather than followed. ignored source
files aren't included, so add any required source to Git before releasing.

inside that copy it runs `npm ci --include=dev`, the advisory formatting check,
`npm run quality`, then `npm run smoke:consumer`. quality includes lint, type checking, tests,
packaging, publint and the site build. formatting differences are reported without stopping the
run, just as they were in the Quality workflow; formatting-tool errors still stop it.
the smoke check installs the freshly packed packages in a separate consumer app.

the temporary copy is removed on success or a handled failure. your checkout's `node_modules`,
`dist`, `.svelte-kit` and `.release` are left alone. this catches dependencies on leftover build
files, but it doesn't emulate Linux on Windows or remove differences in your shell environment.
an interrupted process can leave a temporary copy behind.

to inspect the exact packages that passed, run `npm run release:preflight -- --keep`. it prints
the checked `.release` directory and a cleanup command. use that printed path for dry runs or
manual recovery, not the `.release` directory in your working checkout. the Release workflow
uses this mode, publishes both checked packages, then removes its temporary copy.

`npm run quality` and `npm run smoke:consumer` still work for local iteration, but they aren't
clean-checkout checks. use `release:preflight` before tagging; the existing root publish hook
doesn't replace it. packages staged for publication have their scripts removed.

## if only one package publishes

don't move the tag, bump the version or rerun the whole release job. the workflow always tries
both packages in order, and npm won't accept a version that's already published.

the commands below recover the current stable release and update `latest`. don't use them for
an older release or prerelease without choosing the appropriate npm tag first.

1. check the workflow logs and both npm version lists to identify the missing package. fix the
   reported cause before publishing again.
2. use a separate clean checkout of the **same release tag**. run
   `npm run release:preflight -- --keep` and note the checked `.release` path it prints.
3. run `npm login` and complete npm's authentication prompts. this uses your maintainer access, not the workflow's trusted
   publisher identity.
4. dry-run and publish **only the missing package**:
   - missing `@ciabi/loafkit-ui`: run `npm pack "<checked-release-dir>/loafkit-ui" --dry-run`, then
     `npm publish "<checked-release-dir>/loafkit-ui" --access public`.
   - missing `@ciabi/loaf-web`: run `npm pack "<checked-release-dir>/loaf-web" --dry-run`, then
     `npm publish "<checked-release-dir>/loaf-web" --access public`.
   replace `<checked-release-dir>` with the printed path. run the printed cleanup command after
   recovery is complete.
5. confirm both npm version lists contain the release version. if this was the current stable
   release, also check `npm view @ciabi/loafkit-ui dist-tags --json` and
   `npm view @ciabi/loaf-web dist-tags --json` point `latest` to that version.

if your account can't publish manually, stop and ask a package maintainer to recover it. the
current workflow has no missing-package-only retry mode; fixing its trusted publisher alone
doesn't make rerunning a partial release safe. don't unpublish the successful package.

# releasing Loafkit UI

one GitHub release publishes the same built library as `@ciabi/loafkit-ui` and `@ciabi/loaf-web`.
the release workflow runs quality and the packed consumer smoke check once, then publishes both
staged packages. both names use the version in the root `package.json`.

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

## each release

the next release is `1.0.0`, the first stable version. it includes breaking prop and CSS
migrations from `0.2.1`; see `MIGRATING.md`. don't move or reuse the existing `v0.2.1` tag.
the changelog stays marked “unreleased” until the release is published. after 1.0, breaking
public API changes require a new major version.

`MIGRATING.md` ships with both packages. stage only after rebuilding the library; old `.release/`
directories don't establish that the current source is packed. check the individual native icons,
their Hugeicons notice, declarations, style exports and both package names in the consumer smoke.
the full icon catalog belongs to site development dependencies. site compositions, bundled site
artwork and the site's flavor presets are excluded; consumers supply their own registrations.

1. check the published versions with `npm view @ciabi/loafkit-ui versions --json` and
   `npm view @ciabi/loaf-web versions --json`. update the root version, lockfile and changelog.
   use a version higher than every published version under **both** names.
2. run `npm ci`, `npm run quality`, and `npm run smoke:consumer`. inspect both dry runs with
   `npm pack .release/loafkit-ui --dry-run` and `npm pack .release/loaf-web --dry-run`.
3. commit the changes, tag the exact version as `v<package-version>`, and create **one** GitHub
   release from that tag.
4. check that the `Release` workflow publishes both names and that both npm package pages show the
   same version. the workflow refuses to publish if the tag differs from `package.json`.

## if only one package publishes

don't move the tag, bump the version or rerun the whole release job. the workflow always tries
both packages in order, and npm won't accept a version that's already published.

the commands below recover the current stable release and update `latest`. don't use them for
an older release or prerelease without choosing the appropriate npm tag first.

1. check the workflow logs and both npm version lists to identify the missing package. fix the
   reported cause before publishing again.
2. use a separate clean checkout of the **same release tag**. run `npm ci`, `npm run quality`
   and `npm run smoke:consumer`. the smoke check stages both packages in `.release/`.
3. run `npm login` and complete npm's authentication prompts. this uses your maintainer access, not the workflow's trusted
   publisher identity.
4. dry-run and publish **only the missing package**:
   - missing `@ciabi/loafkit-ui`: run `npm pack .release/loafkit-ui --dry-run`, then
     `npm publish .release/loafkit-ui --access public`.
   - missing `@ciabi/loaf-web`: run `npm pack .release/loaf-web --dry-run`, then
     `npm publish .release/loaf-web --access public`.
5. confirm both npm version lists contain the release version. if this was the current stable
   release, also check `npm view @ciabi/loafkit-ui dist-tags --json` and
   `npm view @ciabi/loaf-web dist-tags --json` point `latest` to that version.

if your account can't publish manually, stop and ask a package maintainer to recover it. the
current workflow has no missing-package-only retry mode; fixing its trusted publisher alone
doesn't make rerunning a partial release safe. don't unpublish the successful package.

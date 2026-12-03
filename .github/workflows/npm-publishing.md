# npm engine packages

The release workflow publishes `churaverse-engine-client` and `churaverse-engine-server`. The `@churaverse/*` workspace packages keep their existing release process.

1. Set up the `npm-release` GitHub Environment with deployments restricted to `main`. Enable GitHub Actions to create pull requests in the repository settings.
2. In the settings for both npm packages, register GitHub Trusted Publishing for owner `churadata`, repository `churaverse`, workflow `publish.yml`, and environment `npm-release`. Allow direct `npm publish` for this workflow.
3. Set the GitHub repository variable `NPM_RELEASE_ENABLED` to `true` when ready. A push to `main` or a manual run on `main` then manages the release PR or publishes the approved versions. npm generates provenance from the public source revision.

For a change that needs a release, run `mise run changeset` and commit the generated changeset. Review the versions and changelogs in the generated release PR. If GitHub puts its checks in an approval-required state, a maintainer must approve the runs before merging it.

`pnpm release --pack-only` checks the publish plan and packs the engine tarballs without uploading them. The release script validates package names before packing and uses only the resulting tarballs when publishing.

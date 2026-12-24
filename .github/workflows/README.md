# CI and container images

`Quality check` runs on PRs from branches in this repository and on pushes to `main`. It uses a read-only token. Keep write access restricted to the Churaverse team and require approval for workflows from all outside contributors. To run these checks for a fork contribution, a maintainer can review the changes and bring them into a branch in this repository. Require the quality check on `main` after the first successful run, and require code-owner review for CI and build changes.

## Secret scan

`Secret scan` and `Internal refs` run the same checks as the pre-commit hooks (`scripts/secret-scan/scan.sh`), so changes that skipped the hooks do not reach `main`. They do not prevent leaks: by the time CI runs, the pushed commits, the branch name and the PR text are already public. GitHub push protection, which is enabled for this repository, blocks known provider tokens before the push.

| Workflow | Checks |
| --- | --- |
| `Secret scan` | The new commits of a PR, or the pushed range on `main`. A manual run scans the whole history. It also runs the rule tests in `scripts/secret-scan/test.sh` for PRs. |
| `Internal refs` | The branch name, the PR title and body, and each commit message. It reruns when the PR title or body is edited. |

Both workflows run the scanner, rules, exclusions and tool versions from the base branch, not from the PR, so a PR cannot weaken its own checks. They run on PRs from forks too, with a read-only token and no secrets. The logs are public, so the output shows only the rule, file and line, never the matched value.

## Deployments

The image workflows build `frontend`, `backend` and `backend_livekit` for `linux/arm64` and push them to GHCR with `GITHUB_TOKEN`. Each image is first tagged with the short SHA of the last commit that touched it, and an existing tag is reused instead of rebuilt. The deployment repository's Argo CD Image Updater follows the environment tags below. The workflows skip pull requests from forks.

| Workflow | Trigger | Packages | Environment tag |
| --- | --- | --- | --- |
| `deploy` | Push to `main`, or `prod-update` dispatch | `churaverse-prod/*` | `v1.0.<first-parent commit count>` (only for `main`) |
| `EKS dev` | `dev` label on a PR | `churaverse-dev/*` | `develop-<unix time>-<sha8>` |
| `EKS preview` | `preview` label on a PR | `churaverse-dev/*` | `pr-<number>-<unix time>-<sha8>` |

`EKS dev` force-pushes the labeled PR head to the `develop` branch, which the dev environment uses for the chart. Only one PR can use dev at a time. Labeling another PR moves dev to that PR. Removing the label or closing the PR resets `develop` to `main`, and a manual dispatch does the same. The push uses the `DEVELOP_DEPLOY_KEY` secret, a deploy key with write access, because `GITHUB_TOKEN` cannot push commits that change workflow files.

`EKS preview` builds images and then force-pushes the PR head to `preview/pr-<number>`. The deployment repository creates and removes the preview environment for each labeled PR and reads the chart from that branch, not from the PR head. Argo CD cannot tell fork PRs apart, so this keeps a chart pushed to a fork out of the cluster even if a fork PR gets the `preview` label. `EKS preview cleanup` deletes the branch when the label is removed or the PR is closed, and shares the concurrency group of `EKS preview`, so this also cancels a running build. GitHub does not run `pull_request` workflows for PRs with merge conflicts, so it also runs on every push to `main` and on manual dispatch, and deletes any `preview/*` branch whose PR is closed or no longer labeled. It does not use `pull_request_target`, which GitHub blocks on public repositories by default. Only these workflows should write to `develop` and `preview/*`.

The packages must stay public so that the cluster can pull them without credentials.

## npm packages

`npm publish` (`publish.yml`) releases `churaverse-engine-client` and `churaverse-engine-server` from `main`. The `@churaverse/*` workspace packages are not published by this workflow.

1. When you change an engine package, run `mise run changeset`, choose patch, minor or major, and commit the generated `.changeset/*.md` file with your change. Its text goes into the CHANGELOG. Changes that do not need a release do not need a changeset. While the version is `0.x`, use minor for breaking changes, because `^0.1.0` accepts `0.1.x` but not `0.2.0`.
2. After the change reaches `main`, the workflow opens or updates a release PR from `changeset-release/main` with the new versions and CHANGELOG entries. Because `GITHUB_TOKEN` creates this PR, a maintainer must click "Approve workflows to run" to start the required checks, and again after each update.
3. Merging the release PR publishes the packages to npm with provenance and creates a tag and a GitHub Release for each one. If publishing fails partway, rerun the failed job. Versions that are already on npm are skipped.

The workflow uses Trusted Publishing, so there is no npm token. It needs this one-time setup:

- In the repository settings, create the `npm-release` environment with deployments restricted to `main`, and enable "Allow GitHub Actions to create and approve pull requests". Create the environment before the first release. GitHub otherwise creates it without the branch restriction.
- In the settings of both npm packages, add a trusted publisher with owner `churadata`, repository `churaverse`, workflow `publish.yml` and environment `npm-release`, and allow `npm publish`. Do this shortly before the first release, because npm removes a trusted publisher that has not published successfully within two days.

The workflow does not use `changesets/action`, because this repository only allows actions from GitHub and verified creators.

## Dependency updates and Helm

Dependabot tracks pnpm and GitHub Actions. Only non-draft minor/patch PRs from Dependabot are eligible for automatic merge after `Quality check` succeeds for the same commit. Branch protection still applies.

`Helm chart` lints, renders and packages chart changes. Maintainers can publish a Chart.yaml version from `main` with `Publish Helm chart`, to `oci://ghcr.io/churadata/churaverse-charts/churaverse`.

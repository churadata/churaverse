# CI and container images

`Quality check` runs on PRs from branches in this repository and on pushes to `main`. It uses a read-only token. Keep write access restricted to the Churaverse team and require approval for workflows from all outside contributors. To run these checks for a fork contribution, a maintainer can review the changes and bring them into a branch in this repository. Require the quality check on `main` after the first successful run, and require code-owner review for CI and build changes.

`Build GHCR images` starts by manual dispatch on `main`. Both the original actor and the user who starts a rerun must be active members of the Churaverse team. Configure a `ci-authorization` GitHub Environment restricted to `main` and store the `CI_TEAM_READ_TOKEN` there with organization Members read access. The optional variable `CI_TEAM_SLUG` defaults to `churaverse`.

Before dispatching the workflow, configure the `development` and `production` GitHub Environments with deployment restricted to `main`. Put `GHCR_PUBLISH_USER` and `GHCR_PUBLISH_TOKEN` in each environment. Scope the credentials to the corresponding GHCR packages, with production credentials available only in `production`. Grant the cluster pull credentials read access separately.

The workflow publishes `frontend`, `backend`, and `backend_livekit` under `churaverse-dev` or `churaverse-prod`, with a `sha-<full commit SHA>` tag. Verify the three image manifests are available before using the tags. Publishing by itself does not apply any cluster changes.

## PR previews

Create a `preview` label and a `preview` GitHub Environment restricted to `main`. The environment needs `GHCR_PUBLISH_USER` and `GHCR_PUBLISH_TOKEN` scoped to private preview packages. Keep preview deployment settings and credentials in the deployment repository.

Apply `preview` to an open, non-draft PR from a branch in this repository. The workflow verifies the labeler's team membership and pins the build to that commit. The packages under `churaverse-preview` use `pr-<number>-sha-<full commit SHA>` tags. Remove and reapply the label to request a build after pushing another commit. The deployment configuration must check the current label, PR state and SHA and use the preview packages only after all three images are available.

## Dependency updates and Helm

Dependabot tracks pnpm and GitHub Actions. Only non-draft minor/patch PRs from Dependabot are eligible for automatic merge after `Quality check` succeeds for the same commit. Branch protection still applies.

`Helm chart` lints, renders and packages chart changes once the chart is present. Maintainers can publish a Chart.yaml version from `main` with `Publish Helm chart`, to `oci://ghcr.io/churadata/churaverse-charts/churaverse`.

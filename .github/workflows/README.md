# CI and container images

`Quality check` runs on PRs from branches in this repository and on pushes to `main`. It uses a read-only token. Keep write access restricted to the Churaverse team and require approval for workflows from all outside contributors. To run these checks for a fork contribution, a maintainer can review the changes and bring them into a branch in this repository. Require the quality check on `main` after the first successful run, and require code-owner review for CI and build changes.

`Build GHCR images` starts by manual dispatch on `main`. Both the original actor and the user who starts a rerun must be active members of the Churaverse team. A repository secret `CI_TEAM_READ_TOKEN` with organization Members read access is required. The optional variable `CI_TEAM_SLUG` defaults to `churaverse`.

Before dispatching the workflow, configure the `development` and `production` GitHub Environments with deployment restricted to `main`. Put `GHCR_PUBLISH_USER` and `GHCR_PUBLISH_TOKEN` in each environment. Scope the credentials to the corresponding GHCR packages, with production credentials available only in `production`. Grant the cluster pull credentials read access separately.

The workflow publishes `frontend`, `backend`, and `backend_livekit` under `churaverse-dev` or `churaverse-prod`, with a `sha-<full commit SHA>` tag. Verify the three image manifests are available before using the tags. Deployment configuration and preview/dev labels are handled in the deployment rollout. Publishing by itself does not apply any cluster changes.

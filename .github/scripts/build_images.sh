#!/bin/bash
# =============================================================
# frontend / backend / backend_livekit のイメージを GHCR にビルドして push する
# 使い方: build_images.sh <dev|prod> [--no-push]
#
# タグは各アプリに関係するパスを最後に変更したコミットの短縮SHA。
# 同じタグのイメージが既にあればビルドしない(変更の無いアプリは前のイメージを使い回す)。
# 実行後、tag_*.sh が読む image_tags.env を書き出す。
# =============================================================
set -e

ENV="${1:?Usage: build_images.sh <dev|prod> [--no-push]}"
if [[ "$ENV" != "dev" && "$ENV" != "prod" ]]; then
  echo "Error: ENV must be 'dev' or 'prod'" >&2
  exit 1
fi

if [[ "${2:-}" == "--no-push" ]]; then
  export NO_PUSH=true
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/build_images_common.sh"

NAMESPACE="churaverse-${ENV}"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
if ! NODE_VERSION=$("${REPO_ROOT}/scripts/read-node-version.sh"); then
    echo "Error: Failed to read Node.js version" >&2
    exit 1
fi
# build_images_common.sh の docker_build_and_push が使う
export NODE_VERSION

FRONTEND_TAG=$(git log -n 1 --pretty=format:%h -- ./apps/frontend ./packages/engine-client ./packages/plugins-client ./.mise.toml ./pnpm-lock.yaml ./package.json ./tsconfig.base.json)
BACKEND_TAG=$(git log -n 1 --pretty=format:%h -- ./apps/backend ./packages/engine-server ./packages/plugins-server ./.mise.toml ./pnpm-lock.yaml ./package.json ./tsconfig.base.json)
BACKEND_LIVEKIT_TAG=$(git log -n 1 --pretty=format:%h -- ./apps/backend_livekit ./.mise.toml ./pnpm-lock.yaml ./package.json)

echo "🔍 Image tags"
echo "  frontend: ${FRONTEND_TAG}"
echo "  backend: ${BACKEND_TAG}"
echo "  backend_livekit: ${BACKEND_LIVEKIT_TAG}"

# tag_*.sh が読む
cat > image_tags.env <<EOF
FRONTEND_TAG=${FRONTEND_TAG}
BACKEND_TAG=${BACKEND_TAG}
BACKEND_LIVEKIT_TAG=${BACKEND_LIVEKIT_TAG}
EOF

build_one() {
    local component=$1 tag=$2
    local repo="${NAMESPACE}/${component}"
    if [[ "${NO_PUSH:-false}" != "true" ]] && check_image_exists "$repo" "$tag"; then
        echo "✅ ${repo}:${tag} already exists. Skipping."
        return 0
    fi
    docker_build_and_push "$repo" "$tag" "./apps/${component}/Dockerfile"
}

build_one frontend "$FRONTEND_TAG"
build_one backend "$BACKEND_TAG"
build_one backend_livekit "$BACKEND_LIVEKIT_TAG"

echo ""
echo "✅ All builds completed successfully"

#!/bin/bash
# =============================================================
# 共通スクリプト: GHCR へのイメージビルドとタグ付け
# このスクリプトは直接実行せず、build_images.sh / tag_*.sh から source して使う
# =============================================================

set -e

OWNER="${GITHUB_REPOSITORY_OWNER:-churadata}"
REGISTRY="ghcr.io/${OWNER,,}"
SOURCE_URL="https://github.com/${GITHUB_REPOSITORY:-churadata/churaverse}"

# (関数)イメージ存在チェック
check_image_exists() {
    local repo=$1
    local tag=$2
    docker buildx imagetools inspect "${REGISTRY}/${repo}:${tag}" > /dev/null 2>&1
}

# (関数)EKS が使う3イメージに別名のタグを付ける
# build_images.sh が書き出す image_tags.env のタグを元にする
add_eks_image_tag() {
    local namespace=$1
    local new_tag=$2
    if [[ ! -f ./image_tags.env ]]; then
        echo "Error: image_tags.env が無い。先に build_images.sh を同じディレクトリで実行すること。" >&2
        return 1
    fi
    source ./image_tags.env
    for entry in "frontend:${FRONTEND_TAG}" "backend:${BACKEND_TAG}" "backend_livekit:${BACKEND_LIVEKIT_TAG}"; do
        local component="${entry%%:*}"
        local src_tag="${entry##*:}"
        local repo="${namespace}/${component}"
        if check_image_exists "$repo" "$new_tag"; then
            echo "✅ ${repo}:${new_tag} already exists. Skipping."
            continue
        fi
        echo "🏷  ${repo}:${src_tag} -> :${new_tag}"
        docker buildx imagetools create --tag "${REGISTRY}/${repo}:${new_tag}" "${REGISTRY}/${repo}:${src_tag}"
    done
}

# (関数)Dockerビルド＆プッシュ
# NO_PUSH=true の場合はレジストリへ push せず --load のみ
docker_build_and_push() {
    local repo=$1
    local tag=$2
    local dockerfile=$3
    local image="${REGISTRY}/${repo}:${tag}"
    local docker_args=(
        -f "$dockerfile"
        --platform linux/arm64
        --target production
        --build-arg "NODE_VERSION=${NODE_VERSION}"
        # パッケージをこのリポジトリに紐づける
        --label "org.opencontainers.image.source=${SOURCE_URL}"
        --label "org.opencontainers.image.revision=$(git rev-parse HEAD)"
        -t "$image"
    )

    if [[ "${NO_PUSH:-false}" == "true" ]]; then
        docker_args+=(--load)
    else
        docker_args+=(--push)
    fi

    echo "🔨 Building $repo:$tag..."
    docker buildx build "${docker_args[@]}" . || { echo "❌ Docker build failed for $repo:$tag"; return 1; }
    echo "✅ Done $repo:$tag"
}

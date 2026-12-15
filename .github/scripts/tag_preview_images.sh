#!/bin/bash
# =============================================================
# PR のイメージに pr-<PR番号>-<UNIX時刻10桁>-<head SHA 先頭8文字> のタグを付ける
# preview 環境(churaverse-pr-<PR番号>)の Image Updater が名前順で一番後ろのものを追う。
# 使い回したイメージはビルド日時が古いため、ビルド日時ではなくタグを付けた時刻で順番を決める
# =============================================================
set -euo pipefail

: "${PR_NUMBER:?PR_NUMBER is required}"
: "${HEAD_SHA:?HEAD_SHA is required}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/build_images_common.sh"

PREVIEW_TAG="pr-${PR_NUMBER}-$(date +%s)-${HEAD_SHA:0:8}"
add_eks_image_tag "churaverse-dev" "$PREVIEW_TAG"

echo "✅ preview tag: ${PREVIEW_TAG}"
if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
    echo "preview のタグ: \`${PREVIEW_TAG}\`" >> "$GITHUB_STEP_SUMMARY"
fi

#!/bin/bash
# =============================================================
# dev に載せたイメージに develop-<UNIX時刻10桁>-<SHA 先頭8文字> のタグを付ける
# dev の Image Updater が名前順で一番後ろのものを追う。
# 載せ替えでは以前ビルドしたイメージ(main など)に戻ることもあり、ビルド日時では
# 順番が決まらないため、タグを付けた時刻で順番を決める(preview と同じ考え方)。
# =============================================================
set -euo pipefail

: "${HEAD_SHA:?HEAD_SHA is required}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/build_images_common.sh"

DEV_TAG="develop-$(date +%s)-${HEAD_SHA:0:8}"
add_eks_image_tag "churaverse-dev" "$DEV_TAG"

echo "✅ dev tag: ${DEV_TAG}"
if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
    echo "dev のタグ: \`${DEV_TAG}\`" >> "$GITHUB_STEP_SUMMARY"
fi

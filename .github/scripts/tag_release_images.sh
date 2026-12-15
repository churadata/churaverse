#!/bin/bash
# =============================================================
# main のイメージに v1.0.<N> のリリース番号タグを付ける
# N は main の first-parent のコミット数。本番の Image Updater がこの番号を追う
# =============================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/build_images_common.sh"

# prod-update は任意のブランチで実行できるため、main 以外のイメージには付けない
if [[ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]]; then
    echo "HEAD が origin/main ではないため、リリース番号のタグは付けない。"
    exit 0
fi

VERSION="v1.0.$(git rev-list --count --first-parent HEAD)"
add_eks_image_tag "churaverse-prod" "$VERSION"

echo "✅ release version: ${VERSION}"
if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
    echo "リリース番号: \`${VERSION}\`" >> "$GITHUB_STEP_SUMMARY"
fi

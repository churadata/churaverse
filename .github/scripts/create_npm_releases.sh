#!/bin/bash
# npm へ公開したパッケージの GitHub Release とタグを作る
set -euo pipefail

for tag in $PACKAGES; do
    name="${tag%@*}"
    version="${tag##*@}"
    if gh release view "$tag" >/dev/null 2>&1; then
        echo "${tag} は作成済みです。"
        continue
    fi
    notes=$(awk -v heading="## ${version}" '
        $0 == heading { found = 1; next }
        /^## / { found = 0 }
        found
    ' "packages/${name#churaverse-}/CHANGELOG.md")
    # Latest はアプリのリリースのままにする
    gh release create "$tag" --target "$GITHUB_SHA" --title "$tag" --notes "$notes" --latest=false
done

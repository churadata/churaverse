#!/usr/bin/env bash
# CI で、このスクリプトがあるリポジトリの .mise.toml の版の Betterleaks と TruffleHog を入れ、PATH に足す。
# このリポジトリは GitHub 製と認証済み作成者の action しか使えないため、mise-action ではなく
# 公式のインストーラー(本体のチェックサムを確かめる)で mise を入れる。
set -euo pipefail

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
export MISE_VERSION=v2026.12.9
curl -fsSL https://mise.run | sh
mise="$HOME/.local/bin/mise"
cd "$root"
"$mise" trust .mise.toml
"$mise" install betterleaks trufflehog
for tool in betterleaks trufflehog; do
  dirname "$("$mise" which "$tool")" >> "$GITHUB_PATH"
done

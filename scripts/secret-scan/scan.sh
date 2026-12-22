#!/usr/bin/env bash
# 秘密情報・社内の情報・AWS の環境の情報を検査する。コミット前のフック(lefthook.yml)とCIが共通で使う。
# 見つけた値そのものは出さず、検知の種類と場所だけを出す(CI のログは公開されるため)。
#
#   scan.sh staged                         ステージした変更(コミット前)
#   scan.sh git [<base> <head>]            base..head のコミット。省略すると全履歴
#   scan.sh text <名前> [--commit-msg-file]  標準入力の文章(ブランチ名・PR・コミットメッセージ)
#
# カレントディレクトリの git リポジトリを検査する。ルール(.betterleaks.toml)・除外(.betterleaksignore)・
# ツールの版(.mise.toml)は、このスクリプトがあるリポジトリのものを使う。CI では main のものを使い、
# PR が自分の検査を緩められないようにする。
set -euo pipefail

here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
root=$(cd "$here/../.." && pwd)
config="$root/.betterleaks.toml"
template="$here/finding.tmpl"

# .mise.toml で固定した版のツールを探す。版が違うものは使わない
tool_path() {
  local tool=$1 want bin
  want=$(awk -F'"' -v t="$tool" '$1 ~ "^"t"[[:space:]]*=" { print $2 }' "$root/.mise.toml")
  for bin in "$(mise which "$tool" 2>/dev/null || true)" "$(command -v "$tool" || true)"; do
    [ -n "$bin" ] || continue
    if { "$bin" version 2>&1 || "$bin" --version 2>&1; } | grep -qF "$want"; then
      echo "$bin"
      return
    fi
  done
  echo "❌ ${tool} ${want} が見つかりません。リポジトリのルートで 'mise install' を実行してください。" >&2
  exit 1
}

found=0

# Betterleaks。検知の種類・ファイル・行・コミットだけを出す
betterleaks_scan() {
  local label=$1
  shift
  local out
  out=$("$(tool_path betterleaks)" "$@" --config "$config" --gitleaks-ignore-path "$root" \
    --no-banner --log-level error --exit-code 0 \
    --report-format template --report-template "$template" --report-path -)
  [ -n "$out" ] || return 0
  found=1
  while IFS='|' read -r rule file line commit _; do
    if [ -n "$file" ]; then
      echo "❌ ${file}:${line} ${rule}${commit:+ (コミット ${commit:0:8})}" >&2
    else
      echo "❌ ${label}${line}行目 ${rule}" >&2
    fi
  done <<<"$out"
}

# TruffleHog。使える鍵と、使えるか確かめられなかった鍵だけを止める
trufflehog_scan() {
  local bin out status=0
  bin=$(tool_path trufflehog)
  # コミット前のモードでは、見つけると 183 で終わる
  out=$("$bin" git file://. --results=verified,unknown --json --no-update "$@" 2>/dev/null) || status=$?
  if [ "$status" != 0 ] && [ "$status" != 183 ]; then
    echo "❌ TruffleHog が異常終了しました(終了コード ${status})" >&2
    exit 1
  fi
  [ -n "$out" ] || return 0
  found=1
  if command -v jq >/dev/null 2>&1; then
    jq -r '"❌ \(.SourceMetadata.Data.Git.file):\(.SourceMetadata.Data.Git.line) \(.DetectorName) の鍵(\(if .Verified then "使える" else "確かめられなかった" end))"' <<<"$out" >&2
  else
    echo "❌ TruffleHog が鍵を $(grep -c . <<<"$out") 件見つけました(場所の表示には jq が要ります)" >&2
  fi
}

mode=${1:-}
case $mode in
  staged)
    betterleaks_scan "" git --pre-commit --staged .
    TRUFFLEHOG_PRE_COMMIT=1 trufflehog_scan --since-commit HEAD
    ;;
  git)
    if [ $# -ge 3 ]; then
      betterleaks_scan "" git --log-opts "$2..$3" .
      trufflehog_scan --since-commit "$2" --branch "$3"
    else
      betterleaks_scan "" git .
      trufflehog_scan
    fi
    ;;
  text)
    label=${2:?名前を指定してください}
    if [ "${3:-}" = --commit-msg-file ]; then
      # git が捨てるコメント行と、`git commit -v` の切り取り線(>8)より下の diff は見ない
      text=$(awk '/^# -+ >8 -+$/ { exit } !/^#/')
    else
      text=$(cat)
    fi
    betterleaks_scan "${label}の" stdin <<<"$text"
    ;;
  *)
    sed -n '2,8p' "${BASH_SOURCE[0]}" >&2
    exit 2
    ;;
esac

if [ "$found" = 1 ]; then
  echo "公開リポジトリに入れられない情報が見つかりました。本物の鍵なら発行元で無効にし、誤検知なら README の「コミット前の検査」に沿って除外してください。" >&2
  exit 1
fi

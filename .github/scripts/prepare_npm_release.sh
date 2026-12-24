#!/bin/bash
# changeset があればリリース用の PR を作り、無ければ npm に未公開のパッケージを出力する
set -euo pipefail

BRANCH="changeset-release/main"
TITLE="chore: npm パッケージのバージョンを更新する"
PLAN="${RUNNER_TEMP}/publish-plan.json"
BODY="${RUNNER_TEMP}/release-pr.md"

if [[ -n "$(find .changeset -name '*.md' ! -name README.md)" ]]; then
    pnpm exec changeset version
fi
pnpm exec changeset publish-plan --output="$PLAN"
PACKAGES=$(jq -r '[.plan | flatten | .[] | select(.kind == "publish") | "\(.name)@\(.version)"] | join(" ")' "$PLAN")

if [[ -z "$(git status --porcelain)" ]]; then
    echo "公開するパッケージ: ${PACKAGES:-なし}"
    echo "packages=${PACKAGES}" >> "$GITHUB_OUTPUT"
    exit 0
fi

git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git switch -C "$BRANCH"
git add --all
git commit -m "$TITLE"
git push --force origin "HEAD:refs/heads/${BRANCH}"

{
    echo "このPRをマージすると、次のパッケージをnpmへ公開します。変更内容は各パッケージの\`CHANGELOG.md\`の差分を見てください。"
    echo
    for package in $PACKAGES; do
        echo "- \`${package}\`"
    done
    echo
    echo "このPRは自動で作られています。mainに新しいchangesetが入ると更新されます。"
    echo "CIは、書き込み権限のある人が「Approve workflows to run」を押すと動きます。"
} > "$BODY"

number=$(gh pr list --head "$BRANCH" --base main --state open --json number --jq '.[0].number // empty')
if [[ -n "$number" ]]; then
    gh pr edit "$number" --title "$TITLE" --body-file "$BODY"
else
    gh pr create --head "$BRANCH" --base main --title "$TITLE" --body-file "$BODY"
fi

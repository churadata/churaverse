#!/usr/bin/env bash
set -euo pipefail

mode=${1:---pack-only}
if [[ $# -gt 1 || ( $mode != --pack-only && $mode != --publish ) ]]; then
  printf 'Usage: %s [--pack-only|--publish]\n' "$0" >&2
  exit 2
fi

work_dir=$(mktemp -d)
trap 'rm -rf "$work_dir"' EXIT
plan="$work_dir/publish-plan.json"
packages="$work_dir/packages"

pnpm exec changeset publish-plan --output="$plan"
node --input-type=module - "$plan" <<'JS'
import { readFileSync } from 'node:fs'

const allowed = new Set(['churaverse-engine-client', 'churaverse-engine-server'])
const { plan } = JSON.parse(readFileSync(process.argv[2], 'utf8'))
for (const item of plan.flat()) {
  if (item.kind !== 'publish' || !allowed.has(item.name)) {
    throw new Error(`Unexpected package in npm publish plan: ${item.name}`)
  }
}
JS

pnpm exec turbo run build --filter=churaverse-engine-client --filter=churaverse-engine-server --concurrency=4
pnpm exec changeset pack --from-publish-plan "$plan" --out-dir "$packages"
if [[ $mode == --pack-only ]]; then
  printf 'Engine release artifacts packed without publishing:\n'
  find "$packages" -name '*.tgz' -exec basename {} \;
else
  pnpm exec changeset publish --from-pack-dir "$packages"
fi

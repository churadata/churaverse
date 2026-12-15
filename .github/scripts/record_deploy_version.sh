#!/bin/bash
# frontend のデバッグ画面に出すデプロイバージョン(短縮SHA)を記録する
set -euo pipefail
git rev-parse --short HEAD > ./apps/frontend/deploy_version.txt

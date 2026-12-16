#!/usr/bin/env bash
# .betterleaks.toml の検知と除外の境界を確かめる回帰テスト。ルールやツールの版を変えたら実行する。
# 値はすべて架空。このファイル自体が検査に掛からないよう、検知される形は実行時に組み立てる。
set -uo pipefail

scan="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/scan.sh"
failed=0

check() {
  local want=$1 name=$2 text=$3 got
  if printf '%s\n' "$text" | bash "$scan" text テスト >/dev/null 2>&1; then got=pass; else got=block; fi
  if [ "$got" = "$want" ]; then
    echo "ok   ${name}"
  else
    echo "NG   ${name}(${want} のはずが ${got})"
    failed=1
  fi
}

rand() { LC_ALL=C tr -dc "$1" </dev/urandom | head -c "$2"; }
arn="arn"":aws"
aws="amazon""aws.com"
acct="1111""22223333"

# 止めるもの
check block "GitHub のトークン" "token = \"gh""p_$(rand 'A-Za-z0-9' 36)\""
# Betterleaks はアクセスキーIDとシークレットキーの組で止める(IDだけでは認証に使えないため止めない)
check block "AWS のアクセスキー" "aws_access_key_id = AK""IA$(rand 'A-Z2-7' 16)
aws_secret_access_key = $(rand 'A-Za-z0-9/+' 40)"
check block "秘密鍵" "-----BEGIN OPENSSH PRIVATE"" KEY-----
$(rand 'A-Za-z0-9+/' 70)
-----END OPENSSH PRIVATE KEY-----"
check block "アカウントID(環境変数)" "AWS_ACCOUNT_ID=${acct}"
check block "アカウントID(JSON)" "{\"accountId\": \"${acct}\"}"
check block "ECR のレジストリ" "image: ${acct}.dkr.ecr.ap-northeast-1.${aws}/app:v1"
check block "EKS のエンドポイント" "server: https://ABCDEF0123.gr7.ap-northeast-1.eks.${aws}"
check block "RDS のエンドポイント" "DB_HOST=mydb.abc123.ap-northeast-1.rds.${aws}"
check block "バケットのホスト名" "https://my-bucket.s3.ap-northeast-1.${aws}/a.png"
check block "S3 の URI" "aws s3 cp out s""3://my-bucket/x"
check block "IAM ロールの ARN" "role: ${arn}:iam::${acct}:role/app"
check block "アカウントが * の ARN" "Resource = \"${arn}:secretsmanager:*:*:secret:app/prod/*\""
check block "社内チケット番号" "fix: C""V-1234 の対応"
check block "Jira のリンク" "https://example.atlassian"".net/browse/X-1"
check block "Slack のリンク" "https://example.slack"".com/archives/C1/p1"

# 通すもの
check pass "AWS が公開しているイメージ" "FROM public.ecr.aws/docker/library/node:22-alpine"
check pass "変数名" "- name: AWS_REGION"
check pass "IRSA のアノテーションのキー" "eks.${aws}/role-arn: \"\""
check pass "共通のサービス(STS)" "audience: sts.${aws}"
check pass "共通のサービス(EC2)" "Principal: { Service: ec2.${aws} }"
check pass "共通のサービス(リージョン付き)" "endpoint: https://s3.ap-northeast-1.${aws}"
check pass "AWS が管理するポリシー" "${arn}:iam::aws:policy/ReadOnlyAccess"
check pass "ローカル用のサンプル値" "LIVEKIT_API_SECRET=secret"
check pass "公開 Issue の番号" "Fixes #123"
check pass "似た語" "OpenCV-4 と ACV-12"

exit "$failed"

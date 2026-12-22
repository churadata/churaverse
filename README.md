# ちゅらバース / Churaverse

ブラウザでアバターを動かし、会話やゲームを楽しめる2Dメタバースです。
Hugkun＆ちゅらデータのインターン学生チームが開発しています。

## できること

- 同じマップに集まり、アバターを動かして交流する
- テキストチャットや、距離に応じて音量が変わるボイスチャットで会話する
- カメラ映像や画面を共有する
- ミニゲームで遊ぶ

クライアントはPhaser・React・Vite、ゲームサーバーはExpress・Socket.IOを使用しています。
音声・映像の通信にはLiveKitを使い、各機能はプラグインとして実装しています。

## ローカルで動かす

### 必要なもの

- Git
- [mise](https://mise.jdx.dev/getting-started.html)
- DockerとDocker Compose
- ブラウザ（音声・映像の確認にはマイクやカメラ）

Node.jsと秘密情報の検査ツールのバージョンは[.mise.toml](.mise.toml)、pnpmのバージョンは[package.json](package.json)の`packageManager`で管理しています。
以下では[mise exec](https://mise.jdx.dev/cli/exec.html)を使い、指定されたNode.jsでコマンドを実行します。

### セットアップ

```bash
git clone https://github.com/churadata/churaverse.git
cd churaverse

mise trust
mise install
mise exec -- corepack enable
mise exec -- pnpm install --frozen-lockfile
```

Dockerを起動してから、リポジトリのルートで実行します。

```bash
mise exec -- pnpm dev
```

初回は共通パッケージをビルドした後、フロントエンド・ゲームサーバー・トークン発行APIを起動します。
LiveKitはDocker Composeで起動し、ソースやアセットの変更も自動で監視します。

起動後、ブラウザで<http://localhost:3000>を開いてください。
別のブラウザかシークレットウィンドウでも開くと、複数プレイヤーの動作を確認できます。
音声や映像を使うときは、ブラウザでマイク・カメラの利用を許可してください。

停止する場合はターミナルでCtrl+Cを押します。アプリとLiveKitの終了処理が実行されます。

### ローカルの設定とポート

同梱の設定で起動できます。最初に実環境の認証情報を用意する必要はありません。

| 設定ファイル | 用途 |
| --- | --- |
| [apps/frontend/.env](apps/frontend/.env) | Vite経由のAPI・LiveKit接続先とログレベル |
| [apps/backend_livekit/local.env](apps/backend_livekit/local.env) | トークン発行APIのLiveKit接続用キーと許可するOrigin |
| [apps/livekit/livekit.local.yaml](apps/livekit/livekit.local.yaml) | ローカルのLiveKitサーバー設定 |

LiveKitの`devkey` / `secret`はローカル開発用のサンプル値です。実環境の認証情報はコミットしないでください。

| サービス | ポート |
| --- | --- |
| フロントエンド | `3000` |
| ゲームサーバー | `12100` |
| トークン発行API | `12150` |
| LiveKit | `7880`・`7881`（TCP）、`7882`（UDP） |

`pnpm dev`は起動前に`3000`・`12100`・`12150`・`9229`・`9230`を使用するプロセスを停止します。
同じポートで別のアプリを動かしている場合は、起動前に確認してください。

### 起動で困ったとき

- **Dockerへの接続に失敗する場合**：Dockerを起動し、`docker info`が成功することを確認してから起動し直してください。
- **パッケージの変更が反映されない場合**：開発サーバーを止め、`mise exec -- pnpm dev --build`で初回のパッケージビルドを再実行してください。
- **終了後もLiveKitが残っている場合**：`docker compose -f docker-compose.dev.yml down`で停止できます。

## リポジトリの構成

pnpm workspaceとTurborepoでアプリ・エンジン・プラグインを管理しています。

| パス | 役割 |
| --- | --- |
| [apps/frontend](apps/frontend) | ブラウザクライアント |
| [apps/backend](apps/backend) | ゲームサーバー |
| [apps/backend_livekit](apps/backend_livekit) | LiveKitのアクセストークンを発行するAPI |
| `packages/engine-*` | クライアント・サーバーの共通エンジン |
| `packages/plugins-*` | ゲーム・チャット・UIなどのプラグイン |
| [packages/shared-types-client](packages/shared-types-client) | クライアント共通の型 |
| [scripts](scripts) | ローカル開発・ビルド用のツール |

プラグインの有効化は[クライアント設定](apps/frontend/src/defineConfig.ts)と[サーバー設定](apps/backend/src/defineConfig.ts)で行います。
個々の機能については、[クライアント側](packages/plugins-client/src)・[サーバー側](packages/plugins-server/src)の各プラグインにあるREADMEを参照してください。

## 開発時のチェック

リポジトリのルートで、次の順に実行してください。
型チェックと依存境界チェックはworkspace内のビルド成果物を参照するため、先にbuildを実行します。

```bash
mise exec -- pnpm exec biome check .
mise exec -- pnpm exec turbo run build --concurrency=4
mise exec -- pnpm exec turbo run typecheck --concurrency=4
mise exec -- pnpm exec turbo run check-arch --concurrency=4
mise exec -- pnpm check-arch:plugins
```

miseをシェルで有効にしている場合は、`mise exec --`を省略できます。
Dockerイメージ用の成果物は`mise exec -- bash scripts/build-for-deploy.sh`で用意します。
Kubernetes向けの設定と検証方法は[Helm chartのREADME](charts/churaverse/README.md)を参照してください。

### コミット前の検査

`pnpm install`を実行すると、[lefthook](lefthook.yml)がGitのフックを登録します。
コミットのたびに[検査](scripts/secret-scan/scan.sh)が走り、次のものが見つかるとコミットを止めます。
検査ツールは`mise install`で入ります。

- 鍵やトークン（[Betterleaks](https://github.com/betterleaks/betterleaks)）と、今も使える鍵（[TruffleHog](https://github.com/trufflesecurity/trufflehog)。発行元に問い合わせます）
- 社内チケット番号や社内ツールへのリンク
- AWS の環境を特定できる情報（アカウントID・リソースの ARN・固有のホスト名・S3のバケット）。AWS が管理するポリシーや共通のサービスのホスト名は対象外です

ルールは[.betterleaks.toml](.betterleaks.toml)にあり、コミットメッセージ・ブランチ名・PRにも同じルールを使います。
ルールを変えたら`bash scripts/secret-scan/test.sh`で検知と除外の境界を確かめてください。

検査は、pushして公開される前に止められるのがコミット前だけです。
PRのCI（[ワークフローの説明](.github/workflows/README.md)）は、フックを飛ばした変更をmainに入れないためのもので、その時点で内容はすでに公開されています。
`--no-verify`は使わないでください。

本物の鍵が見つかった場合は、コミットから外したうえで、発行元でその鍵を無効にしてください。
一度pushした鍵は、履歴から消しても漏れたものとして扱います。
AWS のリソースの場所やアカウントは、Helm chart の値やデプロイ側のリポジトリで渡し、このリポジトリには書きません。

誤検知の場合は、行末に`betterleaks:allow`（TruffleHogは`trufflehog:ignore`）のコメントを付けるか、
検出結果の指紋を`.betterleaksignore`に追記します。CIはmainの`.betterleaksignore`と`.betterleaks.toml`を使うため、
これらの変更は先にmainへ入れてください。

## 開発への参加

不具合や改善案は[Issues](https://github.com/churadata/churaverse/issues)へお願いします。
不具合報告には、再現手順・期待する動作・実際の動作を記載してください。

ブランチ名は `feat/add-room-list` や `fix/chat-scroll` のように、変更内容が分かる名前にします。
対応する公開Issueがある場合は、PR本文に `Fixes #123` のように記載してください。
公開リポジトリでは、ブランチ名・コミット・PRに社内チケット番号や社内リンクを含めないでください。

PRには変更の目的と確認した内容を記載し、上記のチェックと変更した機能の動作確認を行ってください。
CIとコンテナイメージの公開方法は[ワークフローの説明](.github/workflows/README.md)を参照してください。

## ライセンス

[MIT License](LICENSE)

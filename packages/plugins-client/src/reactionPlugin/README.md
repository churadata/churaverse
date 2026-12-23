# reactionPlugin

プレイヤーの頭上にスタンプ状のリアクションを表示するプラグイン。

## 操作

- 数字キー 1〜5 で出す（キー設定画面でリバインド可能）
- トップバーのスマイルアイコンからパレットを開いて選ぶ

| キー | 種類 | `ReactionType` |
| --- | --- | --- |
| 1 | 賛成 | `thumbsUp` |
| 2 | 拍手 | `clap` |
| 3 | 笑い | `laugh` |
| 4 | 挙手 | `raiseHand` |
| 5 | 疑問 | `question` |

## 仕組み

1. 数字キー / パレットが `RequestReactionEvent` をpostする
2. `ReactionPlugin` がクールダウン(500ms)を確認し、自分の頭上に表示(`PlayerReactionEvent`)して `playerReaction` メッセージを送信する
3. サーバーは `others` として送信者以外に中継するだけ(`packages/plugins-server/src/reactionPlugin`)
4. 受信側は種別を検証して `PlayerReactionEvent` をpostし、`PlayerReactionIcon` が頭上に表示する
5. 相手が画面外にいる場合は、`OffscreenReactionIndicator` が画面端にリアクション画像＋名前を約2秒出す。相手が画面内に入ると消える。インジケーターを出すときは、画面端で吹き出しが重なって見えないよう、相手の頭上のリアクションは出さない。位置は `locateOnScreenEdge` で、画面中心から相手への方向を画面端に射影して求める。トップバーや退室ボタンなどのDOMのUIは手前に描画されるので、重なった部分はUIの後ろに隠れる(プレイヤーやHPゲージと同じ)。

import type { Scene } from 'phaser'
import type { ReactionType } from '../domain/reactionType'
import { REACTION_BG_TEXTURE_NAME } from './reactionAssets'
import { reactionTextureName } from './reactionTextureName'

/**
 * 吹き出しと、その中に収めるリアクション画像の配置。
 * 画像はドット絵の実寸(1ドット=1px)で置いてあり、描画時に拡大する
 */

/** 吹き出し画像(32x27ドット)の表示倍率。整数にして枠線のドットを崩さない。頭上・画面端で共通 */
export const REACTION_BG_SCALE = 2

/**
 * 吹き出し画像の上端から、吹き出し本体(尻尾を除く上22行)の縦の中心までの距離(画像のpx)。
 * 内側(白い部分)は枠線2ドットを除いた28x18ドット
 */
const BG_BODY_CENTER_Y = 11

/**
 * リアクション画像を収める枠(表示px)。吹き出しの内側(56x36px)に、少し余白を残して収まる大きさ。
 * リアクションごとにドットの細かさが違う(16〜42ドット)ので、画像の実寸ではなく
 * この枠に収まるよう個別に倍率を決め、見た目の大きさをそろえる
 */
const REACTION_ICON_BOX = { width: 34, height: 32 } as const

/** 枠に収まる倍率が、整数倍よりこの値までしか大きくない場合は、整数倍に切り下げる(ドットを崩さないため) */
const INTEGER_SCALE_SNAP_MARGIN = 0.15

/**
 * 画像が枠に収まる最大の倍率。等倍に近い大きさ(枠いっぱいに描いたドット絵)は、整数倍にそろえる
 */
function calcReactionIconScale(width: number, height: number): number {
  const fitScale = Math.min(REACTION_ICON_BOX.width / width, REACTION_ICON_BOX.height / height)
  const integerScale = Math.floor(fitScale)
  return integerScale >= 1 && fitScale - integerScale < INTEGER_SCALE_SNAP_MARGIN ? integerScale : fitScale
}

/**
 * 吹き出し画像を作る。画像の中心が原点
 */
export function createReactionBg(scene: Scene): Phaser.GameObjects.Image {
  return scene.add.image(0, 0, REACTION_BG_TEXTURE_NAME).setScale(REACTION_BG_SCALE)
}

/**
 * 吹き出しの表示高さ(px)
 */
export function reactionBgDisplayHeight(bg: Phaser.GameObjects.Image): number {
  return bg.height * REACTION_BG_SCALE
}

/**
 * リアクション画像を作る。位置と倍率は {@link applyReactionIcon} で決める
 */
export function createReactionIcon(
  scene: Scene,
  bg: Phaser.GameObjects.Image,
  type: ReactionType
): Phaser.GameObjects.Image {
  const icon = scene.add.image(0, 0, reactionTextureName(type)).setOrigin(0, 0)
  applyReactionIcon(icon, bg, type)
  return icon
}

/**
 * リアクション画像を差し替え、枠に収まる最大の倍率(ほぼ整数倍なら整数倍)で吹き出し本体の中央に配置する。
 * 左上を整数座標に置いて、ドットが画面のピクセルからずれないようにする
 */
export function applyReactionIcon(
  icon: Phaser.GameObjects.Image,
  bg: Phaser.GameObjects.Image,
  type: ReactionType
): void {
  icon.setTexture(reactionTextureName(type))
  const scale = calcReactionIconScale(icon.width, icon.height)
  icon.setScale(scale)

  const bodyCenterY = (BG_BODY_CENTER_Y - bg.height / 2) * REACTION_BG_SCALE
  icon.setPosition(-Math.round((icon.width * scale) / 2), Math.round(bodyCenterY - (icon.height * scale) / 2))
}

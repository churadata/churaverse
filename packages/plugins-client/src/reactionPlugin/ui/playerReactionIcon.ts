import type { IPlayerRenderer } from '@churaverse/player-plugin-client/domain/IPlayerRenderer'
import type { Scene } from 'phaser'
import { REACTION_SPRITE_SHEETS } from '../domain/reactionSpriteSheet'
import { REACTION_TYPES, type ReactionType } from '../domain/reactionType'
import { loadReactionAssets, REACTION_BUBBLE_TEXTURE_NAME, reactionAnimKey } from './reactionAnimations'
import { reactionTextureName } from './reactionTextureName'

/**
 * 吹き出し(枠)の先端が、メガホンアイコン(y=-57, 高さ20 → 上端-67)に被らない高さ。
 * 吹き出し画像は下寄りに重心があり、この位置を中心に置くと吹き出し下端は概ね-71になる
 */
const REACTION_CENTER_Y = -100
const REACTION_ICON_SIZE = 42
const BUBBLE_SIZE = 60
const POP_DURATION_MS = 200
const HOLD_DURATION_MS = 2000
const FADE_DURATION_MS = 300

/**
 * プレイヤーの頭上に、吹き出し(枠)とリアクション本体を重ねて表示するクラス。
 * 吹き出しごと拡大しながらポップイン → 一定時間表示 → フェードアウトの順に動く。
 * スプライトシート設定があるリアクションは、本体側でさらにそのアニメーションを再生する
 */
export class PlayerReactionIcon {
  private readonly container: Phaser.GameObjects.Container
  private readonly bubble: Phaser.GameObjects.Image
  private readonly icon: Phaser.GameObjects.Sprite
  private tween?: Phaser.Tweens.Tween

  public constructor(
    private readonly scene: Scene,
    playerRenderer: IPlayerRenderer
  ) {
    this.bubble = scene.add.image(0, 0, REACTION_BUBBLE_TEXTURE_NAME)
    this.bubble.setScale(BUBBLE_SIZE / this.bubble.width)
    this.icon = scene.add.sprite(0, 0, reactionTextureName(REACTION_TYPES[0]))
    this.container = scene.add.container(0, REACTION_CENTER_Y, [this.bubble, this.icon]).setAlpha(0)
    playerRenderer.addToPlayerFrontContainer(this.container)
  }

  public static loadAssets(scene: Scene): void {
    loadReactionAssets(scene)
  }

  /**
   * リアクションを表示する。表示中のリアクションがあれば置き換える
   */
  public show(type: ReactionType): void {
    this.tween?.stop()
    this.icon.anims.stop()

    this.icon.setTexture(reactionTextureName(type), 0)
    this.icon.setScale(REACTION_ICON_SIZE / this.icon.width)

    const sheet = REACTION_SPRITE_SHEETS[type]
    if (sheet !== undefined) this.icon.play(reactionAnimKey(type))

    this.container.setAlpha(1).setScale(0)
    this.tween = this.scene.tweens.add({
      targets: this.container,
      scale: 1,
      duration: POP_DURATION_MS,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.tween = this.scene.tweens.add({
          targets: this.container,
          alpha: 0,
          delay: HOLD_DURATION_MS,
          duration: FADE_DURATION_MS,
        })
      },
    })
  }

  public destroy(): void {
    this.tween?.stop()
    this.container.destroy()
  }
}

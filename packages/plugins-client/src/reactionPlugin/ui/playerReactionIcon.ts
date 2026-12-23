import type { IPlayerRenderer } from '@churaverse/player-plugin-client'
import type { Scene } from 'phaser'
import { REACTION_TYPES, type ReactionType } from '../domain/reactionType'
import { loadReactionAssets } from './reactionAssets'
import { applyReactionIcon, createReactionBg, createReactionIcon } from './reactionBgLayout'

/**
 * 吹き出し(枠)の先端が、メガホンアイコン(y=-57, 高さ20 → 上端-67)に被らない高さ。
 */
const REACTION_CENTER_Y = -100
const POP_DURATION_MS = 200
const HOLD_DURATION_MS = 2000
const FADE_DURATION_MS = 300

/**
 * プレイヤーの頭上に、吹き出し(枠)の中にリアクション画像を収めて表示するクラス。
 * 吹き出しごと拡大しながらポップイン → 一定時間表示 → フェードアウトの順に動く
 */
export class PlayerReactionIcon {
  private readonly container: Phaser.GameObjects.Container
  private readonly bg: Phaser.GameObjects.Image
  private readonly icon: Phaser.GameObjects.Image
  private tween?: Phaser.Tweens.Tween

  public constructor(
    private readonly scene: Scene,
    playerRenderer: IPlayerRenderer
  ) {
    this.bg = createReactionBg(scene)
    this.icon = createReactionIcon(scene, this.bg, REACTION_TYPES[0])
    this.container = scene.add.container(0, REACTION_CENTER_Y, [this.bg, this.icon]).setAlpha(0)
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

    applyReactionIcon(this.icon, this.bg, type)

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

  /**
   * 表示中のリアクションがあれば即座に消す
   */
  public hide(): void {
    this.tween?.stop()
    this.tween = undefined
    this.container.setAlpha(0)
  }

  public destroy(): void {
    this.tween?.stop()
    this.container.destroy()
  }
}

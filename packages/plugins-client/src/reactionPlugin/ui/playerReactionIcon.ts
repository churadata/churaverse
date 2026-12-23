import type { IPlayerRenderer } from '@churaverse/player-plugin-client/domain/IPlayerRenderer'
import type { Scene } from 'phaser'
import { REACTION_TYPES, type ReactionType } from '../domain/reactionType'
import { REACTION_ICON_PATHS } from './reactionIconPaths'

/**
 * メガホンアイコン(y=-57, 高さ20なので上端は-67)がONでも隠さない高さ。
 * 画像の箱は5px重なるが、メガホン画像の上側は透明な余白なので見た目は重ならない。素材を差し替えたら要確認
 */
const REACTION_ICON_Y = -78
const REACTION_ICON_SIZE = 32
const POP_DURATION_MS = 200
const HOLD_DURATION_MS = 2000
const FADE_DURATION_MS = 300

export const reactionTextureName = (type: ReactionType): string => `player_reaction_icon_${type}`

/**
 * プレイヤーの頭上にリアクションを表示するクラス
 * ポップアップ → 一定時間表示 → フェードアウトの順に動く
 */
export class PlayerReactionIcon {
  private readonly image: Phaser.GameObjects.Image
  private tween?: Phaser.Tweens.Tween

  public constructor(
    private readonly scene: Scene,
    playerRenderer: IPlayerRenderer
  ) {
    this.image = scene.add.image(0, REACTION_ICON_Y, reactionTextureName(REACTION_TYPES[0])).setAlpha(0)
    playerRenderer.addToPlayerFrontContainer(this.image)
  }

  public static loadAssets(scene: Scene): void {
    for (const type of REACTION_TYPES) {
      scene.load.image(reactionTextureName(type), REACTION_ICON_PATHS[type])
    }
  }

  /**
   * リアクションを表示する。表示中のリアクションがあれば置き換える
   */
  public show(type: ReactionType): void {
    this.tween?.stop()

    this.image.setTexture(reactionTextureName(type))
    const scale = REACTION_ICON_SIZE / this.image.width
    this.image.setScale(0).setAlpha(1)

    this.tween = this.scene.tweens.add({
      targets: this.image,
      scale,
      duration: POP_DURATION_MS,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.tween = this.scene.tweens.add({
          targets: this.image,
          alpha: 0,
          delay: HOLD_DURATION_MS,
          duration: FADE_DURATION_MS,
        })
      },
    })
  }

  public destroy(): void {
    this.tween?.stop()
    this.image.destroy()
  }
}

import { layerSetting } from 'churaverse-engine-client'
import type { Scene } from 'phaser'
import { REACTION_TYPES, type ReactionType } from '../domain/reactionType'
import { applyReactionIcon, createReactionBg, createReactionIcon, reactionBgDisplayHeight } from './reactionBgLayout'

/** 吹き出し(枠)の下端から名前までの間隔(px) */
const NAME_TEXT_MARGIN = 3
const NAME_FONT_SIZE = '14px'
const NAME_FONT_FAMILY =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif'
const POP_DURATION_MS = 200
const HOLD_DURATION_MS = 2000
const FADE_DURATION_MS = 300

/**
 * プレイヤーが「画面内」に見えているとみなす範囲の、画面端からの余白(px)。
 * 上側は、頭上のリアクション(吹き出しの上端まで)が見切れない位置までを画面内とする
 */
const VISIBLE_MARGIN = { left: 30, right: 30, top: 100, bottom: 30 } as const

/**
 * インジケーターを置く範囲の、画面端からの余白(px)。
 * 下側は吹き出しの下に出る名前の分、左右は名前の幅の分を確保する
 */
const PLACEMENT_MARGIN = { left: 45, right: 45, top: 30, bottom: 62 } as const

export interface ScreenEdgeLocation {
  /** 画面座標。画面外なら画面端の近くに射影した位置 */
  readonly x: number
  readonly y: number
  /** 画面内に見えていない場合true */
  readonly isOffscreen: boolean
}

/**
 * ワールド座標の点が画面外かどうかを判定し、画面外なら画面中心からその点への方向で画面端に射影した位置を返す
 */
export function locateOnScreenEdge(scene: Scene, worldX: number, worldY: number): ScreenEdgeLocation {
  const camera = scene.cameras.main
  const { width, height } = scene.scale.gameSize

  const screenX = (worldX - camera.worldView.x) * camera.zoom
  const screenY = (worldY - camera.worldView.y) * camera.zoom

  const isVisible =
    screenX >= VISIBLE_MARGIN.left &&
    screenX <= width - VISIBLE_MARGIN.right &&
    screenY >= VISIBLE_MARGIN.top &&
    screenY <= height - VISIBLE_MARGIN.bottom
  if (isVisible) {
    return { x: screenX, y: screenY, isOffscreen: false }
  }

  // 画面中心から対象への半直線が、インジケーターを置く範囲の縁と交わる位置を求める
  const minX = PLACEMENT_MARGIN.left
  const maxX = width - PLACEMENT_MARGIN.right
  const minY = PLACEMENT_MARGIN.top
  const maxY = height - PLACEMENT_MARGIN.bottom
  const centerX = width / 2
  const centerY = height / 2
  const dx = screenX - centerX
  const dy = screenY - centerY
  const tx = dx > 0 ? (maxX - centerX) / dx : dx < 0 ? (minX - centerX) / dx : Number.POSITIVE_INFINITY
  const ty = dy > 0 ? (maxY - centerY) / dy : dy < 0 ? (minY - centerY) / dy : Number.POSITIVE_INFINITY
  const t = Math.min(tx, ty)

  return { x: centerX + dx * t, y: centerY + dy * t, isOffscreen: true }
}

/**
 * 画面外のプレイヤーのリアクションを、画面端に、吹き出し(枠)の中に収めたリアクション画像＋名前で知らせる。1プレイヤーにつき1個
 */
export class OffscreenReactionIndicator {
  private readonly container: Phaser.GameObjects.Container
  private readonly bg: Phaser.GameObjects.Image
  private readonly icon: Phaser.GameObjects.Image
  private readonly nameText: Phaser.GameObjects.Text
  private tween?: Phaser.Tweens.Tween
  private _isShowing = false
  private _shownAt = 0

  public constructor(private readonly scene: Scene) {
    this.bg = createReactionBg(scene)
    this.icon = createReactionIcon(scene, this.bg, REACTION_TYPES[0])
    this.nameText = scene.add
      .text(0, reactionBgDisplayHeight(this.bg) / 2 + NAME_TEXT_MARGIN, '', { fontSize: NAME_FONT_SIZE })
      .setFontFamily(NAME_FONT_FAMILY)
      .setOrigin(0.5, 0)
      .setStroke('#505050', 4)
    this.container = scene.add.container(0, 0, [this.bg, this.icon, this.nameText]).setScrollFactor(0).setVisible(false)
    layerSetting(this.container, 'UI')
  }

  public get isShowing(): boolean {
    return this._isShowing
  }

  /**
   * 直近のshow()の時刻(ms)。表示数が上限を超えた時に古いものから消すために使う
   */
  public get shownAt(): number {
    return this._shownAt
  }

  public setPosition(x: number, y: number): void {
    // ドットが画面のピクセルからずれないよう、整数座標に置く
    this.container.setPosition(Math.round(x), Math.round(y))
  }

  /**
   * リアクションを表示する。表示中のものがあれば置き換える
   */
  public show(type: ReactionType, playerName: string): void {
    this.tween?.stop()

    applyReactionIcon(this.icon, this.bg, type)

    this.nameText.setText(playerName)
    this.container.setVisible(true).setAlpha(1).setScale(0)
    this._isShowing = true
    this._shownAt = Date.now()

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
          onComplete: () => {
            this.tween = undefined
            this.hide()
          },
        })
      },
    })
  }

  public hide(): void {
    this.tween?.stop()
    this.tween = undefined
    this._isShowing = false
    this.container.setVisible(false)
  }

  public destroy(): void {
    this.tween?.stop()
    this.container.destroy()
  }
}

import type { Scene } from 'phaser'
import BUBBLE_ICON_PATH from '../assets/reaction_bubble.png'
import { REACTION_SPRITE_SHEETS } from '../domain/reactionSpriteSheet'
import { REACTION_TYPES, type ReactionType } from '../domain/reactionType'
import { REACTION_ICON_PATHS } from './reactionIconPaths'
import { reactionTextureName } from './reactionTextureName'

/**
 * リアクション表示時に再生するPhaserアニメーションのキー。スプライトシート設定があるリアクションにのみ存在する
 */
export const reactionAnimKey = (type: ReactionType): string => `player_reaction_pop_${type}`

/**
 * 吹き出しの枠(黒枠白背景)のテクスチャキー。5種のリアクションで共通の1枚を使う
 */
export const REACTION_BUBBLE_TEXTURE_NAME = 'reaction_bubble'

/**
 * 吹き出しの枠と、スプライトシート設定があるリアクションはアニメーション付きのスプライトシートとして、
 * 無いものは静止画1枚として読み込む
 */
export function loadReactionAssets(scene: Scene): void {
  scene.load.image(REACTION_BUBBLE_TEXTURE_NAME, BUBBLE_ICON_PATH)

  for (const type of REACTION_TYPES) {
    const sheet = REACTION_SPRITE_SHEETS[type]
    if (sheet === undefined) {
      scene.load.image(reactionTextureName(type), REACTION_ICON_PATHS[type])
      continue
    }

    scene.load.spritesheet(reactionTextureName(type), REACTION_ICON_PATHS[type], {
      frameWidth: sheet.frameWidth,
      frameHeight: sheet.frameHeight,
    })
  }
}

/**
 * スプライトシートを持つリアクションのPhaserアニメーションを作成する。
 * テクスチャのロードが完了した後(pluginの init 以降)に呼ぶこと
 */
export function ensureReactionAnimsCreated(scene: Scene): void {
  for (const type of REACTION_TYPES) {
    const sheet = REACTION_SPRITE_SHEETS[type]
    if (sheet === undefined) continue

    const key = reactionAnimKey(type)
    if (scene.anims.exists(key)) continue

    scene.anims.create({
      key,
      frames: scene.anims.generateFrameNumbers(reactionTextureName(type), { start: 0, end: sheet.frameCount - 1 }),
      frameRate: sheet.frameRate,
      repeat: 0,
    })
  }
}

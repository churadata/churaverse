import type { Scene } from 'phaser'
import BG_IMAGE_PATH from '../assets/reaction_bg.png'
import { REACTION_TYPES } from '../domain/reactionType'
import { REACTION_ICON_PATHS } from './reactionIconPaths'
import { reactionTextureName } from './reactionTextureName'

/**
 * 吹き出しの枠(黒枠白背景)のテクスチャキー。5種のリアクションで共通の1枚を使う
 */
export const REACTION_BG_TEXTURE_NAME = 'reaction_bg'

/**
 * 吹き出しの枠と、各リアクションの画像(1種類につき1枚)を読み込む
 */
export function loadReactionAssets(scene: Scene): void {
  scene.load.image(REACTION_BG_TEXTURE_NAME, BG_IMAGE_PATH)

  for (const type of REACTION_TYPES) {
    scene.load.image(reactionTextureName(type), REACTION_ICON_PATHS[type])
  }
}

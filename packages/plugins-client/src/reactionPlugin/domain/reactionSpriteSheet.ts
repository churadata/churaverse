import type { ReactionType } from './reactionType'

export interface ReactionSpriteSheetConfig {
  /** 1コマの幅(px)。スプライトシート内の全コマで共通 */
  readonly frameWidth: number
  /** 1コマの高さ(px)。スプライトシート内の全コマで共通 */
  readonly frameHeight: number
  readonly frameCount: number
  /** アニメーションの再生速度(フレーム/秒) */
  readonly frameRate: number
}

/**
 * リアクションごとのスプライトシート設定。ここに無いリアクションは静止画1枚のまま表示する
 */
export const REACTION_SPRITE_SHEETS: Partial<Record<ReactionType, ReactionSpriteSheetConfig>> = {
  // 元絵(9コマ、幅は不均等)を、余白付きの均等グリッド(317x339 x 8コマ)に詰め直したもの
  // 動きが分かりやすいよう、やや遅め(8コマ/秒)に再生する
  thumbsUp: { frameWidth: 317, frameHeight: 339, frameCount: 8, frameRate: 8 },
}

import THUMBS_UP_PREVIEW_ICON from '../assets/reaction_thumbs_up_preview.png'
import type { ReactionType } from '../domain/reactionType'
import { REACTION_ICON_PATHS } from './reactionIconPaths'

/**
 * パレットのボタンなど、DOM上に静止画として表示するためのアイコンパス。
 * スプライトシートのリアクションは、そのまま<img>に渡すと全コマが横に並んだ画像がそのまま表示されて
 * しまうため、代表的な1コマだけを切り出した専用のプレビュー画像に差し替える
 */
export const REACTION_PALETTE_ICON_PATHS: Record<ReactionType, string> = {
  ...REACTION_ICON_PATHS,
  thumbsUp: THUMBS_UP_PREVIEW_ICON,
}

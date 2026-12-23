import type { ReactionType } from '../../domain/reactionType'

/** パレットのHTML要素のID */
export const REACTION_PALETTE_ID = 'reaction-palette'

/** リアクションボタンのHTML要素のID */
export const reactionButtonId = (type: ReactionType): string => `reaction-button-${type}`

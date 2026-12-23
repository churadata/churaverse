import type { ReactionType } from '../domain/reactionType'

/**
 * リアクションごとのKeyAction名と初期キー(数字キー1〜5)
 */
export const REACTION_KEY_BINDINGS = [
  { type: 'thumbsUp', keyAction: 'ReactionThumbsUp', defaultKey: 'ONE' },
  { type: 'clap', keyAction: 'ReactionClap', defaultKey: 'TWO' },
  { type: 'laugh', keyAction: 'ReactionLaugh', defaultKey: 'THREE' },
  { type: 'raiseHand', keyAction: 'ReactionRaiseHand', defaultKey: 'FOUR' },
  { type: 'question', keyAction: 'ReactionQuestion', defaultKey: 'FIVE' },
] as const satisfies readonly { type: ReactionType; keyAction: string; defaultKey: string }[]

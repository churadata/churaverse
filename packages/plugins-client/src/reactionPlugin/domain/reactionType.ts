/**
 * リアクションの種別一覧。パレットの並び順・数字キーの割り当て順にもなる
 */
export const REACTION_TYPES = ['thumbsUp', 'clap', 'laugh', 'raiseHand', 'question'] as const

export type ReactionType = (typeof REACTION_TYPES)[number]

/**
 * リアクションの表示名(キー設定画面やパレットのツールチップで使う)
 */
export const REACTION_LABELS: Record<ReactionType, string> = {
  thumbsUp: '賛成',
  clap: '拍手',
  laugh: '笑い',
  raiseHand: '挙手',
  question: '疑問',
}

export function isReactionType(value: string): value is ReactionType {
  return (REACTION_TYPES as readonly string[]).includes(value)
}

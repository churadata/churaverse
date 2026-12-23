import { CVEvent, type IMainScene } from 'churaverse-engine-client'
import type { ReactionType } from '../domain/reactionType'

/**
 * リアクションを出そうとした入力の種類。
 * - key: 数字キー
 * - palette: パレットのクリック
 */
export type RequestReactionSource = 'key' | 'palette'

/**
 * 自プレイヤーがリアクションを出そうとした時にpostされるイベント(数字キー・パレット共通)
 */
export class RequestReactionEvent extends CVEvent<IMainScene> {
  public constructor(
    public readonly reactionType: ReactionType,
    public readonly source: RequestReactionSource
  ) {
    super('requestReaction', true)
  }
}

declare module 'churaverse-engine-client' {
  export interface CVMainEventMap {
    requestReaction: RequestReactionEvent
  }
}

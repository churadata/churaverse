import { CVEvent, type IMainScene } from 'churaverse-engine-client'
import type { ReactionType } from '../domain/reactionType'

/**
 * プレイヤーのリアクションを表示する時にpostされるイベント(自分・他プレイヤー共通)
 */
export class PlayerReactionEvent extends CVEvent<IMainScene> {
  public constructor(
    public readonly playerId: string,
    public readonly reactionType: ReactionType
  ) {
    super('playerReaction', true)
  }
}

declare module 'churaverse-engine-client' {
  export interface CVMainEventMap {
    playerReaction: PlayerReactionEvent
  }
}

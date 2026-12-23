import { BaseMessage } from '@churaverse/network-plugin-client/message/baseMessage'
import type { SendableObject } from '@churaverse/network-plugin-client/types/sendable'
import type { IMainScene } from 'churaverse-engine-client'

export interface PlayerReactionData extends SendableObject {
  playerId: string
  /** 受信側で isReactionType() により検証する */
  reactionType: string
}

export class PlayerReactionMessage extends BaseMessage<IMainScene> {
  public constructor(public readonly data: PlayerReactionData) {
    super('playerReaction', data)
  }
}

declare module '@churaverse/network-plugin-client/message/messages' {
  export interface MainMessageMap {
    playerReaction: PlayerReactionMessage
  }
}

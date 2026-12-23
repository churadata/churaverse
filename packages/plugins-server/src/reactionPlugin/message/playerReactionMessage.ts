import { BaseMessage } from '@churaverse/network-plugin-server/message/baseMessage'
import type { SendableObject } from '@churaverse/network-plugin-server/types/sendable'
import type { IMainScene } from 'churaverse-engine-server'

export interface PlayerReactionData extends SendableObject {
  playerId: string
  reactionType: string
}

export class PlayerReactionMessage extends BaseMessage<IMainScene> {
  public constructor(public readonly data: PlayerReactionData) {
    super('playerReaction', data)
  }
}

declare module '@churaverse/network-plugin-server/message/messages' {
  export interface MainMessageMap {
    playerReaction: PlayerReactionMessage
  }
}

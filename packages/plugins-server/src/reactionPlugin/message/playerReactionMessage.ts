import { BaseMessage, type SendableObject } from '@churaverse/network-plugin-server'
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

declare module '@churaverse/network-plugin-server' {
  export interface MainMessageMap {
    playerReaction: PlayerReactionMessage
  }
}

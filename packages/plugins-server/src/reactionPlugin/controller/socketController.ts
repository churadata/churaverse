import { BaseSocketController, type RegisterMessageEvent } from '@churaverse/network-plugin-server'
import type { IMainScene } from 'churaverse-engine-server'
import { PlayerReactionMessage } from '../message/playerReactionMessage'

export class SocketController extends BaseSocketController<IMainScene> {
  public registerMessage(ev: RegisterMessageEvent<IMainScene>): void {
    ev.messageRegister.registerMessage('playerReaction', PlayerReactionMessage, 'others')
  }
}

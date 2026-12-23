import type { RegisterMessageEvent } from '@churaverse/network-plugin-server/event/registerMessageEvent'
import { BaseSocketController } from '@churaverse/network-plugin-server/interface/baseSocketController'
import type { IMainScene } from 'churaverse-engine-server'
import { PlayerReactionMessage } from '../message/playerReactionMessage'

export class SocketController extends BaseSocketController<IMainScene> {
  public registerMessage(ev: RegisterMessageEvent<IMainScene>): void {
    ev.messageRegister.registerMessage('playerReaction', PlayerReactionMessage, 'others')
  }
}

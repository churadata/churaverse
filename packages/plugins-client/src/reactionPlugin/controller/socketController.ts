import type { RegisterMessageEvent } from '@churaverse/network-plugin-client/event/registerMessageEvent'
import type { RegisterMessageListenerEvent } from '@churaverse/network-plugin-client/event/registerMessageListenerEvent'
import { BaseSocketController } from '@churaverse/network-plugin-client/interface/baseSocketController'
import type { PlayerPluginStore } from '@churaverse/player-plugin-client/store/defPlayerPluginStore'
import type { IEventBus, IMainScene, Store } from 'churaverse-engine-client'
import { isReactionType } from '../domain/reactionType'
import { PlayerReactionEvent } from '../event/playerReactionEvent'
import { PlayerReactionMessage } from '../message/playerReactionMessage'

export class SocketController extends BaseSocketController<IMainScene> {
  private playerPluginStore!: PlayerPluginStore

  public constructor(eventBus: IEventBus<IMainScene>, store: Store<IMainScene>) {
    super(eventBus, store)
    eventBus.subscribeEvent('init', this.getStores.bind(this))
  }

  private getStores(): void {
    this.playerPluginStore = this.store.of('playerPlugin')
  }

  public registerMessage(ev: RegisterMessageEvent<IMainScene>): void {
    ev.messageRegister.registerMessage('playerReaction', PlayerReactionMessage, 'queue')
  }

  public registerMessageListener(ev: RegisterMessageListenerEvent<IMainScene>): void {
    ev.messageListenerRegister.on('playerReaction', this.receiveReaction.bind(this))
  }

  private receiveReaction(msg: PlayerReactionMessage): void {
    // 自プレイヤーの分は送信時にローカルで表示済み。サーバーは送信者以外にのみ中継するが、念のため弾く
    if (msg.data.playerId === this.playerPluginStore.ownPlayerId) return
    if (!isReactionType(msg.data.reactionType)) return

    this.eventBus.post(new PlayerReactionEvent(msg.data.playerId, msg.data.reactionType))
  }
}

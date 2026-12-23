import '@churaverse/game-plugin-client'
import type { KeyboardPluginStore } from '@churaverse/keyboard-plugin-client'
import type { NetworkPluginStore } from '@churaverse/network-plugin-client'
import { isPlayer, type PlayerPluginStore } from '@churaverse/player-plugin-client'
import {
  BasePlugin,
  type EntityDespawnEvent,
  type EntitySpawnEvent,
  type IMainScene,
  type InitEvent,
  type PhaserLoadAssets,
  type PhaserSceneInit,
  type StartEvent,
} from 'churaverse-engine-client'
import type { Scene } from 'phaser'
import { KeyboardController } from './controller/keyboardController'
import { SocketController } from './controller/socketController'
import { REACTION_LABELS } from './domain/reactionType'
import { PlayerReactionEvent } from './event/playerReactionEvent'
import type { RequestReactionEvent } from './event/requestReactionEvent'
import { REACTION_KEY_BINDINGS } from './keyAction/reactionKeyBindings'
import { PlayerReactionMessage } from './message/playerReactionMessage'
import type { ReactionPluginStore } from './store/defReactionPluginStore'
import { initReactionPluginStore } from './store/initReactionPluginStore'
import { locateOnScreenEdge, OffscreenReactionIndicator } from './ui/offscreenReactionIndicator'
import { PlayerReactionIcon } from './ui/playerReactionIcon'
import { ReactionPalette } from './ui/reactionPalette/reactionPalette'

/** 自プレイヤーが連続でリアクションを出せる間隔(ms) */
const REACTION_COOLDOWN_MS = 500
/** 画面端のインジケーターを同時に表示する上限数 */
const MAX_OFFSCREEN_INDICATORS = 5

export class ReactionPlugin extends BasePlugin<IMainScene> {
  private scene?: Scene
  private reactionPluginStore!: ReactionPluginStore
  private playerPluginStore!: PlayerPluginStore
  private networkStore!: NetworkPluginStore<IMainScene>
  private keyboardStore!: KeyboardPluginStore<IMainScene>
  private lastRequestedAt = 0

  public listenEvent(): void {
    this.bus.subscribeEvent('phaserSceneInit', this.phaserSceneInit.bind(this))
    this.bus.subscribeEvent('phaserLoadAssets', this.loadAssets.bind(this))
    this.bus.subscribeEvent('init', this.init.bind(this))
    this.bus.subscribeEvent('start', this.start.bind(this))

    const socketController = new SocketController(this.bus, this.store)
    this.bus.subscribeEvent('registerMessage', socketController.registerMessage.bind(socketController))
    this.bus.subscribeEvent('registerMessageListener', socketController.registerMessageListener.bind(socketController))

    const keyboardController = new KeyboardController(this.bus, this.store)
    this.bus.subscribeEvent('registerKayAction', keyboardController.registerKeyAction.bind(keyboardController))
    this.bus.subscribeEvent(
      'registerKeyActionListener',
      keyboardController.registerKeyActionListener.bind(keyboardController)
    )

    this.bus.subscribeEvent('entitySpawn', this.onPlayerJoin.bind(this))
    this.bus.subscribeEvent('entityDespawn', this.onPlayerLeave.bind(this))
    this.bus.subscribeEvent('requestReaction', this.onRequestReaction.bind(this))
    this.bus.subscribeEvent('playerReaction', this.onPlayerReaction.bind(this))
    this.bus.subscribeEvent('update', this.update.bind(this))
  }

  private phaserSceneInit(ev: PhaserSceneInit): void {
    this.scene = ev.scene
  }

  private loadAssets(ev: PhaserLoadAssets): void {
    PlayerReactionIcon.loadAssets(ev.scene)
  }

  private init(_ev: InitEvent): void {
    initReactionPluginStore(this.store)
    this.reactionPluginStore = this.store.of('reactionPlugin')
    this.playerPluginStore = this.store.of('playerPlugin')
    this.networkStore = this.store.of('networkPlugin')
    this.keyboardStore = this.store.of('keyboardPlugin')
  }

  private start(_ev: StartEvent): void {
    for (const { type, keyAction } of REACTION_KEY_BINDINGS) {
      this.keyboardStore.keySettingWindow.addKeyAction(keyAction, `リアクション(${REACTION_LABELS[type]})`)
    }
    void new ReactionPalette(this.store, this.bus)
  }

  private onPlayerJoin(ev: EntitySpawnEvent): void {
    if (!isPlayer(ev.entity)) return
    if (this.scene === undefined) return

    const playerRenderer = this.playerPluginStore.playerRenderers.get(ev.entity.id)
    if (playerRenderer === undefined) return

    this.reactionPluginStore.playerReactionIcons.set(ev.entity.id, new PlayerReactionIcon(this.scene, playerRenderer))
  }

  private onPlayerLeave(ev: EntityDespawnEvent): void {
    if (!isPlayer(ev.entity)) return

    this.reactionPluginStore.playerReactionIcons.get(ev.entity.id)?.destroy()
    this.reactionPluginStore.playerReactionIcons.delete(ev.entity.id)
    this.reactionPluginStore.offscreenIndicators.get(ev.entity.id)?.destroy()
    this.reactionPluginStore.offscreenIndicators.delete(ev.entity.id)
  }

  /**
   * 自プレイヤーが、進行中のゲームに参加しているか。
   * ちゅられんのアイテムを捨てるキー(1〜3)などゲーム側のキーと被るため、参加中は数字キーでのリアクションを無効にする
   * (パレットのクリックは、キーと被らないので有効のまま)。
   * 参加者の募集中(host)は、ゲーム側のキーがまだ動いていないので対象外とする
   */
  private isPlayingGame(): boolean {
    const games = this.store.of('gameInfo').games
    const ownPlayerId = this.playerPluginStore.ownPlayerId

    return games.getAllId().some((gameId) => {
      const game = games.get(gameId)
      if (game === undefined || game.gameState === 'host') return false
      return game.isJoined || game.joinedPlayerIds.includes(ownPlayerId)
    })
  }

  /**
   * 自プレイヤーのリアクション要求を処理する。連打を抑えつつ、自分の頭上に表示して他プレイヤーへ送信する
   */
  private onRequestReaction(ev: RequestReactionEvent): void {
    if (ev.source === 'key' && this.isPlayingGame()) return

    const now = Date.now()
    if (now - this.lastRequestedAt < REACTION_COOLDOWN_MS) return
    this.lastRequestedAt = now

    const ownPlayerId = this.playerPluginStore.ownPlayerId
    this.bus.post(new PlayerReactionEvent(ownPlayerId, ev.reactionType))
    this.networkStore.messageSender.send(
      new PlayerReactionMessage({ playerId: ownPlayerId, reactionType: ev.reactionType })
    )
  }

  private onPlayerReaction(ev: PlayerReactionEvent): void {
    const icon = this.reactionPluginStore.playerReactionIcons.get(ev.playerId)
    // 画面端ぎりぎりのプレイヤーは頭上の吹き出しが半分見えたままなので、インジケーターと二重に見えないよう頭上側は出さない
    if (this.showOffscreenIndicator(ev)) {
      icon?.hide()
    } else {
      icon?.show(ev.reactionType)
    }
  }

  /**
   * 画面外のプレイヤーのリアクションを、画面端のインジケーターで知らせる
   * @returns インジケーターを表示した場合true
   */
  private showOffscreenIndicator(ev: PlayerReactionEvent): boolean {
    if (ev.playerId === this.playerPluginStore.ownPlayerId) return false
    if (this.scene === undefined) return false

    const player = this.playerPluginStore.players.get(ev.playerId)
    if (player === undefined) return false

    const location = locateOnScreenEdge(this.scene, player.position.x, player.position.y)
    if (!location.isOffscreen) return false

    const indicators = this.reactionPluginStore.offscreenIndicators
    let indicator = indicators.get(ev.playerId)
    if (indicator === undefined) {
      indicator = new OffscreenReactionIndicator(this.scene)
      indicators.set(ev.playerId, indicator)
    }

    if (!indicator.isShowing) this.hideOldestIndicatorIfFull()
    indicator.setPosition(location.x, location.y)
    indicator.show(ev.reactionType, player.name)
    return true
  }

  /**
   * 表示中のインジケーターが上限に達している場合、一番古いものを消す
   */
  private hideOldestIndicatorIfFull(): void {
    const showing = [...this.reactionPluginStore.offscreenIndicators.values()].filter((i) => i.isShowing)
    if (showing.length < MAX_OFFSCREEN_INDICATORS) return

    const oldest = showing.reduce((a, b) => (a.shownAt <= b.shownAt ? a : b))
    oldest.hide()
  }

  /**
   * 表示中のインジケーターを、対象の移動やカメラの移動に合わせて画面端に置き直す。対象が画面内に入ったら消す
   */
  private update(): void {
    if (this.scene === undefined) return

    for (const [playerId, indicator] of this.reactionPluginStore.offscreenIndicators) {
      if (!indicator.isShowing) continue

      const position = this.playerPluginStore.players.get(playerId)?.position
      if (position === undefined) {
        indicator.hide()
        continue
      }

      const location = locateOnScreenEdge(this.scene, position.x, position.y)
      if (location.isOffscreen) {
        indicator.setPosition(location.x, location.y)
      } else {
        indicator.hide()
      }
    }
  }
}

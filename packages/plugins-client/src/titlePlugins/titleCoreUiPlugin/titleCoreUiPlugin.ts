import { PORTAL_STORAGE_KEYS } from '@churaverse/transition-plugin-client'
import {
  BasePlugin,
  type InitEvent,
  type ITitleScene,
  type PhaserLoadAssets,
  type PhaserSceneInit,
  type StartEvent,
} from 'churaverse-engine-client'
import type { Scene } from 'phaser'
import type { TitlePlayerPluginStore } from '../titlePlayerPlugin/store/defTitlePlayerPlugin'
import type { TitlePlayerRoleChangeEvent } from './event/titlePlayerRoleChangeEvent'
import { ChuraDataLogoRenderer } from './renderer/churaDataLogoRenderer'
import { GameModeSelectorRenderer } from './renderer/gameModeSelectorRenderer'
import { JoinButtonRenderer } from './renderer/joinButtonRenderer'
import { TitleBackgroundRenderer } from './renderer/titleBackgroundRenderer'

export class TitleCoreUiPlugin extends BasePlugin<ITitleScene> {
  private scene!: Scene
  private titlePlayerPluginStore!: TitlePlayerPluginStore
  private joinButtonRenderer!: JoinButtonRenderer
  private gameModeSelectorRenderer!: GameModeSelectorRenderer

  public listenEvent(): void {
    this.bus.subscribeEvent('phaserSceneInit', this.phaserSceneInit.bind(this))
    this.bus.subscribeEvent('phaserLoadAssets', this.loadAssets.bind(this))

    this.bus.subscribeEvent('init', this.init.bind(this))
    this.bus.subscribeEvent('start', this.start.bind(this))

    this.bus.subscribeEvent('titlePlayerRoleChange', this.changePlayerRole.bind(this))
  }

  private phaserSceneInit(ev: PhaserSceneInit): void {
    this.scene = ev.scene
  }

  private loadAssets(_ev: PhaserLoadAssets): void {
    ChuraDataLogoRenderer.loadAssets(this.scene)
  }

  private init(_ev: InitEvent): void {
    this.titlePlayerPluginStore = this.store.of('titlePlayerPlugin')
  }

  private start(_ev: StartEvent): void {
    this.gameModeSelectorRenderer = new GameModeSelectorRenderer()
    this.joinButtonRenderer = new JoinButtonRenderer(this.scene, this.store, this.gameModeSelectorRenderer)
    void new TitleBackgroundRenderer(this.scene)
    void new ChuraDataLogoRenderer(this.scene, this.store, this.bus)
    this.checkPortalAutoStart()
  }

  private checkPortalAutoStart(): void {
    const toGame = sessionStorage.getItem(PORTAL_STORAGE_KEYS.TO_GAME_MODE) === 'true'
    const toMeeting = sessionStorage.getItem(PORTAL_STORAGE_KEYS.TO_MEETING) === 'true'
    if (!toGame && !toMeeting) return

    sessionStorage.removeItem(PORTAL_STORAGE_KEYS.TO_GAME_MODE)
    sessionStorage.removeItem(PORTAL_STORAGE_KEYS.TO_MEETING)

    const name = sessionStorage.getItem(PORTAL_STORAGE_KEYS.PLAYER_NAME)
    if (name !== null && name !== '') {
      const nameInput = document.getElementById('title-name-field') as HTMLInputElement | null
      if (nameInput !== null) {
        nameInput.value = name
        nameInput.dispatchEvent(new Event('input'))
      }
    }

    this.gameModeSelectorRenderer.setGameModeEnabled(toGame)

    requestAnimationFrame(() => {
      this.joinButtonRenderer.autoJoin()
    })
  }

  private changePlayerRole(_ev: TitlePlayerRoleChangeEvent): void {
    const role = this.titlePlayerPluginStore.ownPlayer.role
    if (role === 'admin') {
      this.titlePlayerPluginStore.titlePlayerRoleRenderer.disappear()
      this.titlePlayerPluginStore.ownPlayer.setRole('user')
    } else {
      this.titlePlayerPluginStore.titlePlayerRoleRenderer.appear()
      this.titlePlayerPluginStore.ownPlayer.setRole('admin')
    }
    const newRole = this.titlePlayerPluginStore.ownPlayer.role
    this.joinButtonRenderer.changeButtonColor(newRole)
  }
}

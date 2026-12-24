import type { IMainScene, ITitleScene, Store } from 'churaverse-engine-client'
import { LkLocalCameraManager } from '../localDeviceManager/livekitApi/lkLocalCameraManager'
import { LkLocalMicrophoneManager } from '../localDeviceManager/livekitApi/lkLocalMicrophoneManager'
import { LkLocalSpeakerManager } from '../localDeviceManager/livekitApi/lkLocalSpeakerManager'
import { WebRtc } from '../webRtc'
import type { WebRtcPluginStore } from './defWebRtcPluginStore'
import '@churaverse/player-plugin-client'
import '@churaverse/transition-plugin-client'

export function initWebRtcPluginStore(store: Store<IMainScene>): void {
  const playerPluginStore = store.of('playerPlugin')
  const ownPlayerId = playerPluginStore.ownPlayerId

  const transitionPluginStore = store.of('transitionPlugin')
  const received = transitionPluginStore.transitionManager.getReceivedData<ITitleScene>()
  const nameFromTitle = received?.ownPlayer?.name?.trim()
  const ownPlayerName = nameFromTitle !== undefined && nameFromTitle !== '' ? nameFromTitle : ownPlayerId

  const webRtc = new WebRtc(ownPlayerId, ownPlayerName)

  const webRtcPluginStore: WebRtcPluginStore = {
    webRtc,
    localCameraManager: new LkLocalCameraManager(webRtc.room),
    localMicrophoneManager: new LkLocalMicrophoneManager(webRtc.room),
    localSpeakerManager: new LkLocalSpeakerManager(webRtc.room),
  }

  store.setInit('webRtcPlugin', webRtcPluginStore)
}

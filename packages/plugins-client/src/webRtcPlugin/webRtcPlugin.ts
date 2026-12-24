import { LiveKitChatService, MEETING_PARTICIPANT_ID_PREFIX } from '@churaverse/livekit-client'
import { AddTextChatEvent, type SendTextChatEvent, TextChat } from '@churaverse/text-chat-plugin-client'
import { BasePlugin, type IMainScene, type ITitleScene, uniqueId } from 'churaverse-engine-client'
import { ChangeLocalDeviceEvent } from './event/changeLocalDeviceEvent'
import type { WebRtcPluginStore } from './store/defWebRtcPluginStore'
import { initWebRtcPluginStore } from './store/initWebRtcPluginStore'
import { MeetingParticipantPanel } from './ui/meetingParticipantPanel/meetingParticipantPanel'
import { WebRtcUi } from './ui/webRtcUi'
import '@churaverse/transition-plugin-client'

export class WebRtcPlugin extends BasePlugin<IMainScene> {
  private webRtcPluginStore!: WebRtcPluginStore
  private webRtcUi?: WebRtcUi
  private chatService?: LiveKitChatService

  public listenEvent(): void {
    this.bus.subscribeEvent('init', this.init.bind(this))
    this.bus.subscribeEvent('start', this.start.bind(this))
    this.bus.subscribeEvent('willSceneTransition', this.willSceneTransition.bind(this))
    this.bus.subscribeEvent('changeLocalDevice', this.onChangeLocalDevice.bind(this))
    this.bus.subscribeEvent('sendTextChat', this.onSendTextChat.bind(this))
  }

  private init(): void {
    initWebRtcPluginStore(this.store)
    this.webRtcPluginStore = this.store.of('webRtcPlugin')
    window.addEventListener('beforeunload', () => {
      void this.webRtcPluginStore.webRtc.disconnect()
    })
  }

  private start(): void {
    this.webRtcUi = new WebRtcUi(this.store, this.bus)
    this.setupChatBridge()
    // MeetingScene 参加者(ゲームモードOFF)を MainScene のプレイヤーリストに合流表示するための Scene 跨ぎのUI
    void new MeetingParticipantPanel(this.webRtcPluginStore.webRtc.room)

    navigator.mediaDevices.addEventListener('devicechange', () => {
      this.bus.post(new ChangeLocalDeviceEvent())
    })
  }

  private willSceneTransition(): void {
    void this.webRtcPluginStore.webRtc.disconnect()
  }

  /**
   * MainScene と MeetingScene のテキストチャットを LiveKit の data channel 経由で相互に橋渡しする。
   * WebRtcPlugin 本来の関心である音声/映像通信とは別に、両Scene が同一の LiveKit Room を共有していることを
   * 利用して、Scene を跨いだチャットイベントの中継のみを担う。
   * - 受信: MeetingScene 参加者の発言を AddTextChatEvent として MainScene 側へ流す
   * - 送信: MainScene の SendTextChatEvent を MeetingScene 側へ流す( onSendTextChat )
   */
  private setupChatBridge(): void {
    const room = this.webRtcPluginStore.webRtc.room
    const transitionStore = this.store.of('transitionPlugin')
    const receivedData = transitionStore.transitionManager.getReceivedData<ITitleScene>()
    const ownPlayerName = receivedData?.ownPlayer?.name ?? room.localParticipant.identity

    this.chatService = new LiveKitChatService(room, room.localParticipant.identity, ownPlayerName)
    this.chatService.setHandler({
      onChatMessage: (senderId, senderName, text) => {
        // MeetingScene 参加者以外は Socket 経由で既に扱うためスキップ（identity は MEETING_PARTICIPANT_ID_PREFIX）
        if (!senderId.startsWith(MEETING_PARTICIPANT_ID_PREFIX)) return

        const textChat = new TextChat(uniqueId(), senderId, senderName, text)
        this.bus.post(new AddTextChatEvent(textChat))
      },
    })
  }

  /**
   * MainScene の発言を LiveKit 経由で MeetingScene 参加者へ届ける。
   * MainScene 内のプレイヤー同士へは Socket 経由で既に配信されるため、ここでは Scene 跨ぎの中継のみを行う。
   */
  private onSendTextChat(ev: SendTextChatEvent): void {
    const room = this.webRtcPluginStore.webRtc.room
    if (room.state !== 'connected') return
    void this.chatService?.sendChat(ev.textChat.message)
  }

  private onChangeLocalDevice(): void {
    void this.updateSelectors()
  }

  // prettier-ignore
  private async updateSelectors(): Promise<void> {
    void this.webRtcUi?.cameraSelector.updateLocalDevices(await this.webRtcPluginStore.localCameraManager.getDevices())
    void this.webRtcUi?.micSelector.updateLocalDevices(await this.webRtcPluginStore.localMicrophoneManager.getDevices())
    void this.webRtcUi?.speakerSelector.updateLocalDevices(
      await this.webRtcPluginStore.localSpeakerManager.getDevices()
    )
  }
}

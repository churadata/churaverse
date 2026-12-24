import {
  getParticipantDisplayName,
  LiveKitChatService,
  MEETING_PARTICIPANT_ID_PREFIX,
} from '@churaverse/livekit-client'
import { PORTAL_STORAGE_KEYS } from '@churaverse/transition-plugin-client'
import { BasePlugin, DomManager, type IMeetingScene, type ITitleScene } from 'churaverse-engine-client'
import {
  type Participant,
  type RemoteParticipant,
  type Room,
  RoomEvent,
  Track,
  type TrackPublication,
} from 'livekit-client'
import {
  CAMERA_TOGGLE_BUTTON_ID,
  controlBarStyles,
  MEETING_EXIT_BUTTON_ID,
  MIC_TOGGLE_BUTTON_ID,
  PORTAL_BUTTON_ID,
  REACTION_BOMB_BUTTON_ID,
  REACTION_SHARK_BUTTON_ID,
} from './components/MeetingControlBarComponent'
import { CHAT_INPUT_ID, CHAT_SEND_BUTTON_ID } from './components/MeetingSidebarComponent'
import { VIDEO_GRID_ID } from './components/VideoGridComponent'
import { MeetingRoom } from './meetingRoom'
import type { MeetingPluginStore } from './store/defMeetingPluginStore'
import { initMeetingPluginStore } from './store/initMeetingPluginStore'
import type { ReactionType } from './type/reactionType'
import { ChatUi } from './ui/chatUi'
import { ParticipantListUi } from './ui/participantListUi'
import { ReactionUi } from './ui/reactionUi'
import { VideoGridUi } from './ui/videoGridUi'
// import because of dependency (TitleToMeetingData.ownPlayer の型拡張)
import '@churaverse/player-plugin-client'

export class MeetingSessionPlugin extends BasePlugin<IMeetingScene> {
  private meetingPluginStore!: MeetingPluginStore
  private videoGridUi!: VideoGridUi
  private participantListUi!: ParticipantListUi
  private chatUi!: ChatUi
  private reactionUi!: ReactionUi
  private chatService!: LiveKitChatService
  private isMicEnabled: boolean = false
  private isCameraEnabled: boolean = false

  public listenEvent(): void {
    this.bus.subscribeEvent('init', this.init.bind(this))
    this.bus.subscribeEvent('start', this.start.bind(this))
  }

  private init(): void {
    const receivedData = this.store.of('transitionPlugin').transitionManager.getReceivedData<ITitleScene>()
    const displayName = (receivedData?.ownPlayer?.name ?? '').trim()
    const participantId = this.generateParticipantId()
    initMeetingPluginStore(this.store, participantId, displayName !== '' ? displayName : participantId)
    this.meetingPluginStore = this.store.of('meetingPlugin')
    window.addEventListener('beforeunload', () => {
      this.cleanup()
    })
  }

  private async start(): Promise<void> {
    const { participantId } = this.meetingPluginStore
    this.videoGridUi = new VideoGridUi(participantId)
    this.participantListUi = new ParticipantListUi(participantId)
    this.chatUi = new ChatUi(participantId)
    this.reactionUi = new ReactionUi()
    await this.waitForVideoGrid()
    await this.connectToRoom()
    this.setupUiEventHandlers()
  }

  private async waitForVideoGrid(): Promise<void> {
    const TIMEOUT_MS = 5000
    await new Promise<void>((resolve, reject) => {
      let rafId = 0
      const timer = setTimeout(() => {
        cancelAnimationFrame(rafId)
        reject(new Error('video-grid element not found within timeout'))
      }, TIMEOUT_MS)
      const check = (): void => {
        if (document.getElementById(VIDEO_GRID_ID) !== null) {
          clearTimeout(timer)
          resolve()
        } else {
          rafId = requestAnimationFrame(check)
        }
      }
      check()
    })
  }

  private generateParticipantId(): string {
    if (globalThis.crypto?.randomUUID !== undefined) {
      return `${MEETING_PARTICIPANT_ID_PREFIX}${globalThis.crypto.randomUUID()}`
    }
    return `${MEETING_PARTICIPANT_ID_PREFIX}${Math.random().toString(36).slice(2, 10)}`
  }

  private cleanup(): void {
    const meetingRoom = this.meetingPluginStore.meetingRoom
    if (meetingRoom !== undefined) {
      void meetingRoom.disconnect()
      this.meetingPluginStore.isConnected = false
    }
  }

  private async connectToRoom(): Promise<void> {
    const meetingRoom = new MeetingRoom()
    this.meetingPluginStore.meetingRoom = meetingRoom
    const { room } = meetingRoom
    this.setupRoomEventHandlers(meetingRoom)

    this.chatService = new LiveKitChatService(
      room,
      this.meetingPluginStore.participantId,
      this.meetingPluginStore.displayName
    )
    this.chatService.setHandler({
      onChatMessage: (senderId, senderName, text) => {
        this.chatUi.addMessage(senderId, senderName, text)
      },
    })

    try {
      await meetingRoom.connect(this.meetingPluginStore.participantId, this.meetingPluginStore.displayName)
      this.meetingPluginStore.isConnected = true

      this.videoGridUi.addParticipantTile(room.localParticipant)

      room.remoteParticipants.forEach((participant: RemoteParticipant) => {
        this.videoGridUi.addParticipantTile(participant)

        participant.videoTrackPublications.forEach((publication) => {
          if (publication.track !== undefined && publication.isSubscribed) {
            this.handleTrackAttachment(publication.track, publication, participant)
          }
        })
        participant.audioTrackPublications.forEach((publication) => {
          if (publication.track !== undefined && publication.isSubscribed) {
            this.videoGridUi.attachTrack(publication.track, participant.identity)
          }
        })
      })

      this.updateParticipantList(meetingRoom)
    } catch (e) {
      console.error('[MeetingSession] Failed to connect:', e)
      this.meetingPluginStore.isConnected = false
    }
  }

  private setupRoomEventHandlers(meetingRoom: MeetingRoom): void {
    const { room } = meetingRoom

    room.on(RoomEvent.ParticipantConnected, (participant) => {
      this.videoGridUi.addParticipantTile(participant)
      this.updateParticipantList(meetingRoom)
    })

    room.on(RoomEvent.ParticipantNameChanged, (_name, participant) => {
      this.videoGridUi.updateParticipantName(participant.identity, getParticipantDisplayName(participant))
      this.updateParticipantList(meetingRoom)
    })

    room.on(RoomEvent.ParticipantDisconnected, (participant) => {
      this.videoGridUi.removeParticipantTile(participant.identity)
      this.updateParticipantList(meetingRoom)
    })

    room.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
      this.handleTrackAttachment(track, publication, participant)
    })

    room.on(RoomEvent.TrackUnsubscribed, (track, publication, participant) => {
      this.handleTrackDetachment(track, publication, participant.identity)
    })

    room.on(RoomEvent.TrackMuted, () => {
      this.updateParticipantList(meetingRoom)
    })

    room.on(RoomEvent.TrackUnmuted, () => {
      this.updateParticipantList(meetingRoom)
    })

    room.on(RoomEvent.LocalTrackPublished, (publication, participant) => {
      if (publication.track !== undefined && publication.source !== Track.Source.Microphone) {
        this.handleTrackAttachment(publication.track, publication, participant)
      }
      this.updateParticipantList(meetingRoom)
    })

    room.on(RoomEvent.LocalTrackUnpublished, (publication, participant) => {
      if (publication.track !== undefined) {
        this.handleTrackDetachment(publication.track, publication, participant.identity)
      }
      this.updateParticipantList(meetingRoom)
    })

    room.on(RoomEvent.TrackMuted, (publication, participant) => {
      if (publication.source === Track.Source.Camera && publication.track !== undefined) {
        this.videoGridUi.detachTrack(publication.track, participant.identity)
      }
    })

    room.on(RoomEvent.TrackUnmuted, (publication, participant) => {
      if (publication.source === Track.Source.Camera && publication.track !== undefined) {
        this.videoGridUi.attachTrack(publication.track, participant.identity)
      }
    })

    room.on(RoomEvent.DataReceived, (payload) => {
      try {
        const message = JSON.parse(new TextDecoder().decode(payload)) as { type?: string; reactionType?: ReactionType }
        if (message.type === 'reaction' && typeof message.reactionType === 'string') {
          this.reactionUi.showReactionAnimation(message.reactionType)
        }
      } catch {
        // chat等の他メッセージは無視
      }
    })
  }

  private handleTrackAttachment(track: Track, publication: TrackPublication, participant: Participant): void {
    if (publication.source === Track.Source.ScreenShare) {
      this.videoGridUi.attachScreenShareTrack(track, participant.identity, getParticipantDisplayName(participant))
    } else {
      // カメラOFF(mute)中は映像を付けずアバター表示のままにする。ONになったらTrackUnmutedで付ける
      if (publication.source === Track.Source.Camera && publication.isMuted) return
      this.videoGridUi.attachTrack(track, participant.identity)
    }
  }

  private handleTrackDetachment(track: Track, publication: TrackPublication, participantIdentity: string): void {
    if (publication.source === Track.Source.ScreenShare) {
      track.detach().forEach((el) => {
        el.remove()
      })
      this.videoGridUi.detachScreenShareTrack(participantIdentity)
    } else {
      this.videoGridUi.detachTrack(track, participantIdentity)
    }
  }

  private updateParticipantList(meetingRoom: MeetingRoom): void {
    const { room } = meetingRoom
    const participants: Participant[] = [room.localParticipant]
    room.remoteParticipants.forEach((p: Participant) => {
      if (p !== room.localParticipant) participants.push(p)
    })
    this.participantListUi.update(participants)
  }

  private setupUiEventHandlers(): void {
    const meetingRoom = this.meetingPluginStore.meetingRoom
    if (meetingRoom === undefined) return
    const { room } = meetingRoom

    const micButton = DomManager.getElementById(MIC_TOGGLE_BUTTON_ID)
    const cameraButton = DomManager.getElementById(CAMERA_TOGGLE_BUTTON_ID)
    const exitButton = DomManager.getElementById(MEETING_EXIT_BUTTON_ID)

    micButton.addEventListener('click', () => {
      void this.toggleMicrophone(room)
    })
    cameraButton.addEventListener('click', () => {
      void this.toggleCamera(room)
    })
    exitButton.addEventListener('click', () => {
      this.exitMeeting()
    })

    const portalButton = DomManager.getElementById(PORTAL_BUTTON_ID)
    portalButton.addEventListener('click', () => {
      void this.enterGameMode()
    })

    const sharkButton = DomManager.getElementById(REACTION_SHARK_BUTTON_ID)
    sharkButton.addEventListener('click', () => {
      void this.sendReaction(room, 'shark')
    })

    const bombButton = DomManager.getElementById(REACTION_BOMB_BUTTON_ID)
    bombButton.addEventListener('click', () => {
      void this.sendReaction(room, 'bomb')
    })

    const chatInput = DomManager.getElementById<HTMLInputElement>(CHAT_INPUT_ID)
    const chatSendButton = DomManager.getElementById(CHAT_SEND_BUTTON_ID)

    chatSendButton.addEventListener('click', () => {
      if (chatInput.value.trim() !== '') {
        void this.chatService.sendChat(chatInput.value.trim())
        chatInput.value = ''
      }
    })

    chatInput.addEventListener('keydown', (e) => {
      if (e.isComposing) return // IME変換確定のEnterで送信しない
      if (e.key === 'Enter' && !e.shiftKey && chatInput.value.trim() !== '') {
        e.preventDefault()
        void this.chatService.sendChat(chatInput.value.trim())
        chatInput.value = ''
      }
    })
  }

  private async sendReaction(room: Room, reactionType: ReactionType): Promise<void> {
    if (!this.meetingPluginStore.isConnected) return
    const message = { type: 'reaction', reactionType }
    const data = new TextEncoder().encode(JSON.stringify(message))
    await room.localParticipant.publishData(data)
    this.reactionUi.showReactionAnimation(reactionType)
  }

  // TODO: Scene遷移対応までの暫定対応としてリロード遷移を使用する
  private async enterGameMode(): Promise<void> {
    sessionStorage.setItem(PORTAL_STORAGE_KEYS.TO_GAME_MODE, 'true')
    sessionStorage.setItem(PORTAL_STORAGE_KEYS.PLAYER_NAME, this.meetingPluginStore.displayName)
    await this.meetingPluginStore.meetingRoom?.disconnect()
    this.meetingPluginStore.isConnected = false
    window.location.href = '/'
  }

  private exitMeeting(): void {
    if (window.confirm('このミーティングから退出しますか？')) {
      this.cleanup()
      DomManager.removeAll()
      this.store.of('transitionPlugin').transitionManager.transitionTo('TitleScene')
    }
  }

  private async toggleMicrophone(room: Room): Promise<void> {
    if (!this.meetingPluginStore.isConnected) return
    this.isMicEnabled = !this.isMicEnabled
    await room.localParticipant.setMicrophoneEnabled(this.isMicEnabled)
    this.updateButtonState(MIC_TOGGLE_BUTTON_ID, !this.isMicEnabled)
  }

  private async toggleCamera(room: Room): Promise<void> {
    if (!this.meetingPluginStore.isConnected) return
    this.isCameraEnabled = !this.isCameraEnabled
    await room.localParticipant.setCameraEnabled(this.isCameraEnabled)
    this.updateButtonState(CAMERA_TOGGLE_BUTTON_ID, !this.isCameraEnabled)
  }

  private updateButtonState(buttonId: string, highlighted: boolean): void {
    const button = DomManager.getElementById(buttonId)
    if (highlighted) {
      button.classList.add(controlBarStyles.activeButton)
    } else {
      button.classList.remove(controlBarStyles.activeButton)
    }
  }
}

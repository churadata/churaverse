import { DomManager } from 'churaverse-engine-client'
import { ChatMessageComponent } from '../components/ChatMessageComponent'
import { CHAT_MESSAGES_ID } from '../components/MeetingSidebarComponent'

export class ChatUi {
  public constructor(private readonly ownParticipantId: string) {}

  public addMessage(senderId: string, senderLabel: string, text: string): void {
    const chatMessages = document.getElementById(CHAT_MESSAGES_ID)
    if (chatMessages === null) return

    const thresholdPx = 100 // 許容誤差
    const wasNearBottom = chatMessages.scrollTop + chatMessages.clientHeight >= chatMessages.scrollHeight - thresholdPx

    const messageEl = DomManager.jsxToDom(
      ChatMessageComponent({
        senderLabel,
        text,
        isSelf: senderId === this.ownParticipantId,
      })
    )
    chatMessages.appendChild(messageEl)
    if (wasNearBottom) {
      chatMessages.scrollTop = chatMessages.scrollHeight
    }
  }
}

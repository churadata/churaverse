import CLAP_ICON from '../assets/reaction_clap.png'
import LAUGH_ICON from '../assets/reaction_laugh.png'
import RAISE_HAND_ICON from '../assets/reaction_raise_hand.png'
import QUESTION_ICON from '../assets/reaction_question.png'
import THUMBS_UP_ICON from '../assets/reaction_thumbs_up.png'
import type { ReactionType } from '../domain/reactionType'

export const REACTION_ICON_PATHS: Record<ReactionType, string> = {
  thumbsUp: THUMBS_UP_ICON,
  clap: CLAP_ICON,
  laugh: LAUGH_ICON,
  raiseHand: RAISE_HAND_ICON,
  question: QUESTION_ICON,
}

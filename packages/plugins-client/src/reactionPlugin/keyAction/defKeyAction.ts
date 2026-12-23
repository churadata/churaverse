import type { KeyAction } from '@churaverse/keyboard-plugin-client'

declare module '@churaverse/keyboard-plugin-client' {
  export interface MainKeyActionMap {
    ReactionThumbsUp: KeyAction
    ReactionClap: KeyAction
    ReactionLaugh: KeyAction
    ReactionRaiseHand: KeyAction
    ReactionQuestion: KeyAction
  }
}

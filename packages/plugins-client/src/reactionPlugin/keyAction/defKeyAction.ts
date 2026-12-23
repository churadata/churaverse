import type { KeyAction } from '@churaverse/keyboard-plugin-client/keyAction/keyAction'

declare module '@churaverse/keyboard-plugin-client/keyAction/keyActions' {
  export interface MainKeyActionMap {
    ReactionThumbsUp: KeyAction
    ReactionClap: KeyAction
    ReactionLaugh: KeyAction
    ReactionRaiseHand: KeyAction
    ReactionQuestion: KeyAction
  }
}

import type { OffscreenReactionIndicator } from '../ui/offscreenReactionIndicator'
import type { PlayerReactionIcon } from '../ui/playerReactionIcon'

declare module 'churaverse-engine-client' {
  export interface StoreInMain {
    reactionPlugin: ReactionPluginStore
  }
}

export interface ReactionPluginStore {
  readonly playerReactionIcons: Map<string, PlayerReactionIcon>
  readonly offscreenIndicators: Map<string, OffscreenReactionIndicator>
}

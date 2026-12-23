import type { IMainScene, Store } from 'churaverse-engine-client'
import type { OffscreenReactionIndicator } from '../ui/offscreenReactionIndicator'
import type { PlayerReactionIcon } from '../ui/playerReactionIcon'
import type { ReactionPluginStore } from './defReactionPluginStore'

export function initReactionPluginStore(store: Store<IMainScene>): void {
  const reactionPluginStore: ReactionPluginStore = {
    playerReactionIcons: new Map<string, PlayerReactionIcon>(),
    offscreenIndicators: new Map<string, OffscreenReactionIndicator>(),
  }

  store.setInit('reactionPlugin', reactionPluginStore)
}

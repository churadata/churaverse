import type { ReactionType } from '../domain/reactionType'

export const reactionTextureName = (type: ReactionType): string => `player_reaction_icon_${type}`

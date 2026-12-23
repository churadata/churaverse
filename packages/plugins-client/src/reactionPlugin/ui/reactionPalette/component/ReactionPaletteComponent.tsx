import type { JSXFunc } from 'churaverse-engine-client'
import { REACTION_LABELS, REACTION_TYPES } from '../../../domain/reactionType'
import { REACTION_PALETTE_ICON_PATHS } from '../../reactionPaletteIconPaths'
import { REACTION_PALETTE_ID, reactionButtonId } from '../reactionPaletteIds'
import style from './ReactionPaletteComponent.module.scss'

export const ReactionPaletteComponent: JSXFunc = () => {
  return (
    <div className={style.container} id={REACTION_PALETTE_ID}>
      {REACTION_TYPES.map((type) => (
        <button
          className={style.reactionButton}
          type="button"
          id={reactionButtonId(type)}
          title={REACTION_LABELS[type]}
          key={type}
        >
          <img className={style.reactionImage} src={REACTION_PALETTE_ICON_PATHS[type]} alt={REACTION_LABELS[type]} />
        </button>
      ))}
    </div>
  )
}

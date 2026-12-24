import type { JSXFunc } from 'churaverse-engine-client'
import style from './GameModeSelectorComponent.module.scss'

export const GAME_MODE_CHECKBOX_ID = 'game-mode-checkbox'

export const GameModeSelectorComponent: JSXFunc = () => {
  return (
    <div className={style.container}>
      <label className={style.label}>
        <input className={style.checkbox} type="checkbox" id={GAME_MODE_CHECKBOX_ID} defaultChecked />
        <span className={style.labelText}>ゲームモードを有効にする</span>
      </label>
    </div>
  )
}

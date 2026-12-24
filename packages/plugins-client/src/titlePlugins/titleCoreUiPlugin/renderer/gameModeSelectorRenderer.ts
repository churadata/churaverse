import { DomManager } from 'churaverse-engine-client'
import { GAME_MODE_CHECKBOX_ID, GameModeSelectorComponent } from '../components/GameModeSelectorComponent'

export class GameModeSelectorRenderer {
  private readonly checkbox?: HTMLInputElement

  public constructor() {
    // チェックボックスの生成
    DomManager.addJsxDom(GameModeSelectorComponent())
    this.checkbox = DomManager.getElementById<HTMLInputElement>(GAME_MODE_CHECKBOX_ID)
  }

  /**
   * ゲームモードが有効かどうかを取得
   * @returns true: ゲームモード, false: 会議モード
   */
  public isGameModeEnabled(): boolean {
    return this.checkbox?.checked ?? false
  }

  public setGameModeEnabled(enabled: boolean): void {
    if (this.checkbox !== undefined) {
      this.checkbox.checked = enabled
    }
  }
}

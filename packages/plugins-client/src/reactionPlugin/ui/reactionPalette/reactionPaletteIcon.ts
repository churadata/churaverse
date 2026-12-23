import { type ITopBarIconContainer, TopBarIconRenderer } from '@churaverse/core-ui-plugin-client'
import REACTION_BUTTON_ICON from '../../assets/reaction_button.png'

type OnClickCallback = (isActive: boolean) => void

/**
 * トップバーに並ぶ、リアクションパレットの開閉アイコン。パレットが開いている間だけactiveになる
 */
export class ReactionPaletteIcon extends TopBarIconRenderer {
  public constructor(iconContainer: ITopBarIconContainer, onClick: OnClickCallback) {
    super({
      activeIconImgPath: REACTION_BUTTON_ICON,
      inactiveIconImgPath: REACTION_BUTTON_ICON,
      onClick,
      isActive: false,
      order: 50,
    })

    iconContainer.addIcon(this)
  }
}

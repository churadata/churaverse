import type { ITopBarIconContainer } from '@churaverse/core-ui-plugin-client/interface/ITopBarIconContainer'
import { type OnClickCallback, TopBarIconRenderer } from '@churaverse/core-ui-plugin-client/topBarIcon'
import REACTION_BUTTON_ICON from '../../assets/reaction_button.png'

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
      order: 175,
    })

    iconContainer.addIcon(this)
  }
}

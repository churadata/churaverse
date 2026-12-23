import { DomManager, domLayerSetting, type IEventBus, type IMainScene, type Store } from 'churaverse-engine-client'
import { REACTION_TYPES } from '../../domain/reactionType'
import { RequestReactionEvent } from '../../event/requestReactionEvent'
import { ReactionPaletteComponent } from './component/ReactionPaletteComponent'
import { ReactionPaletteIcon } from './reactionPaletteIcon'
import { reactionButtonId } from './reactionPaletteIds'
import '@churaverse/core-ui-plugin-client/store/defCoreUiPluginStore'

/**
 * リアクションを選ぶパレット。トップバーのアイコンで開閉し、選ぶと閉じる
 */
export class ReactionPalette {
  private readonly element: HTMLElement
  private readonly icon: ReactionPaletteIcon

  public constructor(store: Store<IMainScene>, eventBus: IEventBus<IMainScene>) {
    this.element = DomManager.addJsxDom(ReactionPaletteComponent())
    domLayerSetting(this.element, 'higher')

    this.icon = new ReactionPaletteIcon(store.of('coreUiPlugin').topBarIconContainer, (isActive) => {
      if (isActive) {
        this.close()
      } else {
        this.open()
      }
    })

    for (const type of REACTION_TYPES) {
      DomManager.getElementById(reactionButtonId(type)).onclick = () => {
        eventBus.post(new RequestReactionEvent(type, 'palette'))
        this.close()
      }
    }

    this.close()
  }

  public open(): void {
    this.element.style.display = 'flex'
    this.icon.activate()
  }

  public close(): void {
    this.element.style.display = 'none'
    this.icon.deactivate()
  }
}

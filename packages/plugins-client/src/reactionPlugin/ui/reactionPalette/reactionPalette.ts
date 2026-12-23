import { DomManager, domLayerSetting, type IEventBus, type IMainScene, type Store } from 'churaverse-engine-client'
import { REACTION_TYPES } from '../../domain/reactionType'
import { RequestReactionEvent } from '../../event/requestReactionEvent'
import { calcReactionIconScale } from '../reactionIconScale'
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
      const button = DomManager.getElementById(reactionButtonId(type))
      button.onclick = () => {
        eventBus.post(new RequestReactionEvent(type, 'palette'))
        this.close()
      }

      const image = button.querySelector('img')
      if (image !== null) this.fitToBubbleSize(image)
    }

    this.close()
  }

  /**
   * 画像を、ゲーム内の吹き出しで表示する大きさにそろえる。
   * 画像の実寸(読み込み後にわかる)を元に、吹き出し内と同じ倍率で表示する
   */
  private fitToBubbleSize(image: HTMLImageElement): void {
    const fit = (): void => {
      const scale = calcReactionIconScale(image.naturalWidth, image.naturalHeight)
      image.style.width = `${Math.round(image.naturalWidth * scale)}px`
      image.style.height = `${Math.round(image.naturalHeight * scale)}px`
    }

    if (image.complete && image.naturalWidth > 0) {
      fit()
    } else {
      image.addEventListener('load', fit, { once: true })
    }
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

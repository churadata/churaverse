import type { RegisterKeyActionEvent } from '@churaverse/keyboard-plugin-client/event/registerKeyActionEvent'
import type { RegisterKeyActionListenerEvent } from '@churaverse/keyboard-plugin-client/event/registerKeyActionListenerEvent'
import { BaseKeyboardController } from '@churaverse/keyboard-plugin-client/interface/baseKeyboardController'
import { KeyAction } from '@churaverse/keyboard-plugin-client/keyAction/keyAction'
import type { IMainScene } from 'churaverse-engine-client'
import { RequestReactionEvent } from '../event/requestReactionEvent'
import { REACTION_KEY_BINDINGS } from '../keyAction/reactionKeyBindings'

export class KeyboardController extends BaseKeyboardController<IMainScene> {
  public registerKeyAction(ev: RegisterKeyActionEvent<IMainScene>): void {
    for (const { keyAction, defaultKey } of REACTION_KEY_BINDINGS) {
      // Infinityを指定して、押下した瞬間だけ実行する(長押しで連打されないようにする)
      ev.keyActionRegister.registerKeyAction(new KeyAction(keyAction, defaultKey, 'inGame', Infinity))
    }
  }

  public registerKeyActionListener(ev: RegisterKeyActionListenerEvent<IMainScene>): void {
    for (const { type, keyAction } of REACTION_KEY_BINDINGS) {
      ev.keyActionListenerRegister.on(keyAction, () => {
        this.eventBus.post(new RequestReactionEvent(type, 'key'))
      })
    }
  }
}

import bombSprite from '../assets/bomb_large_explosion.png'
import sharkSprite from '../assets/shark.png'
import { MAIN_AREA_ID } from '../components/MeetingScreenComponent'
import type { ReactionType } from '../type/reactionType'

export class ReactionUi {
  public showReactionAnimation(type: ReactionType): void {
    const container = document.getElementById(MAIN_AREA_ID)
    if (container === null) return
    if (type === 'shark') {
      this.showSharkAnimation(container)
    } else if (type === 'bomb') {
      this.showBombAnimation(container)
    }
  }

  private showSharkAnimation(container: HTMLElement): void {
    const SHARK_SIZE = 120
    const SHARK_SPEED = 5
    const FRAME_INTERVAL_MS = 125
    const START_Y_OFFSET = 50
    const MIN_VERTICAL_MARGIN = 100
    const EXTRA_TOP_SPACE = 200
    const BACKGROUND_COLUMNS = 2
    const BACKGROUND_ROWS = 4

    const shark = document.createElement('div')
    const startY =
      Math.random() * Math.max(container.clientHeight - SHARK_SIZE - EXTRA_TOP_SPACE, MIN_VERTICAL_MARGIN) +
      START_Y_OFFSET
    Object.assign(shark.style, {
      position: 'absolute',
      width: `${SHARK_SIZE}px`,
      height: `${SHARK_SIZE}px`,
      left: `-${SHARK_SIZE}px`,
      top: `${startY}px`,
      zIndex: '100',
      imageRendering: 'pixelated',
      backgroundImage: `url(${sharkSprite})`,
      backgroundSize: `${SHARK_SIZE * BACKGROUND_COLUMNS}px ${SHARK_SIZE * BACKGROUND_ROWS}px`,
      backgroundRepeat: 'no-repeat',
      backgroundPosition: `0px -${SHARK_SIZE * BACKGROUND_COLUMNS}px`,
      pointerEvents: 'none',
    })
    container.appendChild(shark)

    let frame = 0
    let x = -SHARK_SIZE
    let lastFrameTime = 0

    const updateFrame = (): void => {
      frame = frame === 0 ? 1 : 0
      shark.style.backgroundPosition = `-${frame * SHARK_SIZE}px -${SHARK_SIZE * BACKGROUND_COLUMNS}px`
    }

    const moveShark = (): void => {
      x += SHARK_SPEED
      shark.style.left = `${x}px`
    }

    const isOutOfScreen = (): boolean => {
      return x > container.clientWidth + SHARK_SIZE
    }

    const animate = (timestamp: number): void => {
      if (lastFrameTime === 0) lastFrameTime = timestamp
      if (timestamp - lastFrameTime > FRAME_INTERVAL_MS) {
        updateFrame()
        lastFrameTime = timestamp
      }

      moveShark()

      if (isOutOfScreen()) {
        shark.remove()
        return
      }
      requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }

  private showBombAnimation(container: HTMLElement): void {
    const BOMB_SIZE = 100
    const FRAME_INTERVAL_MS = 100
    const BACKGROUND_COLUMNS = 3
    const BACKGROUND_ROWS = 4
    const TOTAL_FRAMES = BACKGROUND_COLUMNS * BACKGROUND_ROWS

    const bomb = document.createElement('div')
    const centerX = Math.random() * (container.clientWidth - BOMB_SIZE)
    const centerY = Math.random() * (container.clientHeight - BOMB_SIZE)
    Object.assign(bomb.style, {
      position: 'absolute',
      width: `${BOMB_SIZE}px`,
      height: `${BOMB_SIZE}px`,
      left: `${centerX}px`,
      top: `${centerY}px`,
      zIndex: '100',
      imageRendering: 'pixelated',
      backgroundImage: `url(${bombSprite})`,
      backgroundSize: `${BOMB_SIZE * BACKGROUND_COLUMNS}px ${BOMB_SIZE * BACKGROUND_ROWS}px`,
      backgroundRepeat: 'no-repeat',
      backgroundPosition: '0 0',
      pointerEvents: 'none',
    })
    container.appendChild(bomb)

    let frame = 0
    let lastFrameTime = 0
    const animate = (timestamp: number): void => {
      if (lastFrameTime === 0) lastFrameTime = timestamp
      if (timestamp - lastFrameTime > FRAME_INTERVAL_MS) {
        const col = frame % BACKGROUND_COLUMNS
        const row = Math.floor(frame / BACKGROUND_COLUMNS)
        bomb.style.backgroundPosition = `${-col * BOMB_SIZE}px ${-row * BOMB_SIZE}px`
        frame++
        lastFrameTime = timestamp
      }
      if (frame >= TOTAL_FRAMES) {
        bomb.remove()
        return
      }
      requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }
}

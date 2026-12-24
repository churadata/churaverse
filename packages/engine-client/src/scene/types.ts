/* eslint-disable @typescript-eslint/naming-convention */
import type { IMainScene } from './IScene/IMainScene'
import type { IMeetingScene } from './IScene/IMeetingScene'
import type { ITitleScene } from './IScene/ITitleScene'

export interface SceneMap {
  TitleScene: ITitleScene
  MainScene: IMainScene
  MeetingScene: IMeetingScene
}

export type Scenes = SceneMap[keyof SceneMap]
export type SceneName = keyof SceneMap

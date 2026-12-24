import type { JSXFunc } from 'churaverse-engine-client'
import { MeetingControlBarComponent } from './MeetingControlBarComponent'
import style from './MeetingScreenComponent.module.scss'
import { MeetingSidebarComponent } from './MeetingSidebarComponent'
import { VideoGridComponent } from './VideoGridComponent'

export const MEETING_SCREEN_ID = 'meeting-screen'
export const MAIN_AREA_ID = 'meeting-main-area'

export const MeetingScreenComponent: JSXFunc = () => {
  return (
    <div className={style.meetingScreen} id={MEETING_SCREEN_ID}>
      <div className={style.mainArea} id={MAIN_AREA_ID}>
        <VideoGridComponent />
        <MeetingSidebarComponent />
      </div>
      <MeetingControlBarComponent />
    </div>
  )
}

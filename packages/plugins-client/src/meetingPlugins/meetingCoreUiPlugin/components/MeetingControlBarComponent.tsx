import type { JSXFunc } from 'churaverse-engine-client'
import style from './MeetingControlBarComponent.module.scss'

// スタイルのエクスポート（MeetingSessionPluginでボタンの状態切り替えに使用）
export { style as controlBarStyles }

export const MIC_TOGGLE_BUTTON_ID = 'mic-toggle-button'
export const CAMERA_TOGGLE_BUTTON_ID = 'camera-toggle-button'
export const MEETING_EXIT_BUTTON_ID = 'meeting-exit-button'
export const PARTICIPANTS_TOGGLE_BUTTON_ID = 'participants-toggle-button'
export const CHAT_TOGGLE_BUTTON_ID = 'chat-toggle-button'
export const PORTAL_BUTTON_ID = 'portal-button'
export const REACTION_SHARK_BUTTON_ID = 'reaction-shark-button'
export const REACTION_BOMB_BUTTON_ID = 'reaction-bomb-button'

export const MeetingControlBarComponent: JSXFunc = () => {
  return (
    <div className={style.controlBar}>
      {/* 左セクション: リアクション */}
      <div className={style.leftSection}>
        <button className={`defaultStyle ${style.reactionButton}`} id={REACTION_SHARK_BUTTON_ID} title="サメ">
          🦈
        </button>
        <button className={`defaultStyle ${style.reactionButton}`} id={REACTION_BOMB_BUTTON_ID} title="爆弾">
          💣
        </button>
      </div>

      <div className={style.centerSection}>
        {/* マイクボタン */}
        <button
          className={`defaultStyle ${style.controlButton} ${style.activeButton}`}
          id={MIC_TOGGLE_BUTTON_ID}
          title="マイク"
        >
          <svg className={style.icon} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5z" />
            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
            <line
              x1="3"
              y1="3"
              x2="21"
              y2="21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className={style.slashLine}
            />
          </svg>
        </button>

        {/* カメラボタン */}
        <button
          className={`defaultStyle ${style.controlButton} ${style.activeButton}`}
          id={CAMERA_TOGGLE_BUTTON_ID}
          title="カメラ"
        >
          <svg className={style.icon} viewBox="0 0 24 24" fill="currentColor">
            <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
            <line
              x1="3"
              y1="3"
              x2="21"
              y2="21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className={style.slashLine}
            />
          </svg>
        </button>

        {/* 退出ボタン */}
        <button
          className={`defaultStyle ${style.controlButton} ${style.exitButton}`}
          id={MEETING_EXIT_BUTTON_ID}
          title="退出"
        >
          <svg className={style.icon} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08c-.18-.17-.29-.42-.29-.7 0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28-.79-.74-1.69-1.36-2.67-1.85-.33-.16-.56-.5-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z" />
          </svg>
        </button>
      </div>

      <div className={style.rightSection}>
        {/* ゲームモードポータル */}
        <button className={`defaultStyle ${style.portalButton}`} id={PORTAL_BUTTON_ID} title="ゲームモードON">
          <svg className={style.icon} viewBox="0 0 24 24" fill="currentColor">
            <path d="M15 7.5V2H9v5.5l3 3 3-3zM7.5 9H2v6h5.5l3-3-3-3zM9 16.5V22h6v-5.5l-3-3-3 3zM16.5 9l-3 3 3 3H22V9h-5.5z" />
          </svg>
          <span className={style.portalLabel}>ゲームモードON</span>
        </button>

        {/* メンバー一覧ボタン */}
        <button className={`defaultStyle ${style.sidebarButton}`} id={PARTICIPANTS_TOGGLE_BUTTON_ID} title="参加者">
          <svg className={style.icon} viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
          </svg>
        </button>

        {/* チャットボタン */}
        <button className={`defaultStyle ${style.sidebarButton}`} id={CHAT_TOGGLE_BUTTON_ID} title="チャット">
          <svg className={style.icon} viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
          </svg>
        </button>
      </div>
    </div>
  )
}

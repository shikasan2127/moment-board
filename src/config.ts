// 画面切り替え・自動スクロールなどの表示チューニング値を一箇所に集約する。

/** 画面1（活動）⇄ 画面2（在室予測）の切り替え間隔 */
export const SCREEN_CYCLE_MS = 15 * 1000

/** 時間帯枠の自動スクロール間隔 */
export const AUTO_SCROLL_MS = 4 * 1000

/** 通知画面を出しておく時間（動画の長さと同じ 30 秒） */
export const NOTICE_DURATION_MS = 30 * 1000

/** 通知の動画が始まってから、下に情報の帯を重ねるまでの時間（セリフが終わるころ） */
export const NOTICE_INFO_DELAY_MS = 5 * 1000

/** 通知の動画（public/ に置く） */
export const NOTICE_VIDEO_URL = '/notice.mp4'

/** 通知の音量（0〜1）。VITE_NOTICE_VOLUME で変えられる */
export const NOTICE_VOLUME: number = (() => {
  const v = Number(import.meta.env.VITE_NOTICE_VOLUME ?? '1')
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1
})()

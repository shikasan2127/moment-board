// 表示のチューニング値を一箇所に集約する。

/** 表示データを取りに行く間隔。毎分の 5 秒過ぎに取る（H:00 の通知を遅れずに拾うため） */
export const POLL_INTERVAL_MS = 60 * 1000

/** 毎分の何ミリ秒過ぎに取るか（slackbot が毎分の判定を終えてから取るため） */
export const POLL_OFFSET_MS = 5 * 1000

/** 列に並べる人のアイコンの最大数。これを超えた分は「+N」にまとめる */
export const MEMBER_LIMIT = 8

/** 今行われている活動の参加者のアイコンの最大数 */
export const ONGOING_MEMBER_LIMIT = 6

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

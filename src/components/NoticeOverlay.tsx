import { useEffect, useRef, useState } from 'react'
import type { BoardNotice } from '../types'
import { NOTICE_DURATION_MS, NOTICE_INFO_DELAY_MS, NOTICE_VIDEO_URL, NOTICE_VOLUME } from '../config'

interface Props {
  notice: BoardNotice
  onClose: () => void
}

/**
 * 通知画面。動画を全画面で流し、NOTICE_INFO_DELAY_MS 後に下へ情報の帯を重ね、
 * NOTICE_DURATION_MS（または動画の終わり）でメイン画面に戻る。
 *
 * 音つきの自動再生がブラウザに止められたときは、音なしで流して右上に注意を出す
 * （ラズパイの Chromium は --autoplay-policy=no-user-gesture-required で起動する）。
 * 動画を読み込めないときは、文字だけの画面を出す。
 */
export function NoticeOverlay({ notice, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [showInfo, setShowInfo] = useState(false)
  const [muted, setMuted] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const info = setTimeout(() => setShowInfo(true), NOTICE_INFO_DELAY_MS)
    const end = setTimeout(onClose, NOTICE_DURATION_MS)
    return () => {
      clearTimeout(info)
      clearTimeout(end)
    }
  }, [notice.id, onClose])

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    v.currentTime = 0
    v.volume = NOTICE_VOLUME
    v.muted = false
    v.play().catch(() => {
      // 音つきの自動再生が許可されていない
      v.muted = true
      setMuted(true)
      v.play().catch(() => setFailed(true))
    })
  }, [notice.id])

  return (
    <div className="notice" role="alert" aria-live="assertive">
      {failed ? (
        <div className="notice-fallback">遊びチャンス到来!!</div>
      ) : (
        <video
          ref={videoRef}
          className="notice-video"
          src={NOTICE_VIDEO_URL}
          playsInline
          preload="auto"
          onEnded={onClose}
          onError={() => setFailed(true)}
        />
      )}

      {muted && <div className="notice-muted">音声の自動再生がブロックされています</div>}

      <div className={`notice-info${showInfo ? ' notice-info--shown' : ''}`}>
        <span className="notice-hour">{notice.hour}時から</span>
        {notice.activities.length > 0 && (
          <div className="notice-activities">
            {notice.activities.map((a) =>
              a.imageUrl ? (
                <img key={a.id} src={a.imageUrl} alt={a.name} title={a.name} className="notice-activity" />
              ) : (
                <div key={a.id} className="notice-activity notice-activity--text">
                  {a.name}
                </div>
              ),
            )}
          </div>
        )}
        {notice.members.length > 0 && (
          <div className="notice-members">
            <span className="notice-members-label">参加できそうな人</span>
            <div className="notice-avatars">
              {notice.members.map((m) => (
                <img key={m.name} src={m.avatarUrl} alt={m.name} title={m.name} className="notice-avatar" />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

import { useBoardData } from '../hooks/useBoardData'
import { useAutoReload } from '../hooks/useAutoReload'
import { useNightMode } from '../hooks/useNightMode'
import { useNotice } from '../hooks/useNotice'
import { NoticeOverlay } from './NoticeOverlay'
import { Timeline } from './Timeline'

/** 画面全体。データを受け取り各部に配る。切り替えもスクロールもしない 1 画面。 */
export function Board() {
  const { data, status } = useBoardData()
  useAutoReload()
  const isNight = useNightMode()
  const { notice, close } = useNotice(data)

  // 初回取得前はスケルトン表示
  if (!data) {
    return (
      <div className={`board board--loading${isNight ? ' board--night' : ''}`}>
        <p className="board-loading-text">
          {status === 'error' ? 'データを取得できません' : '読み込み中…'}
        </p>
        {notice && <NoticeOverlay key={notice.id} notice={notice} onClose={close} />}
      </div>
    )
  }

  return (
    <div className={`board${isNight ? ' board--night' : ''}`}>
      {status === 'error' && (
        <div className="board-error-badge" title="最新データの取得に失敗しています">
          ⚠ 更新エラー
        </div>
      )}

      {data.hours.length === 0 ? (
        <p className="board-outside-hours">現在は表示対象の時間外です</p>
      ) : (
        <Timeline columns={data.hours} currentTime={data.currentTime} />
      )}

      {notice && <NoticeOverlay key={notice.id} notice={notice} onClose={close} />}
    </div>
  )
}

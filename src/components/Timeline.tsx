import type { BoardColumn } from '../types'
import { HourColumn } from './HourColumn'

interface Props {
  columns: BoardColumn[]
  /** 今の時刻 "HH:MM"（縦線の位置に使う） */
  currentTime: string
}

/** 今の時刻の、その時間帯の中での位置（0〜1） */
function minuteFraction(currentTime: string): number {
  const m = Number(currentTime.split(':')[1])
  return Number.isFinite(m) ? Math.min(1, Math.max(0, m / 60)) : 0
}

/**
 * 時間帯の列を横に並べ、見出しの下に、列をまたぐ 1 本の帯を重ねる。
 * 帯の各区間は下の列と同じ幅で、遊びの見込み（playLevel）を濃さで表す。今の列の区間には今の位置に縦線を引く。
 */
export function Timeline({ columns, currentTime }: Props) {
  const template = { gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }
  const frac = minuteFraction(currentTime)
  return (
    <main className="timeline">
      <div className="timeline-cols" style={template}>
        {columns.map((c) => (
          <HourColumn key={c.hour} column={c} />
        ))}
      </div>
      <div className="band" style={template} aria-label="遊びの見込み">
        {columns.map((c, i) => (
          <div key={c.hour} className={`band-seg band-seg--${c.playLevel}`}>
            {i === 0 && <span className="band-label">遊びの見込み</span>}
            {c.isNow && <div className="band-now" style={{ left: `calc(${frac} * (100% - var(--gap) / 2))` }} />}
          </div>
        ))}
      </div>
    </main>
  )
}

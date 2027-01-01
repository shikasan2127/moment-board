import type { BoardColumn } from '../types'
import { MEMBER_LIMIT } from '../config'
import { ActivityIcon } from './ActivityIcon'
import { OngoingCard } from './OngoingCard'
import { PersonGrid } from './PersonGrid'

interface Props {
  column: BoardColumn
}

/**
 * 1時間帯の列。見出しの下は帯（Timeline が列をまたいで重ねる）のための余白。
 * 今の列で活動が行われていればその活動を、そうでなければおすすめの活動を出し、下に参加できそうな人を出す。
 */
export function HourColumn({ column }: Props) {
  const showOngoing = column.isNow && column.ongoing.length > 0
  return (
    <section className={`hour-col${column.isNow ? ' hour-col--now' : ''}`}>
      <header className="hour-col-header">
        {column.hour}時{column.isNow && <span className="hour-col-now">（今）</span>}
      </header>
      <div className="hour-col-band-space" aria-hidden="true" />

      <div className="hour-col-body">
        {showOngoing ? (
          <ul className="ongoing-list">
            {column.ongoing.map((a) => (
              <OngoingCard key={a.id} activity={a} />
            ))}
          </ul>
        ) : (
          column.recommended.length > 0 && (
            <div className="icon-row">
              {column.recommended.map((a) => (
                <ActivityIcon key={a.id} activity={a} />
              ))}
            </div>
          )
        )}

        <div className="hour-col-members">
          <span className="hour-col-members-label">参加できそうな人</span>
          <PersonGrid people={column.members} max={MEMBER_LIMIT} />
        </div>
      </div>
    </section>
  )
}

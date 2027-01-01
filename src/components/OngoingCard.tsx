import type { BoardOngoing } from '../types'
import { ONGOING_MEMBER_LIMIT } from '../config'
import { PersonGrid } from './PersonGrid'

interface Props {
  activity: BoardOngoing
}

/** 今行われている活動1件：名前・始まった時刻・参加者。 */
export function OngoingCard({ activity }: Props) {
  return (
    <li className="ongoing-card">
      <div className="ongoing-card-title">
        {activity.imageUrl && <img src={activity.imageUrl} alt="" className="ongoing-card-logo" />}
        <span className="ongoing-card-name">{activity.name}</span>
        <span className="ongoing-card-time">{activity.startedAt}〜</span>
      </div>
      <PersonGrid people={activity.members} max={ONGOING_MEMBER_LIMIT} small />
    </li>
  )
}

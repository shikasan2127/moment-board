import type { BoardIcon } from '../types'

interface Props {
  activity: BoardIcon
}

/** 活動のアイコン。画像がなければ名前を書いた四角。 */
export function ActivityIcon({ activity }: Props) {
  return activity.imageUrl ? (
    <img src={activity.imageUrl} alt={activity.name} title={activity.name} className="activity-icon" />
  ) : (
    <div className="activity-icon activity-icon--text" title={activity.name}>
      {activity.name}
    </div>
  )
}

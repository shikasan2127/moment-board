import type { BoardPerson } from '../types'
import { Avatar } from './Avatar'

interface Props {
  people: BoardPerson[]
  /** 並べる最大数。超えた分は「+N」にまとめる（スクロールしない） */
  max?: number
  /** 小さいアイコン（今行われている活動の参加者など） */
  small?: boolean
}

/** メンバーのアイコンを重ねずに並べる。収まらない分は「+N」。 */
export function PersonGrid({ people, max, small }: Props) {
  if (people.length === 0) {
    return <p className="people-empty">—</p>
  }
  const shown = max !== undefined && people.length > max ? people.slice(0, max - 1) : people
  const rest = people.length - shown.length

  return (
    <div className={`person-grid${small ? ' person-grid--small' : ''}`}>
      {shown.map((person) => (
        <Avatar key={person.name} person={person} />
      ))}
      {rest > 0 && <div className="avatar avatar-more">+{rest}</div>}
    </div>
  )
}

// サーバ未接続時の開発用モックデータ（VITE_USE_MOCK=true で使用）。
// 今の列に「今行われている活動」を 2 つ、ほかの列におすすめの活動と参加できそうな人を入れている。
//
// アバター画像は public/avatars/ の実画像を参照する。

import type { BoardData, BoardPerson } from './types'

function person(name: string): BoardPerson {
  return { name, avatarUrl: `/avatars/${name}.png` }
}

const M = ['enami', 'nakamura', 'hanada', 'hayashi', 'natsuki', 'hiroto', 'niwa', 'ryuki', 'tada', 'gomamono'].map(person)

const smash = { id: 1, name: 'スマブラ', imageUrl: null }
const mahjong = { id: 2, name: '麻雀', imageUrl: null }
const mariokart = { id: 3, name: 'マリカ', imageUrl: null }
const catan = { id: 4, name: 'カタン', imageUrl: null }

export const mockBoardData: BoardData = {
  currentTime: '15:20',
  hours: [
    {
      hour: 15,
      isNow: true,
      playLevel: 3,
      recommended: [smash, mahjong],
      members: [M[8], M[9]],
      ongoing: [
        { ...smash, startedAt: '14:10', members: M.slice(0, 4) },
        { ...mahjong, startedAt: '15:02', members: M.slice(4, 8) },
      ],
    },
    { hour: 16, isNow: false, playLevel: 2, recommended: [smash, mariokart, mahjong], members: [M[0], M[1], M[4], M[8], M[9]], ongoing: [] },
    { hour: 17, isNow: false, playLevel: 1, recommended: [smash, catan], members: [M[0], M[4], M[9]], ongoing: [] },
    { hour: 18, isNow: false, playLevel: 0, recommended: [mahjong], members: [M[9]], ongoing: [] },
  ],
  notice: null,
}

import { useCallback, useEffect, useRef, useState } from 'react'
import type { BoardData, BoardNotice } from '../types'
import { NOTICE_VIDEO_URL } from '../config'

/** 最後に出した通知の ID を覚えておくキー（再読み込みで同じ通知を出し直さないため） */
const LAST_NOTICE_KEY = 'moment-board:last-notice-id'

/** 通知のテストを始めるキー（キーボードの n） */
const TEST_KEY = 'n'

/** URL に ?test-notice を付けたとき、読み込みからテスト通知を出すまでの時間 */
const TEST_ON_LOAD_DELAY_MS = 3 * 1000

function readLastId(): string | null {
  try {
    return localStorage.getItem(LAST_NOTICE_KEY)
  } catch {
    return null
  }
}

function writeLastId(id: string): void {
  try {
    localStorage.setItem(LAST_NOTICE_KEY, id)
  } catch {
    // 保存できなくても通知は出す（再読み込みで出し直すだけ）
  }
}

/**
 * テスト用の通知を、今の表示データから作る。
 * 次の時間帯（なければ今の時間帯）の活動と人を使う。
 * 今の API は通知用の「おすすめの活動」を返さないので、活動一覧で代用する。
 */
function buildTestNotice(data: BoardData | null): BoardNotice {
  const hour = data?.hours[1] ?? data?.hours[0]
  const nextHour = hour?.hour ?? (new Date().getHours() + 1) % 24
  return {
    id: `test-${Date.now()}`,
    hour: nextHour,
    activities: (hour?.activities ?? []).slice(0, 3).map(({ id, name, imageUrl }) => ({ id, name, imageUrl })),
    members: hour?.people ?? [],
  }
}

/**
 * 出すべき通知を返すフック。
 *
 * - API の notice の id が、最後に出した通知と違えば出す。
 * - テスト：キーボードの n、または URL の ?test-notice で、今のデータからテスト通知を出す。
 *   実機（ラズパイ）で動画・音・表示時間を確かめるためのもの。テスト通知は ID を記録しない。
 * - 起動時に動画を一度読み込んで、通知のときにすぐ再生できるようにする。
 */
export function useNotice(data: BoardData | null): { notice: BoardNotice | null; close: () => void } {
  const [notice, setNotice] = useState<BoardNotice | null>(null)
  const dataRef = useRef(data)
  dataRef.current = data

  // API の通知
  const apiNotice = data?.notice ?? null
  useEffect(() => {
    if (!apiNotice || apiNotice.id === readLastId()) return
    writeLastId(apiNotice.id)
    setNotice(apiNotice)
  }, [apiNotice])

  // テスト通知（n キー）
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === TEST_KEY) setNotice(buildTestNotice(dataRef.current))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // テスト通知（?test-notice）
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has('test-notice')) return
    const id = setTimeout(() => setNotice(buildTestNotice(dataRef.current)), TEST_ON_LOAD_DELAY_MS)
    return () => clearTimeout(id)
  }, [])

  // 動画の先読み（HTTP キャッシュに載せる）
  useEffect(() => {
    fetch(NOTICE_VIDEO_URL).catch(() => {})
  }, [])

  const close = useCallback(() => setNotice(null), [])
  return { notice, close }
}

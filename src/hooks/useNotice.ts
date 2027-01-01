import { useCallback, useEffect, useRef, useState } from 'react'
import type { BoardData, BoardNotice } from '../types'
import { NOTICE_VIDEO_URL } from '../config'

/** 最後に出した通知の ID を覚えておくキー（再読み込みで同じ通知を出し直さないため） */
const LAST_NOTICE_KEY = 'moment-board:last-notice-id'

/** 最後に API の通知を出した日（JST、YYYY-MM-DD）を覚えておくキー（1 日 1 回までにするため） */
const LAST_NOTICE_DATE_KEY = 'moment-board:last-notice-date'

const jstDateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/** 今日の日付（JST、YYYY-MM-DD） */
function todayJst(): string {
  return jstDateFormat.format(new Date())
}

/** 通知のテストを始めるキー（キーボードの n） */
const TEST_KEY = 'n'

/** URL に ?test-notice を付けたとき、読み込みからテスト通知を出すまでの時間 */
const TEST_ON_LOAD_DELAY_MS = 3 * 1000

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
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
 * - ただし API の通知は 1 日（JST）1 回まで。その日すでに出していれば出さない。
 *   1 日 1 回の判定は slackbot が行うので、これは slackbot の不具合で何度も鳴るのを防ぐ安全装置。
 * - テスト：キーボードの n、または URL の ?test-notice で、今のデータからテスト通知を出す。
 *   実機（ラズパイ）で動画・音・表示時間を確かめるためのもの。テスト通知は記録せず、1 日 1 回にも数えない。
 * - 起動時に動画を一度読み込んで、通知のときにすぐ再生できるようにする。
 */
export function useNotice(data: BoardData | null): { notice: BoardNotice | null; close: () => void } {
  const [notice, setNotice] = useState<BoardNotice | null>(null)
  const dataRef = useRef(data)
  dataRef.current = data

  // API の通知
  const apiNotice = data?.notice ?? null
  useEffect(() => {
    if (!apiNotice || apiNotice.id === read(LAST_NOTICE_KEY)) return
    write(LAST_NOTICE_KEY, apiNotice.id)
    const today = todayJst()
    if (read(LAST_NOTICE_DATE_KEY) === today) return
    write(LAST_NOTICE_DATE_KEY, today)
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

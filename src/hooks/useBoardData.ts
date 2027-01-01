import { useEffect, useState } from 'react'
import { useClock } from './useClock'
import { mockBoardData } from '../mockData'
import { fetchBoardData } from '../api/board'
import type { BoardData } from '../types'
import { POLL_INTERVAL_MS, POLL_OFFSET_MS } from '../config'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export type BoardStatus = 'loading' | 'ok' | 'error'

export interface BoardState {
  /** 表示データ。初回取得前は null（スケルトン表示） */
  data: BoardData | null
  /** error のときも data には最後に成功したデータを保持する */
  status: BoardStatus
}

/**
 * 画面に表示するデータを返すフック（データ取得の唯一の窓口）。
 *
 * stay-watch-slackbot の GET /api/board を毎分（毎分の POLL_OFFSET_MS 過ぎ）に取る。
 * H:00 の通知や、活動が始まったことを 1 分以内に出すため。取得失敗時は最後に成功したデータを
 * 保持したまま status を 'error' にする（共有モニターを真っ暗にしない）。
 *
 * VITE_USE_MOCK=true のときは従来どおりモックデータを返す。
 * 現在時刻だけは実時計（useClock）を使って常に最新にしている。
 */
export function useBoardData(): BoardState {
  const currentTime = useClock()
  const [data, setData] = useState<BoardData | null>(null)
  const [status, setStatus] = useState<BoardStatus>('loading')

  useEffect(() => {
    if (USE_MOCK) {
      setData(mockBoardData)
      setStatus('ok')
      return
    }

    let cancelled = false
    const controller = new AbortController()

    const load = async () => {
      try {
        const board = await fetchBoardData(controller.signal)
        if (cancelled) return
        setData(board)
        setStatus('ok')
      } catch {
        if (cancelled) return
        setStatus('error')
      }
    }

    load()
    // 次の「毎分の POLL_OFFSET_MS 過ぎ」にそろえてから、毎分取る
    let timer: ReturnType<typeof setInterval> | undefined
    const now = Date.now()
    const untilAligned = (POLL_INTERVAL_MS - (now % POLL_INTERVAL_MS) + POLL_OFFSET_MS) % POLL_INTERVAL_MS
    const first = setTimeout(() => {
      load()
      timer = setInterval(load, POLL_INTERVAL_MS)
    }, untilAligned)
    return () => {
      cancelled = true
      controller.abort()
      clearTimeout(first)
      if (timer) clearInterval(timer)
    }
  }, [])

  return {
    data: data ? { ...data, currentTime } : null,
    status,
  }
}

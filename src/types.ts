// 表示データの型定義。stay-watch-slackbot の GET /api/board のレスポンスと対応する。

/** 人物1件（参加できそうな人・活動の参加者） */
export interface BoardPerson {
  name: string
  avatarUrl: string
}

/** 活動1件（おすすめの活動・通知の活動） */
export interface BoardIcon {
  id: number
  name: string
  /** 活動ロゴ画像URL。未登録の場合は null */
  imageUrl: string | null
}

/** 今行われている活動1件（実績） */
export interface BoardOngoing extends BoardIcon {
  /** 始まった時刻 "HH:MM" */
  startedAt: string
  /** 参加者（途中で加わった人も） */
  members: BoardPerson[]
}

/** 1時間ぶんの列 */
export interface BoardColumn {
  /** 時（JST、0〜23） */
  hour: number
  /** 今の時間帯の列なら true */
  isNow: boolean
  /** 帯の段（0〜3）。遊びの実施中の確率を 0.10・0.20・0.30 で区切ったもの */
  playLevel: number
  /** おすすめの活動（最大3件） */
  recommended: BoardIcon[]
  /** 遊びに参加できそうな人 */
  members: BoardPerson[]
  /** 今行われている活動。今の列だけで、ほかの列は空 */
  ongoing: BoardOngoing[]
}

/** 通知に載せる活動（おすすめの活動と同じ形） */
export type BoardNoticeActivity = BoardIcon

/**
 * 通知1件。stay-watch-slackbot が「鳴らす」と決めたときだけ返す。
 * id が前回と変わったら通知画面（動画）を出す。
 */
export interface BoardNotice {
  /** 通知ごとに一意な ID（例: "2027-01-05T16"） */
  id: string
  /** 遊べそうな時間帯の開始時（JST、0〜23） */
  hour: number
  /** おすすめの活動（最大3件） */
  activities: BoardNoticeActivity[]
  /** 参加できそうな人 */
  members: BoardPerson[]
}

/** 画面全体に渡す表示データ */
export interface BoardData {
  /** データ生成時点の現在時刻 "HH:MM"（画面では実時計で上書きする） */
  currentTime: string
  /** 今の時刻から最大4時間ぶん（11〜19時）の列。夜間は空 */
  hours: BoardColumn[]
  /** 通知。出さないときは null */
  notice?: BoardNotice | null
}

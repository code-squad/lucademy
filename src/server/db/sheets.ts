// 구글 스프레드시트를 표처럼 읽고 쓰는 코드.
// 시트의 탭 하나 = 표 하나, 첫 행 = 컬럼 이름.
import { google } from 'googleapis'

/** 표 이름과 필요한 컬럼. 시트에서는 순서가 달라도 된다. 컬럼을 바꾸면 src/shared/models/도 같이 바꾼다. */
export const TABLES = {
  courses: ['id', 'title', 'description', 'status', 'order', 'createdAt'],
  steps: ['id', 'courseId', 'title', 'order'],
  tasks: ['id', 'stepId', 'title', 'content', 'order'],
} as const

export type TableName = keyof typeof TABLES
export type Row = Record<string, string>

const { GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY } = process.env
if (!GOOGLE_SHEET_ID || !GOOGLE_SERVICE_ACCOUNT_EMAIL || !GOOGLE_PRIVATE_KEY) {
  console.error('✖ .env에 GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY를 넣어주세요. (README 참고)')
  process.exit(1)
}

const spreadsheetId = GOOGLE_SHEET_ID
const sheets = google.sheets({
  version: 'v4',
  auth: new google.auth.JWT({
    email: GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  }),
})

/** 탭의 첫 행(헤더)을 읽는다. 비어 있으면 빈 배열. */
async function readHeader(table: TableName): Promise<string[]> {
  const { data } = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${table}!1:1` })
  return (data.values?.[0] ?? []).map((v) => String(v).trim())
}

async function writeHeader(table: TableName, header: string[]) {
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${table}!A1`,
    valueInputOption: 'RAW',
    requestBody: { values: [header] },
  })
}

/**
 * 시트를 사용할 준비를 한다. 이미 있는 탭과 데이터는 건드리지 않는다.
 * - 없는 탭만 새로 만든다.
 * - 헤더가 비어 있으면 컬럼 이름을 적는다.
 * - 헤더에 없는 컬럼만 오른쪽 끝에 추가한다. (기존 컬럼 순서·데이터 유지)
 */
export async function setupSheets() {
  const { data } = await sheets.spreadsheets.get({ spreadsheetId })
  const existing = new Set(data.sheets?.map((s) => s.properties?.title))
  const missing = (Object.keys(TABLES) as TableName[]).filter((t) => !existing.has(t))

  if (missing.length > 0) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: { requests: missing.map((title) => ({ addSheet: { properties: { title } } })) },
    })
  }

  for (const table of Object.keys(TABLES) as TableName[]) {
    const header = await readHeader(table)
    const missingColumns = TABLES[table].filter((col) => !header.includes(col))
    if (missingColumns.length > 0) await writeHeader(table, [...header, ...missingColumns])
  }
}

/** 표의 모든 행을 { 컬럼: 값 } 형태로 읽는다. 컬럼 위치는 시트의 실제 헤더를 따른다. */
export async function readRows(table: TableName): Promise<Row[]> {
  const { data } = await sheets.spreadsheets.values.get({ spreadsheetId, range: table })
  const [header = [], ...rows] = data.values ?? []
  const names = header.map((v) => String(v).trim())
  return rows
    .filter((cells) => cells.some((c) => String(c ?? '') !== '')) // 빈 줄 건너뛰기
    .map((cells) =>
      Object.fromEntries(TABLES[table].map((col) => [col, String(cells[names.indexOf(col)] ?? '')])),
    )
}

/** 표 맨 아래에 한 행을 추가한다. 값은 시트의 실제 헤더 순서에 맞춰 넣는다. */
export async function appendRow(table: TableName, row: Record<string, string | number>) {
  const header = await readHeader(table)
  if (header.length === 0) throw new Error(`"${table}" 탭에 헤더가 없습니다. setupSheets()를 먼저 실행하세요.`)
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: table,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [header.map((col) => row[col] ?? '')] },
  })
}

// 구글 스프레드시트를 표처럼 읽고 쓰는 코드.
// 시트의 탭 하나 = 표 하나, 첫 행 = 컬럼 이름.
// 시트 API만 담은 @googleapis/sheets를 쓴다(전체 googleapis보다 훨씬 작아 Netlify 함수가 빨리 뜬다).
import { auth, sheets as sheetsApi } from '@googleapis/sheets'

/** 표 이름과 필요한 컬럼. 시트에서는 순서가 달라도 된다. 컬럼을 바꾸면 src/shared/models/도 같이 바꾼다. */
export const TABLES = {
  // syllabus: 강의계획서(마크다운). 코스마다 하나라 별도 표 없이 칸으로 둔다. 구글 시트 한 칸은 5만 자까지.
  courses: ['id', 'title', 'description', 'status', 'order', 'createdAt', 'syllabus'],
  steps: ['id', 'courseId', 'title', 'order'],
  tasks: ['id', 'stepId', 'title', 'content', 'order'],
  // 코스의 공지사항(게시판). pinned는 'true'면 고정 공지. updatedAt은 마지막으로 고친 때.
  notices: ['id', 'courseId', 'title', 'content', 'pinned', 'createdAt', 'updatedAt'],
  // 수강 신청·등록: 어느 수강생(userId)이 어느 코스(courseId)를 신청했고 어떤 상태인지. 같은 코스·같은 사람은 한 줄만 둔다.
  // status: pending(승인 대기) · approved(수강생) · rejected(반려). 비어 있으면 approved로 본다.
  enrollments: ['id', 'courseId', 'userId', 'createdAt', 'status', 'decidedAt'],
  // 관리자가 만들어 주는 수강생 계정. 비밀번호는 그대로 두지 않고 해시만 저장한다.
  users: ['id', 'loginId', 'name', 'passwordHash', 'createdAt'],
} as const

export type TableName = keyof typeof TABLES
export type Row = Record<string, string>

const { GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY } = process.env
if (!GOOGLE_SHEET_ID || !GOOGLE_SERVICE_ACCOUNT_EMAIL || !GOOGLE_PRIVATE_KEY) {
  // 프로세스를 끄지 않고 오류를 던진다: 로컬에서는 서버가 이 문구와 함께 멈추고,
  // Netlify Function에서는 이 문구가 함수 로그에 남는다(환경 변수를 빠뜨렸을 때 바로 알 수 있게).
  throw new Error('✖ 환경 변수 GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY를 넣어주세요. (로컬은 .env, Netlify는 사이트 설정의 Environment variables. README 참고)')
}

const spreadsheetId = GOOGLE_SHEET_ID
const sheets = sheetsApi({
  version: 'v4',
  auth: new auth.JWT({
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

/**
 * 표 맨 아래에 여러 행을 한 번에 추가한다. 요청이 한 번이라 일부만 들어가는 일이 없고,
 * 구글 시트의 분당 쓰기 횟수 제한에도 걸리지 않는다(100명을 한 번에 만들 때).
 */
export async function appendRows(table: TableName, rows: Record<string, string | number>[]) {
  if (rows.length === 0) return
  const header = await readHeader(table)
  if (header.length === 0) throw new Error(`"${table}" 탭에 헤더가 없습니다. setupSheets()를 먼저 실행하세요.`)
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: table,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: rows.map((row) => header.map((col) => row[col] ?? '')) },
  })
}

/**
 * id가 같은 행을 찾아 values에 있는 컬럼만 바꾼다. 나머지 칸은 그대로 둔다.
 * 찾으면 true, 없으면 false.
 */
export async function updateRow(table: TableName, id: string, values: Record<string, string | number>) {
  const { data } = await sheets.spreadsheets.values.get({ spreadsheetId, range: table })
  const [header = [], ...rows] = data.values ?? []
  const names = header.map((v) => String(v).trim())
  const idIndex = names.indexOf('id')
  const index = rows.findIndex((cells) => String(cells[idIndex] ?? '') === id)
  if (idIndex === -1 || index === -1) return false

  const cells = rows[index]
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${table}!A${index + 2}`, // 1행은 헤더, 시트 행 번호는 1부터
    valueInputOption: 'RAW',
    requestBody: { values: [names.map((col, i) => (col in values ? values[col] : (cells[i] ?? '')))] },
  })
  return true
}

/** 열 번호(0부터)를 시트의 열 이름으로 바꾼다: 0 → A, 26 → AA */
const columnName = (index: number): string =>
  (index >= 26 ? columnName(Math.floor(index / 26) - 1) : '') + String.fromCharCode(65 + (index % 26))

/**
 * 여러 표의 order 칸만 한 번에 바꾼다. orders는 표마다 { id: 순서 }.
 * 한 요청으로 보내므로 일부만 저장되는 일이 없다.
 */
export async function updateOrders(orders: Partial<Record<TableName, Map<string, number>>>) {
  const data: { range: string; values: number[][] }[] = []
  for (const [table, orderById] of Object.entries(orders)) {
    const res = await sheets.spreadsheets.values.get({ spreadsheetId, range: table })
    const [header = [], ...rows] = res.data.values ?? []
    const names = header.map((v) => String(v).trim())
    const idIndex = names.indexOf('id')
    const column = columnName(names.indexOf('order'))
    rows.forEach((cells, i) => {
      const order = orderById.get(String(cells[idIndex] ?? ''))
      if (order !== undefined) data.push({ range: `${table}!${column}${i + 2}`, values: [[order]] })
    })
  }
  if (data.length === 0) return
  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId,
    requestBody: { valueInputOption: 'RAW', data },
  })
}

/**
 * id로 찾은 여러 행의 칸을 한 번에 바꾼다. changes는 { id: { 컬럼: 값 } }.
 * 한 요청으로 보내므로 일부만 저장되는 일이 없다. 찾은 id 목록을 돌려준다.
 */
export async function updateCells(table: TableName, changes: Map<string, Record<string, string | number>>) {
  const { data: res } = await sheets.spreadsheets.values.get({ spreadsheetId, range: table })
  const [header = [], ...rows] = res.values ?? []
  const names = header.map((v) => String(v).trim())
  const idIndex = names.indexOf('id')
  const data: { range: string; values: (string | number)[][] }[] = []
  const found: string[] = []
  rows.forEach((cells, i) => {
    const id = String(cells[idIndex] ?? '')
    const values = changes.get(id)
    if (!values) return
    found.push(id)
    for (const [col, value] of Object.entries(values)) {
      const c = names.indexOf(col)
      if (c !== -1) data.push({ range: `${table}!${columnName(c)}${i + 2}`, values: [[value]] })
    }
  })
  if (data.length > 0) {
    await sheets.spreadsheets.values.batchUpdate({ spreadsheetId, requestBody: { valueInputOption: 'RAW', data } })
  }
  return found
}

/**
 * id가 ids에 있는 행을 지운다(아래 행이 위로 올라온다). 지운 id 목록을 돌려준다.
 * 행 번호가 밀리지 않도록 아래 행부터 지우는 요청을 한 번에 보낸다.
 */
export async function deleteRows(table: TableName, ids: Set<string>) {
  const { data: res } = await sheets.spreadsheets.values.get({ spreadsheetId, range: table })
  const [header = [], ...rows] = res.values ?? []
  const idIndex = header.map((v) => String(v).trim()).indexOf('id')
  const targets = rows
    .map((cells, i) => ({ id: String(cells[idIndex] ?? ''), row: i + 1 })) // 0부터 센 시트 행 번호 (0행은 헤더)
    .filter((t) => ids.has(t.id))
  if (idIndex === -1 || targets.length === 0) return []

  const { data: book } = await sheets.spreadsheets.get({ spreadsheetId, fields: 'sheets.properties(sheetId,title)' })
  const sheetId = book.sheets?.find((s) => s.properties?.title === table)?.properties?.sheetId
  if (sheetId == null) throw new Error(`"${table}" 탭을 찾지 못했습니다.`)

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: targets
        .sort((a, b) => b.row - a.row)
        .map((t) => ({ deleteDimension: { range: { sheetId, dimension: 'ROWS', startIndex: t.row, endIndex: t.row + 1 } } })),
    },
  })
  return targets.map((t) => t.id)
}

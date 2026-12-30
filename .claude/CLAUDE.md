# Lucademy — 작업 지침

구글 스프레드시트를 DB로 쓰는 최소 LMS. Express API + React 화면(TypeScript). 사람용 소개·설치·사용법은 루트의 `README.md`에 있다.

- **목표**: 누구나 자기에게 맞는 LMS를 직접 만들 수 있는, 확장 가능한 최소 기반
- **성공 기준**: 관리자가 콘텐츠를 만들고 학생이 콘텐츠 완료까지 한 사이클을 돈다.
- **원칙**: 범용성(특정 도메인에 묶이지 않는다) · 확장성(최소 기능 위에 쉽게 덧붙인다) · 깔끔한 UI/UX(설명 없이 쓸 수 있다)

## 필요할 때 읽을 문서
| 문서 | 언제 |
|---|---|
| `.claude/docs/structure.md` | 파일을 찾거나 새로 만들 때 (디렉토리 구조, 시트 표) |
| `.claude/docs/api.md` | API를 쓰거나 고칠 때 (주소, 권한, 요청·응답, 로그인 쿠키) |
| `.claude/docs/operations.md` | 구글 시트 설정, 터미널 출력, Netlify 배포, npm 배포를 다룰 때 |

## 핵심 개념
- 콘텐츠: 코스 > 스텝 > 태스크. 코스마다 강의계획서 하나와 공지 여러 개가 있다.
- 역할: 관리자 · 학생(수강생) · 비로그인 방문자
- 코스·목차·강의계획서·공지는 누구나, 태스크 본문은 수강 승인(`approved`)된 수강생만 본다. 초안 코스는 사용자 화면에 나오지 않는다.

## 목표에는 있지만 아직 없는 것
- 코스·스텝·태스크 삭제 (공지와 수강생 계정 삭제는 있다)
- 태스크 완료 표시와 학습 기록. 만들 때의 규칙: 추방돼도 학습 기록은 남고, 재승인되면 그대로 이어서 학습한다.

## 명령
| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 화면(5173) + API(8787) 실행 |
| `npm run build` | 타입 검사 + 화면 빌드 |
| `npm run typecheck` | 타입 검사만 |
| `npm run setup:google` | 구글 시트 연결, 관리자 계정 설정 |
| `npm run try` | 시트 연결 확인. **시트에 예시 데이터를 실제로 추가한다** |

## 코드 규칙
- 관리자 화면은 `client/admin`, 사용자 화면은 `client/user`, 함께 쓰는 것은 `client/common`에 둔다.
- `pages/` 폴더 모양은 주소 모양과 같게 한다. 새 페이지는 `admin/router.tsx` 또는 `user/UserApp.tsx`에 등록한다.
- 시트 컬럼을 바꾸면 `server/db/sheets.ts`의 `TABLES`와 `shared/models/`를 함께 바꾼다.
- 터미널 출력은 `src/server/utils/terminal.ts`의 `log`를 쓴다.
- `.env`의 값은 저장소·문서·로그에 적지 않는다.
- 설치·사용법·구조가 바뀌면 `README.md`를, API·내부 규칙이 바뀌면 `.claude/docs/`를 고친다.

## 디자인 규칙

- **토큰은 변수로만**: 색·반경·글꼴은 `src/client/common/styles/global.css`의 `:root`에만 적는다. 화면 코드에는 `#000056` 같은 값을 직접 쓰지 않고 `bg-primary`, `text-muted-foreground`, `rounded-lg`처럼 변수 이름으로 쓴다.
- **글꼴**: 본문은 Pretendard(`--font-family`, npm 패키지로 직접 제공), 코드는 D2Coding(`--font-family-mono`, `@fontsource/d2coding` 400 굵기). Tailwind에서는 `font-sans`, `font-mono`.
- **변수 이름은 shadcn 규칙**: `--background`, `--foreground`, `--primary`, `--muted`, `--accent`, `--border`, `--radius`, `--sidebar` 등.
- **모든 화면은 같은 틀**: 관리자는 `Layout`(왼쪽 메뉴 + 본문), 사용자는 `UserLayout`(위쪽 띠 + 가운데 본문) 안에 `PageHeader`(제목·한 줄 설명·주요 버튼)로 시작하고, 표·목차·정보는 `Panel` 상자 안에 둔다.
- **상태 표시**: 공개는 채운 배지, 초안은 점선 배지 (`StatusBadge`).
- **shadcn 컴포넌트 추가**: `npx shadcn@latest add <이름>` → `src/client/common/components/ui/`에 생긴다(`components.json`에 경로가 적혀 있다). 가져다 쓸 때는 `@/common/components/ui/button`처럼 쓴다. 이 폴더 파일은 직접 고치지 않고, 바꿀 모양은 `className`으로 넘긴다.

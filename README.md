# Lucademy — 프로젝트 목표

**누구나 자기에게 맞는 LMS를 직접 만들 수 있는, 확장 가능한 최소 기반**

## 원칙
- **범용성** — 특정 도메인에 묶이지 않는다
- **확장성** — 최소 기능 위에 쉽게 덧붙일 수 있다
- **깔끔한 UI/UX** — 설명 없이 쓸 수 있다

## 성공 기준
관리자가 콘텐츠를 만들고 학생이 콘텐츠 완료까지 한 사이클을 돈다.

## 핵심 개념
| 항목 | 내용 |
|---|---|
| 구조 | 코스 > 스텝 > 태스크 |
| 역할 | 관리자 · 학생 · 비로그인 방문자 |

## 최소 기능
**관리자**
- 계정 생성
- 코스/스텝/태스크 생성·수정·삭제·순서 변경, 공개 상태(초안/공개)
- 수강생 추방

**방문자 · 학생**
- 코스 목록·소개 보기, 수강 신청·상태 확인 (비로그인 가능)
- 로그인 (관리자가 만든 계정)
- 승인 후: 태스크 학습

## 규칙
- 추방돼도 학습 기록은 남는다 → 재승인 시 그대로 이어서 학습

## 파일

* 관리자 화면은 admin, 사용자는 User, 공통으로 사용하는 부분은 common으로 나눈다.
* 디렉토리는 각각 화면에 맞게 폴더별로 새롭게 만든다.
```
src/
├── client/                  # 화면 (Vite + React + Tailwind + shadcn/ui)
│   ├── main.tsx             #   진입점 (React 마운트)
│   ├── App.tsx              #   주소 앞자리로 관리자/사용자 화면 고르기
│   ├── admin/               #   ── 관리자 전용 (/a...)
│   │   ├── AdminApp.tsx     #     시작점 (로그인 확인 + 왼쪽 메뉴 틀)
│   │   ├── router.tsx       #     주소 → 페이지 표
│   │   ├── pages/           #     화면 단위. 폴더 모양 = 주소 모양
│   │   │   ├── AdminLoginPage      # /a/login
│   │   │   ├── CourseListPage      # /a
│   │   │   ├── courses/            # /a/courses/... (코스·강의계획서·공지사항·수강생 등록·스텝·태스크 추가·수정)
│   │   │   └── users/              # /a/users, /a/users/new
│   │   ├── components/      #     관리자 전용 컴포넌트 (layout · course · outline · content · task · user)
│   │   ├── api/             #     서버 호출 → /api/admin/... (401이면 관리자 로그인 화면으로)
│   │   ├── constants/       #     표시용 상수 (상태 라벨 등)
│   │   └── utils/           #     유틸함수
│   ├── user/                #   ── 사용자 전용
│   │   ├── UserApp.tsx      #     시작점 + 주소 → 페이지 표
│   │   ├── pages/
│   │   │   ├── HomePage            # / (공개 코스 목록)
│   │   │   ├── LoginPage           # /login (수강생 로그인)
│   │   │   ├── MyPage              # /me (마이페이지: 내 계정 · 비밀번호 변경)
│   │   │   └── courses/            # 누구나 (태스크만 수강 승인된 수강생)
│   │   │       ├── CoursePage      # /courses/:courseId (목차 탭), …/syllabus (강의계획서 탭), …/notices (공지사항 탭)
│   │   │       ├── NoticePage      # /courses/:courseId/notices/:noticeId (공지 하나)
│   │   │       └── TaskPage        # /courses/:courseId/tasks/:taskId (태스크 본문 + 이전·다음)
│   │   ├── components/      #     사용자 전용 컴포넌트 (로그인 상태 · 코스 카드 · 스텝·태스크 목록 · 이전·다음)
│   │   ├── hooks/           #     useLearnerAsync (로그인 확인 뒤 불러오기, 로그인이 풀리면 로그인 화면으로) · useEnrollment (내 수강 상태)
│   │   ├── api/             #     서버 호출 → /api/... (공개 API)
│   │   └── utils/           #     주소(paths)
│   └── common/              #   ── 두 화면이 함께 쓰는 것
│       ├── components/      #     공통 컴포넌트 · layout(PageHeader·Panel) · markdown · ui(shadcn 원본)
│       ├── pages/           #     NotFoundPage (없는 주소)
│       ├── api/request.ts   #     서버 요청 함수
│       ├── hooks/           #     커스텀 훅 (useAsync: 로딩·오류 상태)
│       ├── lib/             #     shadcn 도우미 (cn)
│       ├── utils/           #     유틸함수
│       └── styles/global.css #    디자인 토큰 (색·반경·글꼴은 모두 :root 변수)
├── server/                  # API (Express)
│   ├── server.ts            #   서버 실행 (listen)
│   ├── app.ts               #   Express 앱 조립 (/api 아래에 라우터 등록)
│   ├── routes/              #   URL → 핸들러
│   │   ├── index.ts         #     /api/health + admin · public 묶기
│   │   ├── admin/           #     /api/admin/... 관리자 화면용 (session 말고는 모두 관리자 로그인 필요)
│   │   │   ├── session.ts   #       /api/admin/session (로그인·로그아웃)
│   │   │   ├── courses.ts   #       /api/admin/courses
│   │   │   ├── steps.ts     #       /api/admin/steps
│   │   │   ├── tasks.ts     #       /api/admin/tasks
│   │   │   └── users.ts     #       /api/admin/users (수강생 계정)
│   │   └── user/            #     /api/... 사용자 화면용
│   │       ├── session.ts   #       /api/session (수강생 로그인·로그아웃)
│   │       └── courses.ts   #       /api/courses (공개 코스 목록 · 코스 하나의 목차 · 태스크 하나 · 수강신청)
│   ├── repositories/        #   코스·스텝·태스크·수강생 조회·추가 (시트 값 → 타입 변환)
│   ├── db/sheets.ts         #   시트 읽기·쓰기 (탭 하나 = 표 하나, 첫 행 = 컬럼 이름)
│   ├── auth/                #   관리자·수강생 로그인 (서명한 쿠키) · 비밀번호 해시(scrypt)
│   ├── middlewares/         #   404 · 오류 처리 · 관리자만 통과(requireAdmin) · 수강생만 통과(requireUser)
│   └── utils/               #   공용 작은 함수 (검증, 정렬)
└── shared/models/           # 코스·스텝·태스크·수강생 타입 (화면·서버 공용)
```

- `scripts/try-sheets.ts`: 시트 연결 확인용 스크립트 (예시 데이터 추가, `npm run try`)
- `scripts/setup-google.ts`: 구글 클라우드·시트 자동 설정
- `packages/create-lucademy/`: 이 저장소를 템플릿으로 내보내는 npm 패키지 `@code-squad/create-lucademy` (아래 "npm으로 템플릿 내보내기")
- `netlify.toml`, `netlify/functions/api.ts`: Netlify 배포 설정 · Express 앱을 감싼 API 함수 (아래 "Netlify 배포")

## 디자인 규칙

- **토큰은 변수로만**: 색·반경·글꼴은 `src/client/common/styles/global.css`의 `:root`에만 적는다. 화면 코드에는 `#000056` 같은 값을 직접 쓰지 않고 `bg-primary`, `text-muted-foreground`, `rounded-lg`처럼 변수 이름으로 쓴다.
- **글꼴**: 본문은 Pretendard(`--font-family`, npm 패키지로 직접 제공), 코드는 D2Coding(`--font-family-mono`, `@fontsource/d2coding` 400 굵기). Tailwind에서는 `font-sans`, `font-mono`.
- **변수 이름은 shadcn 규칙**: `--background`, `--foreground`, `--primary`, `--muted`, `--accent`, `--border`, `--radius`, `--sidebar` 등.
- **모든 화면은 같은 틀**: 관리자는 `Layout`(왼쪽 메뉴 + 본문), 사용자는 `UserLayout`(위쪽 띠 + 가운데 본문) 안에 `PageHeader`(제목·한 줄 설명·주요 버튼)로 시작하고, 표·목차·정보는 `Panel` 상자 안에 둔다.
- **상태 표시**: 공개는 채운 배지, 초안은 점선 배지 (`StatusBadge`).
- **shadcn 컴포넌트 추가**: `npx shadcn@latest add <이름>` → `src/client/common/components/ui/`에 생긴다(`components.json`에 경로가 적혀 있다). 가져다 쓸 때는 `@/common/components/ui/button`처럼 쓴다. 이 폴더 파일은 직접 고치지 않고, 바꿀 모양은 `className`으로 넘긴다.

## 구글 시트 연결(DB 대용)

### 자동 설정 (추천)
```bash
npm install
npm run setup:google
```
스크립트가 순서대로 안내한다. 사용자가 할 일은 **구글 로그인**, **시트 공유**, **관리자 계정 정하기** 세 가지뿐이다.

1. gcloud 설치 확인 → 없으면 Mac/Windows 설치 방법을 보여주고 종료
2. 브라우저에서 구글 로그인
3. 클라우드 프로젝트 생성 → Sheets API 켜기 → 서비스 계정·키 발급 → `.env` 저장
4. 스프레드시트 주소 입력 → 서비스 계정 이메일을 **편집자**로 공유 → 연결 확인 (`courses`·`steps`·`tasks`·`notices`·`enrollments`·`users` 탭 생성)
5. 관리자 아이디·비밀번호 입력 → `.env`의 `ADMIN_ID`, `ADMIN_PASSWORD`에 저장 (비밀번호는 입력해도 화면에 보이지 않는다)

- 이미 구글 설정이 있으면 다시 할지 묻는다. 아니라고 하면 구글 단계는 건너뛰고, 새로 생긴 시트 탭(예: `users`)만 추가한 뒤 관리자 계정 단계로 간다. 관리자 계정을 나중에 바꾸고 싶을 때도 이렇게 다시 실행하면 된다.

- 개인 Gmail 계정을 권장한다. 회사·학교 계정은 보안 정책으로 키 발급이 막혀 있을 수 있다.
- 구글 클라우드를 처음 쓰는 계정은 https://console.cloud.google.com 에 한 번 접속해 약관에 동의해야 한다.
- 결제 정보는 필요 없다.

#### gcloud 설치
| 환경 | 명령 |
|---|---|
| Mac (Homebrew 있음) | `brew install --cask gcloud-cli` |
| Mac (Homebrew 없음) | `curl https://sdk.cloud.google.com \| bash` (질문은 모두 엔터) |
| Windows | `winget install --id Google.CloudSDK` 또는 [설치 파일](https://dl.google.com/dl/cloudsdk/channels/rapid/GoogleCloudSDKInstaller.exe) |

설치 후에는 컴퓨터를 재시작한다.

### 수동 설정
1. [Google Cloud Console](https://console.cloud.google.com/)에서 프로젝트를 만들고 **Google Sheets API**를 사용 설정한다.
2. **IAM 및 관리자 > 서비스 계정**에서 서비스 계정을 만들고, **키 > 키 추가 > JSON**으로 키 파일을 받는다.
3. 스프레드시트를 서비스 계정 이메일에 **편집자**로 공유한다.
4. `.env.example`을 `.env`로 복사하고 구글 값 3개와 관리자 아이디·비밀번호를 채운다.

### 연결 확인
```bash
npm run try
```
시트에 `courses`, `steps`, `tasks`, `notices`, `enrollments`, `users` 탭이 생기고 예시 데이터가 한 줄씩 들어가면 성공.
이미 있는 탭과 데이터는 그대로 두고, 없는 탭과 컬럼만 추가한다. 시트의 컬럼 순서는 바꿔도 된다.

## 실행
```bash
npm run dev
```
화면과 API가 함께 뜬다. 화면에서 `/api/...`로 보낸 요청은 Vite가 API 서버로 넘겨준다.

### 터미널 로그 읽는 법
`npm run setup:google`, `npm run dev`, `npm create`는 같은 모양으로 출력한다(`src/server/utils/terminal.ts`). 새 출력을 넣을 때도 이 `log`를 쓴다.

| 모양 | 뜻 | 할 일 |
|---|---|---|
| `━━ 3/6 제목` (파랑) | 단계 시작 | 없음 |
| `· …중...` (흐리게) | 진행 중 | 기다린다 |
| `✔ …` (초록) | 끝남 | 없음 |
| `? … >` (파랑 ?) | 입력을 기다림 | 답을 입력하고 엔터 |
| `▶ 직접 할 일` + 노란 `┃` 막대 | 브라우저 등에서 직접 해야 하는 일 | 적힌 대로 한다 |
| `$ 명령` (굵은 파랑) | 입력할 명령 | 그대로 입력한다 |
| `✖ 오류: …` (빨강) | 실패 | 바로 아래 "해결 방법"을 따르고, "고친 뒤 다시 실행"의 명령을 입력한다 |

| 대상 | 주소 | 참고 |
|---|---|---|
| 사용자 화면 | http://localhost:5173 | 관리자가 만든 계정으로 로그인, 14일 유지 |
| 관리자 화면 | http://localhost:5173/a | `.env`의 `ADMIN_ID`·`ADMIN_PASSWORD`로 로그인, 7일 유지 |
| API | http://localhost:8787/api | 포트 변경: `API_PORT=8788 npm run dev` |

### 사용자 화면
- 공개한 코스의 목차·강의계획서·공지는 누구나 보고, 태스크 본문은 그 코스에 **수강 승인된 수강생**만 본다. 승인 전에는 목차의 태스크에 자물쇠가 붙는다.
- 코스 설명 바로 아래 **수강신청** 버튼: 로그인하지 않았으면 로그인 화면으로 가고, 로그인했으면 수강신청이 들어가 '승인 대기 중'이 된다. 관리자가 승인하면 '수강 중', 반려하면 다시 신청할 수 있다.
- **마이페이지**(`/me`): 위쪽 띠의 이름을 누르면 간다. 내 이름·아이디를 보고 비밀번호를 바꾼다.
- 코스를 열면 스텝별 태스크 목록이 나오고, 태스크 본문은 이전·다음으로 이어서 읽는다.

### 관리자 화면
- **코스·스텝·태스크**: 추가는 각 목록의 추가 버튼, 수정은 줄 오른쪽 끝의 연필, 순서는 `순서 변경`에서 끌어 옮긴 뒤 저장한다.
- **태스크 내용**: 마크다운으로 쓰고 미리보기로 확인한다. 본문 글자 크기·간격은 `global.css`의 `--reading-*` 변수로 바꾼다.
- **수강생 추가**: 한 줄에 한 명씩 `이름` 또는 `이름, 아이디`로 명단을 붙여넣는다(엑셀·구글 시트 복사 가능, 한 번에 300명까지). 비운 아이디와 비밀번호는 자동으로 정해진다.
- **수강생 관리**: 목록에서 여러 명을 골라 비밀번호를 초기화하거나 삭제한다. 삭제는 시트에서 행을 지우므로 되돌릴 수 없다.
- **코스 수강생**: 코스를 고르고 `코스 수강생` 줄을 누른다. 위 표는 수강생 화면에서 들어온 **수강신청**(골라서 승인·반려), 아래 표는 **수강생**(골라서 수강 취소)이다. `수강생 직접 등록`으로 신청 없이 바로 넣을 수도 있다.

> 비밀번호는 해시로만 저장된다. 수강생을 추가하거나 비밀번호를 초기화한 직후 CSV로 내려받거나 복사해 두지 않으면 다시 볼 수 없다.

## Netlify 배포
화면은 `npm run build`로 만든 `dist/`를 정적 파일로 올리고, API는 `netlify/functions/api.ts`가 Express 앱(`src/server/app.ts`)을 함수 하나로 감싸서 받는다. 로컬과 같은 코드가 돈다. 설정은 모두 `netlify.toml`에 있다.

- `/api/*` → API 함수 (`/.netlify/functions/api/*`)
- 그 밖의 모든 주소 → `index.html` (화면이 주소를 보고 페이지를 고른다. 새로고침해도 404가 나지 않는다)

### 1. 환경 변수
Netlify 사이트 설정 → **Environment variables**에 `.env`와 같은 이름·값을 넣는다. 비밀 값이라 `netlify.toml`이나 저장소에는 적지 않는다.

| 이름 | 값 |
|---|---|
| `GOOGLE_SHEET_ID` | `.env`와 같은 값 |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | `.env`와 같은 값 |
| `GOOGLE_PRIVATE_KEY` | `.env`의 값을 `\n`이 들어간 한 줄 그대로 (서버가 줄바꿈으로 바꿔 읽는다) |
| `ADMIN_ID`, `ADMIN_PASSWORD` | 관리자 계정 |

빠뜨리면 API가 500으로 답하고, Netlify의 함수 로그(Logs → Functions)에 빠진 이름이 나온다.

### 2. 올리기
둘 중 하나.

- **GitHub 저장소에 연결 (추천)**: 저장소에 push한 뒤 Netlify에서 **Add new site → Import an existing project**로 저장소를 고른다. 빌드 설정은 `netlify.toml`을 읽으므로 따로 넣지 않는다. 이후 push할 때마다 자동으로 배포된다.
- **Netlify CLI로 바로 올리기** (저장소 없이):
  ```bash
  npx netlify-cli login
  npx netlify-cli deploy --build --prod
  ```
  처음 올릴 때 새 사이트를 만들지 묻는다. 환경 변수는 CLI로 올리기 전에 사이트 설정에 넣어 둔다.

### 알아 둘 점
- **시트 준비는 배포된 쪽에서 하지 않는다**: 함수는 요청마다 새로 뜰 수 있어서 서버 시작 때 하던 시트 준비(없는 탭·컬럼 추가)를 건너뛴다. 새 표·컬럼을 추가했으면 로컬에서 `npm run dev`를 한 번 켜서 준비한다.
- **https 쿠키**: 함수는 Netlify 앞단의 `X-Forwarded-Proto`를 믿도록(`trust proxy`) 되어 있어, https 접속이면 로그인 쿠키에 `secure`가 붙는다.
- **시트 읽기 한도**: 구글 시트 API는 서비스 계정 하나당 분당 60번 읽기가 한도다. 지금은 화면 하나에 시트를 4번쯤 읽으므로, 사람이 몰리면 429 오류가 날 수 있다.
- **함수 크기**: 구글 API는 시트만 담은 `@googleapis/sheets`를 써서 함수 묶음이 2MB쯤이다. 전체 `googleapis`(34MB)는 쓰지 않는다. 다른 구글 API가 필요하면 그 API만 담은 `@googleapis/<이름>` 패키지를 추가한다.

## npm으로 템플릿 내보내기
이 저장소는 npm 패키지 `@code-squad/create-lucademy`로도 나간다. 받는 사람은 아래 한 줄로 같은 프로젝트를 새 폴더에 만든다.
```bash
npm create @code-squad/lucademy@latest my-lms
```

패키지는 `packages/create-lucademy/`에 있다. 템플릿을 따로 관리하지 않는다: `npm publish`(또는 `npm pack`) 직전에 `scripts/build-template.js`가 저장소의 지금 파일을 `template/`으로 복사한다.
- git이 관리하는 파일만 담는다(`.env`, `node_modules`, `dist`, `.claude`, `packages/`는 빠진다). `.env.example`은 담는다.
- npm이 `.gitignore`를 빼 버리므로 `_gitignore`로 담았다가 만들 때 되돌린다.
- 만들 때 `package.json`의 `name`을 폴더 이름으로 바꾼다.

### 내보내는 순서 (자동)
main에 push하면 GitHub Actions(`.github/workflows/publish.yml`)가 npm에 올린다. 단, **`packages/create-lucademy/package.json`의 `version`이 npm에 아직 없을 때만** 올린다(같은 버전은 다시 올릴 수 없다). 코드만 바꾼 push는 검사만 하고 건너뛴다.
1. 코드를 고치고, 템플릿으로 내보낼 때가 되면 버전을 올린다:
   ```bash
   cd packages/create-lucademy
   npm version patch --no-git-tag-version
   ```
2. 커밋하고 main에 push한다. GitHub의 Actions 탭 → "npm 배포"에서 결과를 본다. 올리기 전에 타입 검사와 빌드를 하고, 실패하면 올리지 않는다.
3. 담길 파일을 미리 보려면 `npm pack --dry-run` (올리지 않는다).

이 워크플로 파일은 템플릿에 담지 않는다(만든 프로젝트가 이 패키지를 배포하려 하지 않게).

### 처음 한 번: npm에 이 저장소를 등록 (Trusted Publishing)
GitHub에 npm 토큰을 저장하지 않는다. 대신 npm이 "이 저장소의 이 워크플로에서 온 배포만 받는다"고 등록해 둔다. `code-squad` npm 조직의 관리자가 한다.
1. npmjs.com → `@code-squad/create-lucademy` → **Settings** → **Trusted Publisher** → **GitHub Actions**
2. Organization or user `code-squad`, Repository `lucademy`, Workflow filename `publish.yml`, Environment는 비워 둔다.
3. 저장한다. (원하면 같은 화면의 Publishing access를 "Require two-factor authentication and disallow tokens"로 바꿔 토큰 배포를 막는다. 자동 배포는 계속 된다.)

### 손으로 내보내기 (비상용)
npmjs.com의 `code-squad` 조직 멤버여야 한다(2단계 인증 필요).
```bash
cd packages/create-lucademy
npm login
npm publish
```

## API
API도 화면처럼 둘로 나눈다.
- **사용자 화면용** `/api/...` (`routes/user/`): 코스 목록은 누구나 본다(공개(published) 코스만). 수강생 로그인은 `/api/session`.
- **관리자 화면용** `/api/admin/...` (`routes/admin/`): `/api/admin/session` 말고는 모두 **관리자 로그인이 필요**하다. 로그인하지 않으면 401을 돌려준다.

로그인 상태는 서버가 서명한 쿠키(`lucademy_admin`, httpOnly)로 기억한다. 서명 키는 `.env`의 비밀 값으로 만들므로, 관리자 아이디·비밀번호를 바꾸면 기존 로그인이 모두 풀린다.
수강생 로그인은 다른 쿠키(`lucademy_user`, httpOnly, 14일)를 쓴다. 서명에 그 계정의 비밀번호 해시를 넣으므로, 관리자가 비밀번호를 초기화하거나 계정을 지우면 그 수강생의 로그인도 바로 풀린다. 그래서 로그인을 확인할 때마다 시트의 users 표를 한 번 읽는다.

| 메서드 | 주소 | 설명 |
|---|---|---|
| GET | `/api/health` | 서버 상태 확인 |
| GET | `/api/session` | **사용자용** 수강생 로그인 상태 (`{ user }`, 로그인하지 않았으면 `user: null`) |
| POST | `/api/session` | **사용자용** 수강생 로그인 (`{ loginId, password }`. 아이디는 대소문자 구분 없음. 틀리면 401) |
| DELETE | `/api/session` | **사용자용** 수강생 로그아웃 |
| PUT | `/api/session/password` | **사용자용** 내 비밀번호 변경 (`{ currentPassword, newPassword }`, 새 비밀번호 8자 이상. 지금 비밀번호가 틀리면 400. 바꾸면 다른 기기의 로그인은 풀리고 지금 브라우저는 그대로) |
| GET | `/api/courses` | **사용자용** 공개 코스 목록 (`id`, `title`, `description`, `stepCount`, `taskCount`. 관리자가 정한 순서) |
| GET | `/api/courses/:id` | **사용자용** 코스 하나와 강의계획서·목차 (`{ course, syllabus, steps: [{ id, title, tasks: [{ id, title }] }] }`. `syllabus`는 마크다운, 없으면 `''`. 태스크 본문은 담지 않음. 누구나, 없거나 초안이면 404) |
| GET | `/api/courses/:id/tasks/:taskId` | **사용자용** 태스크 하나 (`{ course, step: { number, … }, task: { title, content, number: "1.2" }, prev, next }`. 이전·다음은 스텝을 넘어 이어짐. 이 코스에 수강 승인된 수강생만: 로그인 안 함 401, 승인 전(신청 안 함·대기·반려) 403 `{ error, status }`, 코스가 비공개이거나 태스크가 그 코스에 없으면 404) |
| GET | `/api/courses/:id/enrollment` | **사용자용** 내 수강 상태 (`{ status }`: `none`·`pending`·`approved`·`rejected`. 로그인한 수강생만, 코스가 비공개면 404) |
| POST | `/api/courses/:id/enrollment` | **사용자용** 수강신청 (승인 대기 `pending`가 됨. 반려됐으면 다시 신청. 이미 신청 중이거나 수강생이면 그대로. 로그인한 수강생만, 코스가 비공개면 404) |
| GET | `/api/courses/:id/notices` | **사용자용** 공지 목록 (`[{ id, title, pinned, createdAt, updatedAt }]`, 본문 없음. 고정 먼저, 최근 것부터. 누구나, 코스가 비공개면 404) |
| GET | `/api/courses/:id/notices/:noticeId` | **사용자용** 공지 하나 (`{ course, notice }`. 누구나, 코스가 비공개이거나 공지가 그 코스의 것이 아니면 404) |
| GET | `/api/admin/session` | 관리자 로그인 상태 (로그인했으면 `{ id }`, 아니면 401) |
| POST | `/api/admin/session` | 관리자 로그인 (`{ id, password }`가 `.env`의 관리자 계정과 같으면 쿠키를 붙임) |
| DELETE | `/api/admin/session` | 관리자 로그아웃 |
| GET | `/api/admin/courses` | 코스 목록 |
| POST | `/api/admin/courses` | 코스 만들기 (`title` 필수, `description`·`status` 선택, 초안으로 시작) |
| GET | `/api/admin/courses/:id` | 코스 하나 |
| PATCH | `/api/admin/courses/:id` | 코스 정보 수정 (`title`, `description`, `status`, `syllabus` 중 보낸 것만 바뀜. `syllabus`는 강의계획서 마크다운, 45,000자까지, `''`이면 지움) |
| GET | `/api/admin/courses/:id/steps` | 코스 목차 (스텝 목록 + 각 스텝의 `tasks`) |
| POST | `/api/admin/courses/:id/steps` | 스텝 추가 (`title`, 목차 맨 끝에 붙음) |
| GET | `/api/admin/courses/:id/notices` | 코스의 공지 목록 (고정 먼저, 최근 것부터) |
| POST | `/api/admin/courses/:id/notices` | 공지 쓰기 (`title` 필수 100자까지, `content`(마크다운 45,000자까지)·`pinned`(true/false) 선택) |
| GET | `/api/admin/notices/:id` | 공지 하나 |
| PATCH | `/api/admin/notices/:id` | 공지 수정 (`title`, `content`, `pinned` 중 보낸 것만 바뀜, `updatedAt` 갱신) |
| DELETE | `/api/admin/notices/:id` | 공지 삭제 (시트에서 행을 지움, 되돌릴 수 없음) |
| GET | `/api/admin/courses/:id/enrollments` | 코스의 수강신청자·수강생·반려된 사람 (`[{ user, status, createdAt, decidedAt }]`. `status`: `pending` 승인 대기 · `approved` 수강생 · `rejected` 반려) |
| POST | `/api/admin/courses/:id/enrollments` | 수강생 직접 등록 (`{ userIds }`, 300명까지. 신청 중·반려된 사람은 승인으로 바뀌고, 이미 수강생이면 건너뜀. 없는 계정이 섞이면 404, 아무도 등록 안 함. 결과 `{ changed, skipped }`) |
| POST | `/api/admin/courses/:id/enrollments/approve` | 수강신청 승인 (`{ userIds }`. 신청 중인 사람만 수강생이 되고 나머지는 건너뜀) |
| POST | `/api/admin/courses/:id/enrollments/reject` | 수강신청 반려 (`{ userIds }`. 신청 중인 사람만. 반려된 사람은 다시 신청할 수 있음) |
| DELETE | `/api/admin/courses/:id/enrollments` | 수강 취소 (`{ userIds }`. 수강생의 줄만 지우고 계정은 그대로. 결과 `{ changed, skipped }`) |
| PUT | `/api/admin/courses/:id/order` | 목차 순서 변경 (`{ steps: [{ id, taskIds }] }`, 코스의 모든 스텝·태스크를 순서대로) |
| PATCH | `/api/admin/steps/:id` | 스텝 수정 (`title`) |
| POST | `/api/admin/steps/:id/tasks` | 태스크 추가 (`title` 필수, `content` 선택, 스텝 맨 끝에 붙음) |
| PATCH | `/api/admin/tasks/:id` | 태스크 수정 (`title`, `content` 중 보낸 것만 바뀜) |
| GET | `/api/admin/users` | 수강생 목록 (비밀번호 해시는 담지 않음) |
| POST | `/api/admin/users/passwords` | 비밀번호 초기화 (`{ users: [{ id, password }] }`, 새 비밀번호는 화면이 정하고 서버는 해시만 저장. 없는 계정이 섞이면 404이고 아무것도 바꾸지 않음) |
| DELETE | `/api/admin/users` | 수강생 삭제 (`{ ids: [...] }`, 시트에서 행을 지움. 그 사람의 수강 등록도 함께 지움. 이미 없는 계정은 건너뜀) |
| POST | `/api/admin/users` | 수강생 여러 명 만들기 (`{ users: [{ loginId, name, password }] }`, 최대 300명. `loginId` 영문·숫자·`._-` 3~32자, `password` 8자 이상. 아이디는 소문자로 저장. 하나라도 잘못되면 400, 아이디가 겹치면 409이고 아무도 만들지 않음. 시트에는 한 번에 추가) |

예시 (로그인 쿠키를 파일에 받아 두고 쓴다):
```bash
curl -c cookie.txt -H 'Content-Type: application/json' -d '{"id":"관리자아이디","password":"비밀번호"}' localhost:8787/api/admin/session
curl -b cookie.txt localhost:8787/api/admin/courses
```

## 라이선스

[MIT](LICENSE)

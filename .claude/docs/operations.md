# 설정 · 실행 · 배포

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
시트에 `courses`, `steps`, `tasks`, `notices`, `enrollments`, `users` 탭이 생기고, `courses`·`steps`·`tasks`에 예시 데이터가 한 줄씩 들어가면 성공. 실행할 때마다 예시가 새로 추가된다.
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
- git이 관리하는 파일만 담는다(`.env`, `node_modules`, `dist`, `packages/`는 빠진다). `.env.example`과 AI용 문서(`.claude/CLAUDE.md`, `.claude/docs/`)는 담는다.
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

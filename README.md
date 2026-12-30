# Lucademy

구글 스프레드시트를 데이터베이스로 쓰는 작은 LMS

- **관리자**는 코스를 만들고 공지를 쓰고 수강신청을 승인
- **수강생**은 코스를 신청하고, 승인받으면 태스크를 차례로 읽으며 학습

**목차** · [설치](#설치) · [전체 구조](#전체-구조) · [기술 스택](#기술-스택) · [사용 방법](#사용-방법) · [Netlify 배포](#netlify-배포) · [문제 해결](#문제-해결) · [내 서비스에 맞게 바꾸기](#내-서비스에-맞게-바꾸기)

## 설치

### 준비물

| 준비물 | 참고 |
|---|---|
| [Node.js](https://nodejs.org) 24 이상 | `node -v`로 확인 |
| 구글 계정 | 개인 Gmail 권장. 회사·학교 계정은 보안 정책 때문에 키 발급이 막힐 수 있음 |
| 빈 구글 스프레드시트 | [sheets.new](https://sheets.new)에서 생성 |
| gcloud CLI | 구글 시트 자동 연결에 사용. [설치 방법](#구글-시트-연결) |

구글 클라우드를 처음 쓴다면 [콘솔](https://console.cloud.google.com)에 한 번 접속해 약관에 동의가 필요하다.

### 시작하기

```bash
npm create @code-squad/lucademy@latest my-lms   # 1. my-lms 폴더에 프로젝트 만들기
cd my-lms
npm install                                     # 2. 필요한 패키지 설치
npm run setup:google                            # 3. 구글 시트 연결, 관리자 계정 정하기
npm run dev                                     # 4. 실행
```

`✔ 시트 연결 완료` 메세지가 보이면 브라우저에서 볼 수 있다.

| 화면  | 주소                      | 로그인                  |
| --- | ----------------------- | -------------------- |
| 사용자 | http://localhost:5173   | .                    |
| 관리자 | http://localhost:5173/a | 3번에서 정한 관리자 계정으로 로그인 |

### 구글 시트 연결

`npm run setup:google`이 구글 클라우드 설정을 대신하고, 결과를 `.env` 파일에 저장

1. 브라우저에서 구글에 로그인
2. 스프레드시트 주소를 붙여넣고, 화면에 나온 서비스 계정 이메일을 시트의 **편집자**로 공유
3. 관리자 아이디와 비밀번호 세팅

관리자 계정을 바꿀 때도 같은 명령을 다시 실행한다. `.env`는 공유하거나 저장소에 올리지 않는다.

#### gcloud CLI 설치 방법

| 환경 | 명령 |
|---|---|
| Mac (Homebrew 있음) | `brew install --cask gcloud-cli` |
| Mac (Homebrew 없음) | `curl https://sdk.cloud.google.com \| bash` (질문에는 모두 엔터) |
| Windows | `winget install --id Google.CloudSDK` |

설치한 뒤 컴퓨터를 재시작한다.

#### 👆gcloud 없이 직접 연결하는 방법

1. [Google Cloud Console](https://console.cloud.google.com/)에서 프로젝트를 만들고 **Google Sheets API**를 사용 설정한다.
2. **IAM 및 관리자 > 서비스 계정**에서 서비스 계정을 만들고, **키 > 키 추가 > JSON**으로 키 파일을 받는다.
3. 스프레드시트를 서비스 계정 이메일에 **편집자**로 공유한다.
4. `.env.example`을 `.env`로 복사하고 값을 채운다.

## 전체 구조

### 인프라 구조

```mermaid
flowchart LR
    U["수강생 · 방문자"] --> W
    A["관리자"] --> W

    subgraph APP["Lucademy (내 컴퓨터 또는 Netlify)"]
        W["화면<br/>React"] -->|"/api 요청"| S["API<br/>Express"]
    end

    S -->|"서비스 계정으로 읽기 · 쓰기"| G[("구글 스프레드시트")]
```

| 부분 | 내 컴퓨터 (`npm run dev`) | Netlify |
|---|---|---|
| 화면 | Vite 개발 서버 (5173 포트) | `dist/` 정적 파일 |
| API | Express 서버 (8787 포트) | Express를 감싼 Netlify Function 하나 |
| 데이터 | 구글 스프레드시트 | 구글 스프레드시트 |
| 비밀 값 | `.env` 파일 | 사이트 설정의 환경 변수 |

### 데이터

```mermaid
erDiagram
    courses ||--o{ steps : "스텝"
    steps ||--o{ tasks : "태스크"
    courses ||--o{ notices : "공지"
    courses ||--o{ enrollments : "수강 신청"
    users ||--o{ enrollments : "신청한 사람"
```

| 탭 | 담는 것 |
|---|---|
| `courses` | 코스 정보, 공개 상태, 강의계획서 |
| `steps` | 코스 안의 단원 |
| `tasks` | 스텝 안의 학습 내용(마크다운) |
| `notices` | 코스 공지사항 |
| `enrollments` | 수강신청과 승인 상태 |
| `users` | 수강생 계정(비밀번호는 해시로만 저장) |

### 폴더

```text
src/
├── client/          화면
│   ├── admin/         관리자 화면 (/a로 시작하는 주소)
│   ├── user/          사용자 화면
│   └── common/        두 화면이 함께 쓰는 컴포넌트와 스타일
├── server/          API
│   ├── routes/        주소별 요청 처리
│   ├── repositories/  표별 데이터 읽기·쓰기
│   ├── db/            구글 시트 연결
│   └── auth/          로그인과 비밀번호
└── shared/models/   화면과 API가 함께 쓰는 타입
netlify/             Netlify 배포용 API 함수
scripts/             구글 시트 설정 도구
.claude/             AI 도구용 문서 (상세 구조, API 명세, 운영)
```

## 기술 스택

- Typescript
- React
- Vite
- TailwindCSS, shadcn/ui
- react-markdown, dnd-kit
- Express
- Google Sheets API



## 사용 방법

콘텐츠는 **코스 > 스텝 > 태스크** 순서로 담는다.

```mermaid
flowchart LR
    A1["관리자<br/>코스 만들고 공개"] --> A2["관리자<br/>수강생 계정 전달"]
    A2 --> U1["수강생<br/>로그인 · 수강신청"]
    U1 --> A3["관리자<br/>승인"]
    A3 --> U2["수강생<br/>태스크 학습"]
```

### 관리자: 첫 코스 열기

1. `/a`에 로그인해 코스를 만든다. 새 코스는 **초안**이라 수강생에게 보이지 않는다.
2. 코스에 스텝을 추가하고, 스텝 안에 태스크를 추가한다. 태스크 본문은 마크다운으로 쓰고 미리보기로 확인한다. 순서는 **순서 변경**에서 끌어서 바꾼다.
3. 필요하면 강의계획서와 공지사항을 쓴다.
4. 코스 수정 화면에서 상태를 **공개**로 바꾼다.
5. 왼쪽 **수강생** 메뉴에서 계정을 만든다. `이름` 또는 `이름, 아이디`를 한 줄에 한 명씩 붙여넣는다.
6. 만들어진 아이디와 비밀번호를 **바로 내려받거나 복사해** 수강생에게 전달한다. 이 화면을 벗어나면 비밀번호를 다시 볼 수 없다.
7. 수강신청이 들어오면 코스의 **코스 수강생**에서 승인하거나 반려한다. 신청 없이 직접 등록할 수도 있다.

### 수강생: 학습하기

1. 첫 화면에서 코스를 골라 목차, 강의계획서, 공지사항을 살펴본다. 여기까지는 로그인하지 않아도 된다.
2. 받은 계정으로 로그인하고 **수강신청**을 누른다.
3. 상태가 **승인 대기 중**에서 **수강 중**으로 바뀌면 태스크를 열 수 있다.
4. 첫 태스크부터 **이전·다음**으로 이어서 읽는다.
5. 위쪽의 내 이름을 누르면 비밀번호를 바꿀 수 있다.

### 열람 권한

공개된 코스 기준.

| 내용 | 방문자 | 로그인한 수강생 | 승인된 수강생 |
|---|:---:|:---:|:---:|
| 코스 목록, 목차, 강의계획서, 공지 | ✅ | ✅ | ✅ |
| 수강신청 | | ✅ | 완료 |
| 태스크 본문 | | | ✅ |

> 코스·스텝·태스크 삭제와 태스크 완료 기록은 아직 없다. 코스를 숨기려면 상태를 초안으로 바꾼다.

## Netlify 배포

빌드 설정은 `netlify.toml`에 들어 있다.

1. 내 컴퓨터에서 `npm run dev`를 한 번 실행해 시트를 준비한다. 배포된 API는 탭을 만들지 않는다.
2. 프로젝트를 GitHub 저장소에 올린다.
3. Netlify에서 **Add new site → Import an existing project**로 저장소를 고른다.
4. 사이트 설정의 **Environment variables**에 `.env`의 값 다섯 개를 넣고 배포한다.

| 환경 변수 | 내용 |
|---|---|
| `GOOGLE_SHEET_ID` | 스프레드시트 ID |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | 서비스 계정 이메일 |
| `GOOGLE_PRIVATE_KEY` | 서비스 계정 키 (`\n`이 들어간 한 줄 그대로) |
| `ADMIN_ID`, `ADMIN_PASSWORD` | 관리자 계정 |

이후에는 저장소에 push할 때마다 자동으로 배포된다. CLI로 올리는 방법은 [운영 문서](.claude/docs/operations.md#netlify-배포) 참고.

## 라이선스

[MIT](LICENSE)

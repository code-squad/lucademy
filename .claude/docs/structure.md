# 디렉토리 구조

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
- `packages/create-lucademy/`: 이 저장소를 템플릿으로 내보내는 npm 패키지 `@code-squad/create-lucademy` (`operations.md`의 "npm으로 템플릿 내보내기")
- `netlify.toml`, `netlify/functions/api.ts`: Netlify 배포 설정 · Express 앱을 감싼 API 함수 (`operations.md`의 "Netlify 배포")

## 시트 표

탭 하나 = 표 하나, 첫 행 = 컬럼 이름. 정의는 `src/server/db/sheets.ts`의 `TABLES`.

| 탭 | 컬럼 | 참고 |
|---|---|---|
| `courses` | id, title, description, status, order, createdAt, syllabus | status: `draft`·`published` |
| `steps` | id, courseId, title, order | |
| `tasks` | id, stepId, title, content, order | content는 마크다운 |
| `notices` | id, courseId, title, content, pinned, createdAt, updatedAt | pinned는 `true`면 고정 |
| `enrollments` | id, courseId, userId, createdAt, status, decidedAt | status: `pending`·`approved`·`rejected`, 비면 approved. 코스·사람마다 한 줄 |
| `users` | id, loginId, name, passwordHash, createdAt | 비밀번호는 scrypt 해시만 |

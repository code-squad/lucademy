# API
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

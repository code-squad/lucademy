# @code-squad/create-lucademy

Lucademy 프로젝트를 새로 만든다. Lucademy는 구글 스프레드시트를 DB로 쓰는 최소 LMS(코스 > 스텝 > 태스크)다. Express API와 React 화면으로 되어 있고, 받은 코드를 마음대로 고쳐 나에게 맞는 LMS로 키운다.

## 시작하기

Node 24 이상이 필요하다.

```bash
npm create @code-squad/lucademy@latest my-lms
cd my-lms
npm install
npm run setup:google
npm run dev
```

- `npm run setup:google`: 구글 클라우드 서비스 계정과 시트를 연결하고, 관리자 아이디·비밀번호를 정한다(`.env`에 저장).
- `npm run dev`: 사용자 화면 http://localhost:5173, 관리자 화면 http://localhost:5173/a

배포(Netlify)와 구조 설명은 만든 프로젝트의 `README.md`를 본다.

## 들어 있는 것

- 관리자: 코스·스텝·태스크 만들기와 순서 변경, 마크다운 편집, 수강생 계정 여러 명 만들기·비밀번호 초기화·삭제
- 사용자: 공개 코스 목록, 수강생 로그인, 스텝·태스크 목록, 태스크 읽기(이전·다음)
- Netlify 배포 설정(`netlify.toml`, API는 Netlify Function)

## 라이선스

MIT

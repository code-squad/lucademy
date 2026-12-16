// 모든 라우터를 한 곳에서 묶는다.
// - /api/admin/...  관리자 화면용 (routes/admin/). 로그인한 관리자만.
// - /api/...        사용자 화면용 (routes/user/). 공개 코스 목록 · 수강생 로그인.
// 새 API는 쓰는 화면에 맞춰 admin/ 또는 user/ 에 추가한다.
import { Router } from 'express'
import { adminRouter } from './admin/index.ts'
import { userRouter } from './user/index.ts'

export const router = Router()

router.get('/health', (_req, res) => {
  res.json({ ok: true })
})
router.use('/admin', adminRouter)
router.use('/', userRouter)

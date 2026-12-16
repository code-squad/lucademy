// 사용자 화면 전용 컴포넌트. 공용 컴포넌트(common/components/)도 함께 내보내 한 곳에서 가져다 쓴다.
// layout/   사용자 화면 틀 (위쪽 띠)
// course/   코스 목록의 카드
export * from '../../common/components/index.ts'
export * from './layout/UserLayout.tsx'
export * from './course/CourseCard.tsx'

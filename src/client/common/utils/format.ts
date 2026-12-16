export const formatDate = (iso: string) =>
  iso ? new Date(iso).toLocaleDateString('ko-KR') : '-'

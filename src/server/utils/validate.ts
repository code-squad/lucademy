/** 문자열이고 비어 있지 않은지 */
export const isText = (v: unknown): v is string => typeof v === 'string' && v.trim() !== ''

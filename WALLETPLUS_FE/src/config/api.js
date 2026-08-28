// API 설정
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://walletplus.gbnam.dev/api/v1'

export const getPassUrl = (params) => {
  const queryString = new URLSearchParams(params).toString()
  return `${API_BASE_URL}/pass?${queryString}`
}

// 프로덕션 환경 확인
export const isProduction = import.meta.env.PROD


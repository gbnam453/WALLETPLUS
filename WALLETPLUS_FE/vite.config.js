import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 22012,
    host: true
  },
  preview: {
    port: 22012,
    host: true
  },
  build: {
    // Production 빌드 출력 디렉토리: build/
    // 표준화된 출력 디렉토리로, preview와 serve 스크립트도 이 디렉토리를 사용합니다.
    outDir: 'build'
  }
})

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // @/ = src/client/ (예: @/common/components/ui/button. shadcn 컴포넌트가 이 별칭을 쓴다)
    alias: { '@': fileURLToPath(new URL('./src/client', import.meta.url)) },
  },
  server: {
    // 화면에서 /api 로 보낸 요청을 API 서버(Express)로 넘긴다
    proxy: { '/api': `http://localhost:${process.env.API_PORT ?? 8787}` },
  },
})

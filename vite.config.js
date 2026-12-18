import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// เว็บอยู่ที่ https://gh.natthaya.online/ จึงใช้ base "/"
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  server: { open: true },
})

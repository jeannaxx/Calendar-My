import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// BASE_PATH มาจาก GitHub Actions (/Calendar-My/) ตอนใช้โดเมนของตัวเองให้เป็น "/"
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  server: { open: true },
})

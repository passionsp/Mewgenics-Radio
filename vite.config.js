import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'                     // 新增

export default defineConfig({
  plugins: [vue()],
  resolve: {                                // 新增
    alias: {
      '@': path.resolve(__dirname, 'src'),  // 把 @ 映射到 src 目录
    },
  },
  base: '/',
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
})
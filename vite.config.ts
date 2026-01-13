import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        proxy: {
          '/api': {
            target: 'http://localhost:5000', // Đảm bảo Backend của bạn đang chạy ở cổng 5000
            changeOrigin: true,
            // Nếu Backend của bạn có prefix /api trong code (ví dụ: app.use('/api/...')) thì giữ nguyên.
            // Nếu Backend KHÔNG có /api, hãy bỏ comment dòng dưới đây:
            // rewrite: (path) => path.replace(/^\/api/, '') 
          },
        },
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
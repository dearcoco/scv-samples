import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// 포트는 고정한다 (strictPort) — 다른 포트로 밀려 뜨면 주소가 달라져 헷갈린다.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5177, host: '127.0.0.1', strictPort: true },
  preview: { port: 5177, host: '127.0.0.1', strictPort: true },
  build: { outDir: 'dist', sourcemap: true }
});

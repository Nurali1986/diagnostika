import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  // Barcha JSX maxsus runtime orqali o'tadi: matndagi emojilar SVG ikonkaga almashtiriladi (src/iconjsx, src/lib/icons.js)
  plugins: [react({ jsxImportSource: '@ijsx' })],
  resolve: { alias: { '@ijsx': fileURLToPath(new URL('./src/iconjsx', import.meta.url)) } },
  server: {
    port: 5173,
    proxy: { '/api': process.env.API_PROXY || 'http://localhost:3001' },
  },
});

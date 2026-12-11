import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  // Barcha JSX maxsus runtime orqali o'tadi: matndagi emojilar SVG ikonkaga almashtiriladi (src/iconjsx, src/lib/icons.js)
  plugins: [
    react({ jsxImportSource: '@ijsx' }),
    // Dev-serverda ham «/» — statik portfolio, «/tannarx/» — kalkulyator (prod'da buni nginx.conf qiladi)
    { name: 'static-home', configureServer(s) { s.middlewares.use((req, _res, next) => {
      const u = req.url.split('?')[0];
      if (u === '/') req.url = '/portfolio/index.html'; else if (u === '/tannarx/' || u === '/tannarx') req.url = '/tannarx/index.html';
      next();
    }); } },
  ],
  resolve: { alias: { '@ijsx': fileURLToPath(new URL('./src/iconjsx', import.meta.url)) } },
  server: {
    port: 5173,
    proxy: { '/api': process.env.API_PROXY || 'http://localhost:3001' },
  },
});

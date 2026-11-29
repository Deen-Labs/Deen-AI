import { resolve } from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function salahTimeRewriteMiddleware(req, res, next) {
  const rawUrl = req.url || '';
  const [urlPath, query] = rawUrl.split('?');
  const lower = urlPath.toLowerCase();
  const suffix = query ? '?' + query : '';

  if (lower === '/deen-ai.js' || lower === '/deenhub/deen-ai.js' || lower === '/deen-ai/deen-ai.js') {
    req.url = '/SalahTime/deen-ai.js';
    return next();
  }
  if (lower === '/deen-ai' || lower === '/deenhub' || lower === '/salahtime') {
    res.writeHead(301, { Location: '/SalahTime/' + suffix });
    res.end();
    return;
  }
  if (lower === '/deen-ai/' || lower === '/deenhub/' || lower === '/salahtime/') {
    req.url = '/SalahTime/index.html' + suffix;
  }
  next();
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'rewrite-salah-time-dev',
      configureServer(server) {
        server.middlewares.use(salahTimeRewriteMiddleware);
      },
      configurePreviewServer(server) {
        server.middlewares.use(salahTimeRewriteMiddleware);
      },
    },
  ],
  base: '/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        salahTime: resolve(__dirname, 'SalahTime/index.html'),
        deenAi: resolve(__dirname, 'Deen-AI/index.html'),
        deenHub: resolve(__dirname, 'DeenHub/index.html'),
      },
    },
  },
  server: {
    port: 5173,
    host: true,
    watch: {
      ignored: ['**/*.apk', '**/assets/*.apk', '**/.git/**', '**/*.tmp', '**/~*', '**/*.crdownload'],
    },
  },
  preview: {
    port: 4173,
    host: true,
  },
});

import fs from 'node:fs/promises';
import path from 'node:path';
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Serves admin.html at "/" in dev/preview and promotes dist-admin/admin.html
 * to dist-admin/index.html after production build so the admin host deploys cleanly.
 */
function adminHtmlEntryPlugin(): Plugin {
  return {
    name: 'admin-html-entry',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url && (req.url === '/' || !req.url.includes('.'))) {
          if (!req.url.startsWith('/src/') && !req.url.startsWith('/@')) {
            req.url = '/admin.html';
          }
        }
        next();
      });
    },
    async closeBundle() {
      const outDir = path.resolve(__dirname, 'dist-admin');
      const builtAdmin = path.join(outDir, 'admin.html');
      const targetIndex = path.join(outDir, 'index.html');
      try {
        await fs.access(builtAdmin);
        await fs.rename(builtAdmin, targetIndex);
      } catch {
        // ignore if not in build mode
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), adminHtmlEntryPlugin()],
  server: {
    port: 5174,
    strictPort: true,
    open: false,
  },
  preview: {
    port: 5174,
    strictPort: true,
  },
  build: {
    outDir: 'dist-admin',
    emptyOutDir: true,
    rollupOptions: {
      input: path.resolve(__dirname, 'admin.html'),
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});

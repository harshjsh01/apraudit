import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const rootDir = dirname(fileURLToPath(import.meta.url));
const pagesDir = resolve(rootDir, 'src/pages');

export default defineConfig({
  root: pagesDir,
  publicDir: resolve(rootDir, 'public'),
  build: {
    outDir: resolve(rootDir, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(pagesDir, 'index.html'),
        platform: resolve(pagesDir, 'platform.html'),
        jurisdictions: resolve(pagesDir, 'jurisdictions.html'),
        services: resolve(pagesDir, 'services.html'),
        requirements: resolve(pagesDir, 'requirements.html'),
        firmRegistration: resolve(pagesDir, 'firm-registration.html'),
        contact: resolve(pagesDir, 'contact.html'),
      },
    },
  },
});

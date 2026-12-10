import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const rootDir = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: resolve(rootDir, 'index.html'),
        platform: resolve(rootDir, 'platform.html'),
        jurisdictions: resolve(rootDir, 'jurisdictions.html'),
        services: resolve(rootDir, 'services.html'),
        requirements: resolve(rootDir, 'requirements.html'),
        contact: resolve(rootDir, 'contact.html'),
      },
    },
  },
});

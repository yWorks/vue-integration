import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const projectRoot = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  root: resolve(projectRoot, 'core/tests/browser'),
  plugins: [vue()],
  server: {
    host: 'localhost',
    port: 4173,
    strictPort: true,
  },
})

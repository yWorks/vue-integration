import vue from '@vitejs/plugin-vue'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const licenseBanner = `/*\n${readFileSync(new URL('./LICENSE', import.meta.url), 'utf8')}*/`

export default defineConfig({
  plugins: [vue()],
  build: {
    outDir: fileURLToPath(new URL('./dist', import.meta.url)),
    emptyOutDir: true,
    minify: true,
    sourcemap: false,
    lib: {
      entry: fileURLToPath(new URL('./index.ts', import.meta.url)),
      formats: ['es'],
      fileName: 'index',
      cssFileName: 'style',
    },
    rolldownOptions: {
      external: [/^vue(?:\/.*)?$/, '@yfiles/yfiles'],
      output: {
        banner: licenseBanner,
      },
    },
  },
})

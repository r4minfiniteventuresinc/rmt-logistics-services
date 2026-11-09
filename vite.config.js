import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

const preview = !!process.env.PREVIEW

export default defineConfig({
  server: {
    host: true,
    port: 5173,
  },
  plugins: [react(), preview ? viteSingleFile() : null].filter(Boolean),
  define: { __PREVIEW__: JSON.stringify(preview) },
  build: preview ? { outDir: 'dist-preview', assetsInlineLimit: 100000000 } : {},
})

import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import sitemap from './sitemap.plugin.js'

const preview = !!process.env.PREVIEW

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    server: {
      host: true,
      port: 5173,
    },
    plugins: [
      react(),
      preview ? viteSingleFile() : null,
      preview ? null : sitemap({
        siteUrl: env.VITE_SITE_URL || 'https://rmtlogisticsservices.com',
        apiUrl: env.VITE_API_URL,
      }),
    ].filter(Boolean),
    define: { __PREVIEW__: JSON.stringify(preview) },
    build: preview ? { outDir: 'dist-preview', assetsInlineLimit: 100000000 } : {},
  }
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'node:path'

// GitHub Pages project sites are served from /<repo-name>/, not the
// domain root - Vercel/Netlify/local dev all serve from root, so this
// only kicks in when the GH Actions deploy workflow sets it.
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1]
const base = process.env.DEPLOY_TARGET === 'gh-pages' && repoName ? `/${repoName}/` : '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Sherlock Tin',
        short_name: 'Sherlock Tin',
        description: 'Protect Your Privacy',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        background_color: '#0a0a0c',
        theme_color: '#0a0a0c',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // The app is a small, mostly-static shell around the camera and
        // localStorage - precache the built assets so it opens instantly
        // and works offline after the first successful load. Camera
        // access itself always requires the live device hardware and is
        // never cached.
        globPatterns: ['**/*.{js,css,html,png,svg,ico}'],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})

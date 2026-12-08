import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import mkcert from 'vite-plugin-mkcert'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const base = mode === 'pages' ? '/exoplanet-mass-definition-frontend/' : '/'
  return {
    base,
    plugins: [
      react(),
      ...(mode === 'https' ? [mkcert()] : []),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: false,
        manifest: {
          name: 'Телескопная',
          short_name: 'Телескопная',
          description: 'Каталог и лента телескопов',
          lang: 'ru',
          start_url: base,
          scope: base,
          display: 'standalone',
          background_color: '#131415',
          theme_color: '#131415',
          icons: [
            { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,png,svg,ttf,mp4}'],
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          navigateFallbackDenylist: [/^\/api(?:\/|$)/, /^\/s3(?:\/|$)/],
        },
        devOptions: { enabled: mode === 'https' },
      }),
    ],
    server: {
      host: '127.0.0.1',
      port: 3000,
      strictPort: true,
      proxy: {
        '/api': {
          target: env.VITE_API_TARGET || 'http://localhost:8000',
          changeOrigin: true,
        },
        '/s3': {
          target: env.VITE_S3_TARGET || 'http://localhost:9000',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/s3/, ''),
        },
      },
    },
  }
})

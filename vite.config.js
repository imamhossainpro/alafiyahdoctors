import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.png', 'apple-touch-icon.png', 'logo.png'],
      manifest: {
        name: 'আল-আফিয়াহ হসপিটাল এন্ড ডায়াগনস্টিক সেন্টার',
        short_name: 'আল-আফিয়াহ',
        description: 'আল-আফিয়াহ হসপিটাল - ডাক্তার তালিকা, অনলাইন সিরিয়াল বুকিং ও লাইভ কিউ',
        lang: 'bn',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#1c5fa8',
        background_color: '#ffffff',
        categories: ['medical', 'health'],
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        shortcuts: [
          {
            name: 'অনলাইন সিরিয়াল বুকিং',
            short_name: 'বুকিং',
            url: '/booking',
            icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
          },
          {
            name: 'সকল ডাক্তার',
            short_name: 'ডাক্তার',
            url: '/all-doctors',
            icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
          },
          {
            name: 'আমার বুকিংসমূহ',
            short_name: 'আমার বুকিং',
            url: '/my-bookings',
            icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
          },
        ],
      },
      workbox: {
        importScripts: ['/sw-push.js'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/__\//, /^\/llms\.txt$/, /^\/robots\.txt$/, /^\/sitemap\.xml$/],
        // ✅ শুধু হালকা App Shell প্রি-ক্যাশ (মোবাইলে 2.6MB ডাউনলোড বন্ধ → <100KB!)
        globPatterns: ['index.html', 'manifest.webmanifest', 'assets/index-*.css', 'pwa-192x192.png'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.alafiyahhospital\.com\/.*/i,
            handler: 'NetworkOnly',
          },
          {
            urlPattern: /^\/api\/.*/i,
            handler: 'NetworkOnly',
          },
          {
            // ✅ JS/CSS চাঙ্কগুলো ব্যবহারের সময় অন-ডিমান্ড ক্যাশ হবে (২য় বার ইনস্ট্যান্ট লোড)
            urlPattern: ({ request, sameOrigin }) =>
              sameOrigin && (request.destination === 'script' || request.destination === 'style'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'app-static-assets',
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-fonts-stylesheets',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
          {
            urlPattern: /^https:\/\/.*\.(?:blob\.vercel-storage\.com|firebasestorage\.googleapis\.com)\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'hospital-images',
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
        ],
      },
    }),
  ],
  build: {
    chunkSizeWarningLimit: 1000,
    target: 'es2020',
    sourcemap: false,
    cssCodeSplit: true,
  },
});

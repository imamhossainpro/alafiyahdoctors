import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.png', 'apple-touch-icon.png', 'logo.png', 'pregnancy-care-logo.svg', 'pregnancy-care-logo.png'],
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
          {
            name: 'আল-আফিয়াহ প্রেগন্যান্সি কেয়ার',
            short_name: 'প্রেগন্যান্সি কেয়ার',
            url: '/pregnancy-care',
            icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
          },
        ],
      },
      workbox: {
        importScripts: ['/sw-push.js'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        // ✅ HTML কখনো stale precache হবে না — নতুন Vercel deploy-এ 404 JS hash সমস্যা চিরতরে বন্ধ!
        navigateFallback: null,
        globPatterns: ['manifest.webmanifest', 'pwa-192x192.png', 'pregnancy-care-logo.svg', 'pregnancy-care-logo.png'],
        runtimeCaching: [
          {
            // ✅ পেজ নেভিগেশন সবসময় NetworkFirst (অনলাইনে লেটেস্ট index.html, অফলাইনে ক্যাশ)
            urlPattern: ({ request, url }) =>
              request.mode === 'navigate' && !url.pathname.startsWith('/api/'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'app-html-pages',
              networkTimeoutSeconds: 4,
              cacheableResponse: { statuses: [200] },
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 7,
              },
            },
          },
          {
            urlPattern: /^https:\/\/api\.alafiyahhospital\.com\/.*/i,
            handler: 'NetworkOnly',
          },
          {
            urlPattern: /^\/api\/.*/i,
            handler: 'NetworkOnly',
          },
          {
            // ✅ JS/CSS চাঙ্কগুলো ব্যবহারের সময় অন-ডিমান্ড ক্যাশ হবে (২য় বার ইনস্ট্যান্ট লোড ও অফলাইন সাপোর্ট)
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
            // ✅ একই ডোমেইনের আইকন ও ছবিগুলো অফলাইনেও লোড হবে
            urlPattern: ({ request, sameOrigin }) =>
              sameOrigin && request.destination === 'image',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'app-local-images',
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 60,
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
    target: 'es2022',
    sourcemap: false,
    cssCodeSplit: true,
  },
});

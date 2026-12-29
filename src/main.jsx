// src/main.jsx
// ==================================================
// 🚀 Application Entry Point
// ==================================================
// ⚠️ React.StrictMode সরানো হয়েছে duplicate effect এড়াতে
//    (Meta Pixel, GA4 PageView)
// ==================================================
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { HospitalProvider } from './context/HospitalContext';
import { PermissionProvider } from './context/PermissionContext';

// ✅ Auto-recover from stale lazy-loaded JS chunks after a fresh Vercel deployment
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    try {
      const key = 'alafiyah_chunk_reload_ts';
      const last = Number(window.sessionStorage.getItem(key) || 0);
      if (Date.now() - last > 15000) {
        event?.preventDefault?.();
        window.sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
      }
    } catch {
      // Do not swallow the error if reload could not be triggered
    }
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <HospitalProvider>
        <PermissionProvider>
          <App />
        </PermissionProvider>
      </HospitalProvider>
    </AuthProvider>
  </BrowserRouter>
);

// ✅ Register PWA Service Worker in production for offline Pregnancy Care support
if (import.meta.env.PROD && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // ignore SW registration errors in restricted webviews
    });
  });
}
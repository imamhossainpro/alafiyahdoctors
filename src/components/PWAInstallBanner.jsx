// src/components/PWAInstallBanner.jsx
// ==================================================
// 📱 PWA Service Worker Registration + Install Prompt + Offline Banner
// ==================================================
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Download, X, WifiOff, Wifi, Share, BellRing } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { useAuth } from '../context/AuthContext';
import {
  getNotificationPermission,
  isNotificationSupported,
  registerAdminWebPush,
} from '../services/pushNotificationService';

const DISMISS_KEY = 'alafiyah_pwa_install_dismissed_at';
const INSTALLED_KEY = 'alafiyah_pwa_installed';
const PUSH_DISMISS_KEY = 'alafiyah_push_prompt_dismissed_at';
const DISMISS_DAYS = 7;
const STAFF_ROLES = ['admin', 'sub-admin', 'editor', 'moderator', 'super-admin', 'super_admin'];

function isMarkedInstalled() {
  try {
    return localStorage.getItem(INSTALLED_KEY) === '1';
  } catch {
    return false;
  }
}

function markAsInstalled() {
  try {
    localStorage.setItem(INSTALLED_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

function isKeyDismissedRecently(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return false;
    const elapsedMs = Date.now() - Number(raw);
    return elapsedMs < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

function isStandaloneMode() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.matchMedia?.('(display-mode: fullscreen)')?.matches ||
    window.matchMedia?.('(display-mode: minimal-ui)')?.matches ||
    window.matchMedia?.('(display-mode: window-controls-overlay)')?.matches ||
    window.navigator?.standalone === true ||
    document.referrer?.startsWith('android-app://')
  );
}

function isIOSSafari() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|OPiOS|EdgiOS/i.test(ua);
  return isIOS && isSafari;
}

export default function PWAInstallBanner() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIOSHint, setShowIOSHint] = useState(false);
  const [isInstalled, setIsInstalled] = useState(() => isStandaloneMode() || isMarkedInstalled());
  const [dismissed, setDismissed] = useState(() => isKeyDismissedRecently(DISMISS_KEY));
  const [pushDismissed, setPushDismissed] = useState(() => isKeyDismissedRecently(PUSH_DISMISS_KEY));
  const [pushPermission, setPushPermission] = useState(() => getNotificationPermission());
  const [enablingPush, setEnablingPush] = useState(false);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [justReconnected, setJustReconnected] = useState(false);

  const isStaff = Boolean(
    user?.uid && user.approved !== false && STAFF_ROLES.includes(user.role)
  );

  // ✅ ১. Service Worker রেজিস্ট্রেশন ও অটো-আপডেট (নতুন ডিপ্লয় হলে সাথে সাথে আপডেট হবে)
  useEffect(() => {
    let reloading = false;
    const hadController = Boolean(navigator.serviceWorker?.controller);

    const handleControllerChange = () => {
      // প্রথমবার ইনস্টলে রিলোড হবে না; কেবল নতুন আপডেট এলেই একবার রিলোড হবে
      if (!hadController || reloading) return;
      reloading = true;
      window.location.reload();
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);
    }

    let updateInterval = null;
    let initialCheckTimer = null;
    const updateSW = registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        // ✅ পেজ লোড শেষ হওয়ার ৫ সেকেন্ড পর আপডেট চেক (ইনিশিয়াল লোড স্লো হবে না)
        initialCheckTimer = setTimeout(() => {
          registration.update().catch(() => {});
        }, 5000);
        // প্রতি ৩০ মিনিটে ব্যাকগ্রাউন্ডে নতুন আপডেট চেক
        updateInterval = setInterval(() => {
          registration.update().catch(() => {});
        }, 30 * 60 * 1000);
      },
      onRegisterError(error) {
        console.warn('⚠️ PWA Service Worker registration error:', error);
      },
    });

    return () => {
      void updateSW;
      if (initialCheckTimer) clearTimeout(initialCheckTimer);
      if (updateInterval) clearInterval(updateInterval);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
      }
    };
  }, []);

  // ✅ ২. অফলাইন / অনলাইন স্টেটাস ট্র্যাকিং
  useEffect(() => {
    let reconnectTimer = null;

    const handleOffline = () => {
      setIsOffline(true);
      setJustReconnected(false);
    };
    const handleOnline = () => {
      setIsOffline(false);
      setJustReconnected(true);
      reconnectTimer = setTimeout(() => setJustReconnected(false), 3500);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, []);

  // ✅ ৩. Android / Desktop ইনস্টল প্রম্পট ক্যাপচার (একবার ইনস্টল হলে আর কখনো দেখাবে না)
  useEffect(() => {
    if (isStandaloneMode()) {
      markAsInstalled();
      return undefined;
    }
    if (isInstalled || dismissed) return undefined;

    let cancelled = false;

    // Chrome/Android-এ আগে থেকেই PWA ইনস্টল আছে কি না যাচাই
    if (typeof navigator !== 'undefined' && typeof navigator.getInstalledRelatedApps === 'function') {
      navigator
        .getInstalledRelatedApps()
        .then((apps) => {
          if (!cancelled && Array.isArray(apps) && apps.length > 0) {
            markAsInstalled();
            setIsInstalled(true);
            setDeferredPrompt(null);
            setShowIOSHint(false);
          }
        })
        .catch(() => {});
    }

    const handleBeforeInstallPrompt = (e) => {
      if (isMarkedInstalled() || isStandaloneMode()) return;
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      markAsInstalled();
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowIOSHint(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    let iosTimer = null;
    if (isIOSSafari()) {
      iosTimer = setTimeout(() => {
        if (!cancelled && !isMarkedInstalled() && !isStandaloneMode()) {
          setShowIOSHint(true);
        }
      }, 4000);
    }

    return () => {
      cancelled = true;
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (iosTimer) clearTimeout(iosTimer);
    };
  }, [dismissed, isInstalled]);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        markAsInstalled();
        setIsInstalled(true);
        setDeferredPrompt(null);
        setShowIOSHint(false);
      } else {
        handleDismiss();
      }
    } catch {
      handleDismiss();
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    setDeferredPrompt(null);
    setShowIOSHint(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
  };

  const handleDismissPush = () => {
    setPushDismissed(true);
    try {
      localStorage.setItem(PUSH_DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
  };

  const handleEnablePush = async () => {
    if (!user?.uid || enablingPush) return;
    setEnablingPush(true);
    try {
      const res = await registerAdminWebPush(user, { requestPermission: true });
      setPushPermission(getNotificationPermission());
      if (res.status === 'registered' || res.status === 'granted_local_only') {
        setPushDismissed(true);
      }
    } finally {
      setEnablingPush(false);
    }
  };

  // টিভি কিউ ডিসপ্লে পেজে এবং অ্যাপ ইনস্টল করা থাকলে ইনস্টল ব্যানার দেখাবেন না
  const isDisplayRoute = pathname.startsWith('/display');
  const showInstallUI =
    !isDisplayRoute &&
    !isInstalled &&
    !dismissed &&
    !isStandaloneMode() &&
    (Boolean(deferredPrompt) || showIOSHint);
  const showAdminPushPrompt =
    !isDisplayRoute &&
    !showInstallUI &&
    isStaff &&
    !pushDismissed &&
    isNotificationSupported() &&
    pushPermission === 'default';

  return (
    <>
      {/* অফলাইন / রিকানেক্ট নোটিফিকেশন পিল */}
      {(isOffline || justReconnected) && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            top: '12px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 9998,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            borderRadius: '999px',
            background: isOffline ? '#1e293b' : '#15803d',
            color: '#ffffff',
            fontSize: '13px',
            fontWeight: 600,
            fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.2)',
            maxWidth: 'calc(100vw - 24px)',
          }}
        >
          {isOffline ? <WifiOff size={15} /> : <Wifi size={15} />}
          <span>
            {isOffline
              ? 'অফলাইন মোড — সংরক্ষিত তথ্য দেখাচ্ছে'
              : 'ইন্টারনেট সংযোগ ফিরে এসেছে'}
          </span>
        </div>
      )}

      {/* হোমস্ক্রিন অ্যাপ ইনস্টল ব্যানার */}
      {showInstallUI && (
        <div
          role="region"
          aria-label="অ্যাপ ইনস্টল করুন"
          style={{
            position: 'fixed',
            bottom: '16px',
            left: '12px',
            right: '12px',
            margin: '0 auto',
            zIndex: 9990,
            maxWidth: '400px',
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '14px',
            padding: '12px 14px',
            boxShadow: '0 12px 32px rgba(15, 23, 42, 0.16)',
            fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <img
            src="/pwa-192x192.png"
            alt="আল-আফিয়াহ"
            width={40}
            height={40}
            style={{
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              flexShrink: 0,
            }}
          />

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>
              আল-আফিয়াহ অ্যাপ ইনস্টল করুন
            </div>
            {deferredPrompt ? (
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                হোমস্ক্রিনে রাখুন, দ্রুত বুকিং ও অফলাইন সুবিধা
              </div>
            ) : (
              <div
                style={{
                  fontSize: '12px',
                  color: '#475569',
                  marginTop: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  flexWrap: 'wrap',
                }}
              >
                <Share size={12} color="#1c5fa8" />
                <span>Share → Add to Home Screen চাপুন</span>
              </div>
            )}

            {deferredPrompt && (
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={handleInstall}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '6px 12px',
                    background: '#1c5fa8',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <Download size={14} />
                  ইনস্টল করুন
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  style={{
                    padding: '6px 10px',
                    background: '#f1f5f9',
                    color: '#475569',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  পরে
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="বন্ধ করুন"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              padding: '4px',
              alignSelf: 'flex-start',
              lineHeight: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* অ্যাডমিন/স্টাফ লগইন করা থাকলে ১-ট্যাপ মোবাইল সিরিয়াল নোটিফিকেশন প্রম্পট */}
      {showAdminPushPrompt && (
        <div
          role="region"
          aria-label="মোবাইল নোটিফিকেশন চালু করুন"
          style={{
            position: 'fixed',
            bottom: '16px',
            left: '12px',
            right: '12px',
            margin: '0 auto',
            zIndex: 9989,
            maxWidth: '400px',
            background: '#ffffff',
            border: '1px solid #bfdbfe',
            borderRadius: '14px',
            padding: '12px 14px',
            boxShadow: '0 12px 32px rgba(28, 95, 168, 0.16)',
            fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: '10px',
              background: '#eff6ff',
              color: '#1c5fa8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <BellRing size={20} />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>
              মোবাইলে সিরিয়াল নোটিফিকেশন চালু করুন
            </div>
            <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
              নতুন সিরিয়াল এলেই আপনার মোবাইলে তাৎক্ষণিক অ্যালার্ট পাবেন
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <button
                type="button"
                onClick={handleEnablePush}
                disabled={enablingPush}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '6px 12px',
                  background: '#1c5fa8',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: enablingPush ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <BellRing size={14} />
                {enablingPush ? 'চালু হচ্ছে...' : 'চালু করুন'}
              </button>
              <button
                type="button"
                onClick={handleDismissPush}
                style={{
                  padding: '6px 10px',
                  background: '#f1f5f9',
                  color: '#475569',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                পরে
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismissPush}
            aria-label="বন্ধ করুন"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              padding: '4px',
              alignSelf: 'flex-start',
              lineHeight: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}

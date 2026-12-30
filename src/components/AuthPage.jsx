// src/components/AuthPage.jsx
// ==================================================
// 🔐 AuthPage — Google / Email Login
// ==================================================
// ✅ Google Sign-In (popup) — DEFAULT TAB
// ✅ Email/Password Sign-In + Register
// ✅ Bengali error messages
// ✅ GA4 tracking
// ✅ Post-auth: সব user হোম পেজে (/) redirect
// ==================================================
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  Phone,
  KeyRound,
  Lock,
  Clock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  Shield,
  User as UserIcon,
} from 'lucide-react';

import { trackEvent } from '../firebase';
import {
  emailSignIn,
  emailSignUp,
  googleSignIn,
  ensureUserDoc,
  sendMobileOtp,
  verifyMobileOtpAndSignIn,
  mobilePasswordLogin,
  requestEmailPasswordReset,
  syncAccountWithServer,
} from '../services/authService';

const DEFAULT_HOSPITAL_ID = 'alafiyah_main';
const OTP_TIMER_STORAGE_KEY = 'alafiyah_otp_cooldown_until';
const OTP_PENDING_SESSION_KEY = 'alafiyah_pending_otp_session';
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBn = (v) => String(v ?? '').replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

function loadPendingOtpSession() {
  try {
    const raw = sessionStorage.getItem(OTP_PENDING_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.mobile && parsed?.expiresAt > Date.now()) return parsed;
    sessionStorage.removeItem(OTP_PENDING_SESSION_KEY);
    return null;
  } catch {
    return null;
  }
}

function formatTimerMMSS(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${toBn(m)}:${toBn(String(rem).padStart(2, '0'))}`;
}

// ==================================================
// ✅ Main Component
// ==================================================
export default function AuthPage({ onClose, stayOnPage = false, subtitle = '' }) {
  const navigate = useNavigate();

  // ✅ DEFAULT TAB = Mobile OTP (Automas SMS)
  const [tab, setTab] = useState('mobile');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ---------- Mobile Auth state (login | register | forgot) ----------
  const initialPendingOtp = loadPendingOtpSession();
  const [mobileMode, setMobileMode] = useState(
    initialPendingOtp?.purpose === 'password_reset'
      ? 'forgot'
      : initialPendingOtp
      ? 'register'
      : 'login'
  );
  const [mobileInput, setMobileInput] = useState(initialPendingOtp?.mobile || '');
  const [mobilePassword, setMobilePassword] = useState('');
  const [otpName, setOtpName] = useState(initialPendingOtp?.name || '');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otpSent, setOtpSent] = useState(Boolean(initialPendingOtp));
  const [maskedMobile, setMaskedMobile] = useState(initialPendingOtp?.maskedMobile || '');
  const [cooldownSec, setCooldownSec] = useState(() => {
    try {
      const until = Number(localStorage.getItem(OTP_TIMER_STORAGE_KEY) || 0);
      return until > Date.now() ? Math.ceil((until - Date.now()) / 1000) : 0;
    } catch {
      return 0;
    }
  });
  const [isLockedTimer, setIsLockedTimer] = useState(false);

  // ---------- Email state ----------
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [emailForgotMode, setEmailForgotMode] = useState(false);
  const [name, setName] = useState('');

  // Live countdown ticker for OTP cooldown / anti-abuse lockout timer
  useEffect(() => {
    if (cooldownSec <= 0) {
      setIsLockedTimer(false);
      return undefined;
    }
    const id = window.setTimeout(() => {
      setCooldownSec((prev) => {
        if (prev <= 1) {
          try {
            localStorage.removeItem(OTP_TIMER_STORAGE_KEY);
          } catch {
            // ignore
          }
          setIsLockedTimer(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearTimeout(id);
  }, [cooldownSec]);

  const startTimer = (seconds, locked = false) => {
    const sec = Math.max(0, Math.ceil(Number(seconds) || 0));
    if (sec <= 0) return;
    setCooldownSec(sec);
    setIsLockedTimer(locked || sec > 90);
    try {
      localStorage.setItem(OTP_TIMER_STORAGE_KEY, String(Date.now() + sec * 1000));
    } catch {
      // ignore
    }
  };

  // ==================================================
  // ✅ Post-Auth Handler
  // ==================================================
  const handlePostAuth = async (firebaseUser, provider, extraMeta = {}) => {
    try {
      await ensureUserDoc(DEFAULT_HOSPITAL_ID, firebaseUser, {
        authProvider: provider,
        name: extraMeta.name || firebaseUser.displayName || '',
        ...(extraMeta.mobile ? { mobile: extraMeta.mobile } : {}),
      });

      // Automatically sync/restore any matching Mobile OTP <-> Gmail data, bookings, reviews & role permissions
      if (provider === 'google' || provider === 'phone_otp') {
        syncAccountWithServer({
          hospitalId: DEFAULT_HOSPITAL_ID,
          linkedMobile: extraMeta.mobile || '',
          linkedEmail: firebaseUser.email || '',
        }).catch(() => {});
      }

      trackEvent(`login_${provider}`, { method: provider });

      if (typeof onClose === 'function') {
        onClose();
      }

      if (!stayOnPage) {
        setTimeout(() => {
          navigate('/', { replace: true });
        }, 100);
      }
    } catch (err) {
      console.error('Post-auth error:', err);
      setError(
        'লগইন সম্পন্ন হয়েছে কিন্তু ব্যবহারকারীর তথ্য লোড করা যায়নি'
      );
    }
  };

  // ==================================================
  // ✅ Automas SMS OTP — Send & Verify
  // ==================================================
  const savePendingOtpSession = (mob, nm, masked, purpose = 'register') => {
    try {
      sessionStorage.setItem(
        OTP_PENDING_SESSION_KEY,
        JSON.stringify({
          mobile: mob,
          name: nm,
          maskedMobile: masked || mob,
          purpose,
          expiresAt: Date.now() + 5 * 60 * 1000,
        })
      );
    } catch {
      // ignore
    }
  };

  const clearPendingOtpSession = () => {
    try {
      sessionStorage.removeItem(OTP_PENDING_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const handleMobilePasswordLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await mobilePasswordLogin(mobileInput, mobilePassword, DEFAULT_HOSPITAL_ID);
      setSuccess('লগইন সফল হয়েছে!');
      await handlePostAuth(res.user, 'phone_otp', {
        mobile: res.mobile,
        name: res.name,
      });
    } catch (err) {
      if (err.code === 'NO_PASSWORD_SET') {
        setMobileMode('register');
      }
      setError(err.message || 'মোবাইল নম্বর বা পাসওয়ার্ড সঠিক নয়।');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (loading || cooldownSec > 0) return;
    setError('');
    setSuccess('');
    setLoading(true);
    const purpose = mobileMode === 'forgot' ? 'password_reset' : 'register';
    try {
      const res = await sendMobileOtp(mobileInput, DEFAULT_HOSPITAL_ID, purpose);
      const masked = res.maskedMobile || mobileInput;
      setOtpSent(true);
      setMaskedMobile(masked);
      savePendingOtpSession(mobileInput, otpName, masked, purpose);
      setSuccess(res.message || 'আপনার মোবাইলে ৬ ডিজিটের OTP পাঠানো হয়েছে।');
      startTimer(res.cooldownSec || 60, false);
    } catch (err) {
      if (err.retryAfterSec > 0 && err.code !== 'PASSWORD_RESET_7D_LOCK') {
        startTimer(err.retryAfterSec, err.code === 'OTP_LOCKED' || err.code === 'OTP_DAILY_LIMIT');
      }
      if (err.code === 'OTP_COOLDOWN') {
        setOtpSent(true);
        setMaskedMobile(mobileInput);
        savePendingOtpSession(mobileInput, otpName, mobileInput, purpose);
        setSuccess('আপনার মোবাইলে ইতিমধ্যেই OTP পাঠানো হয়েছে — নিচে কোড ও নতুন পাসওয়ার্ড লিখুন।');
        setError('');
      } else {
        setError(err.message || 'OTP পাঠাতে সমস্যা হয়েছে।');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (newPassword.length < 6) {
      setError('অনুগ্রহ করে কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড দিন।');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    const purpose = mobileMode === 'forgot' ? 'password_reset' : 'register';
    try {
      const res = await verifyMobileOtpAndSignIn(
        mobileInput,
        otpCode,
        otpName,
        newPassword,
        purpose,
        DEFAULT_HOSPITAL_ID
      );
      clearPendingOtpSession();
      setSuccess(
        purpose === 'password_reset'
          ? 'নতুন পাসওয়ার্ড সেট হয়েছে! লগইন হচ্ছে...'
          : 'ভেরিফিকেশন ও পাসওয়ার্ড সেট সফল হয়েছে! লগইন হচ্ছে...'
      );
      await handlePostAuth(res.user, 'phone_otp', {
        mobile: res.mobile,
        name: res.name,
      });
    } catch (err) {
      setError(err.message || 'OTP যাচাই ব্যর্থ হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailForgotSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await requestEmailPasswordReset(email, DEFAULT_HOSPITAL_ID);
      setSuccess(res.message);
    } catch (err) {
      setError(err.message || 'ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠানো যায়নি।');
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // ✅ Google Sign-In
  // ==================================================
  const handleGoogleSignIn = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const result = await googleSignIn();
      await handlePostAuth(result.user, 'google');
    } catch (err) {
      console.error('Google sign-in error:', err);

      let msg = 'Google sign-in ব্যর্থ হয়েছে';
      if (err.code === 'auth/popup-closed-by-user') {
        msg = 'Google sign-in বাতিল করা হয়েছে';
      } else if (err.code === 'auth/popup-blocked') {
        msg = 'Popup blocked — অনুগ্রহ করে popup allow করুন';
      } else if (err.code === 'auth/cancelled-popup-request') {
        msg = 'অনুরোধ বাতিল হয়েছে';
      } else if (err.code === 'auth/network-request-failed') {
        msg = 'নেটওয়ার্ক সমস্যা — ইন্টারনেট চেক করুন';
      } else if (err.code === 'auth/operation-not-allowed') {
        msg =
          'Google Sign-In Firebase Console-এ enable করা হয়নি। Firebase Console → Authentication → Sign-in method → Google enable করুন।';
      } else {
        msg = err.message || msg;
      }

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // ✅ Email Sign-In / Sign-Up
  // ==================================================
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      let result;
      if (isRegister) {
        result = await emailSignUp(email.trim(), password, name.trim());
        trackEvent('sign_up', { method: 'email' });
      } else {
        result = await emailSignIn(email.trim(), password);
        trackEvent('login', { method: 'email' });
      }
      await handlePostAuth(result.user, 'email');
    } catch (err) {
      console.error('Email auth error:', err);

      let msg = err.message || 'লগইন ব্যর্থ হয়েছে';

      if (err.code === 'auth/user-not-found') {
        msg =
          '❌ এই ইমেইলে কোনো অ্যাকাউন্ট নেই। নতুন অ্যাকাউন্ট তৈরি করতে "রেজিস্ট্রেশন করুন" ক্লিক করুন, অথবা Google দিয়ে লগইন করুন।';
      } else if (err.code === 'auth/wrong-password') {
        msg = '❌ পাসওয়ার্ড ভুল। আবার চেষ্টা করুন।';
      } else if (err.code === 'auth/invalid-credential') {
        msg =
          '❌ ইমেইল/পাসওয়ার্ড ভুল। আপনি যদি Google দিয়ে অ্যাকাউন্ট খুলে থাকেন, তাহলে উপরের "Google" tab-এ ক্লিক করুন।';
      } else if (err.code === 'auth/email-already-in-use') {
        msg =
          '❌ এই ইমেইল আগে থেকেই ব্যবহৃত। Google দিয়ে লগইন করুন অথবা অন্য ইমেইল দিয়ে রেজিস্ট্রেশন করুন।';
      } else if (err.code === 'auth/weak-password') {
        msg = '❌ পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।';
      } else if (err.code === 'auth/invalid-email') {
        msg = '❌ ইমেইল সঠিক নয়।';
      } else if (err.code === 'auth/too-many-requests') {
        msg = '❌ অনেকবার চেষ্টা করেছেন — কিছুক্ষণ পর আবার চেষ্টা করুন।';
      } else if (err.code === 'auth/network-request-failed') {
        msg = '❌ নেটওয়ার্ক সমস্যা — ইন্টারনেট চেক করুন।';
      } else if (err.code === 'auth/operation-not-allowed') {
        msg =
          '❌ Email/Password Firebase Console-এ enable করা হয়নি।';
      }

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // ✅ Styles
  // ==================================================
  const overlayStyle = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 99999,
    padding: '20px',
    overflowY: 'auto',
  };

  const modalStyle = {
    background: '#fff',
    borderRadius: '20px',
    maxWidth: '440px',
    width: '100%',
    position: 'relative',
    boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
    overflow: 'hidden',
    fontFamily:
      "'Tiro Bangla', 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
    maxHeight: 'calc(100vh - 40px)',
    overflowY: 'auto',
  };

  const tabStyle = (active) => ({
    flex: 1,
    padding: '12px 8px',
    background: active ? '#fff' : 'transparent',
    color: active ? '#1c5fa8' : '#64748b',
    border: 'none',
    borderBottom: active ? '3px solid #1c5fa8' : '3px solid transparent',
    fontSize: '13px',
    fontWeight: active ? '700' : '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontFamily: 'inherit',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
  });

  const inputStyle = {
    width: '100%',
    padding: '12px 14px',
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14.5px',
    fontFamily: 'inherit',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.15s',
    color: '#1e293b',
    background: '#fff',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: '600',
    color: '#475569',
    marginBottom: '6px',
  };

  const btnPrimary = {
    width: '100%',
    padding: '13px',
    background: loading
      ? '#94a3b8'
      : 'linear-gradient(135deg, #1c5fa8, #2b7ec9)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: loading ? 'not-allowed' : 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: 'inherit',
    boxShadow: loading ? 'none' : '0 4px 14px rgba(28,95,168,0.3)',
    transition: 'all 0.2s',
  };

  const googleBtn = {
    width: '100%',
    padding: '13px',
    background: '#fff',
    color: '#1e293b',
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14.5px',
    fontWeight: '700',
    cursor: loading ? 'not-allowed' : 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    fontFamily: 'inherit',
    transition: 'all 0.2s',
    opacity: loading ? 0.6 : 1,
  };

  // ==================================================
  // ✅ RENDER
  // ==================================================
  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        {/* Close button */}
        {onClose && (
          <button
            onClick={onClose}
            aria-label="বন্ধ করুন"
            style={{
              position: 'absolute',
              top: '14px',
              right: '14px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: '#94a3b8',
              zIndex: 2,
              padding: '6px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={22} />
          </button>
        )}

        {/* Header */}
        <div
          style={{
            padding: '28px 24px 20px',
            textAlign: 'center',
            background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
              boxShadow: '0 6px 20px rgba(28,95,168,0.15)',
            }}
          >
            <Shield size={30} color="#1c5fa8" />
          </div>
          <h2
            style={{
              margin: '0 0 6px',
              fontSize: '22px',
              fontWeight: '800',
              color: '#1e293b',
            }}
          >
            স্বাগতম
          </h2>
          <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
            {subtitle || 'মোবাইল OTP বা Gmail দিয়ে নিরাপদে লগইন করুন'}
          </p>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            borderBottom: '1px solid #e2e8f0',
            background: '#f8fafc',
          }}
        >
          <button
            type="button"
            style={tabStyle(tab === 'mobile')}
            onClick={() => {
              setTab('mobile');
              setError('');
              setSuccess('');
            }}
          >
            <Phone size={15} /> মোবাইল OTP
          </button>

          <button
            type="button"
            style={tabStyle(tab === 'google')}
            onClick={() => {
              setTab('google');
              setError('');
              setSuccess('');
            }}
          >
            <svg width="15" height="15" viewBox="0 0 48 48">
              <path
                fill="#FFC107"
                d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"
              />
              <path
                fill="#FF3D00"
                d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
              />
              <path
                fill="#4CAF50"
                d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
              />
              <path
                fill="#1976D2"
                d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.5l6.2 5.2C41 35.1 44 30 44 24c0-1.3-.1-2.3-.4-3.5z"
              />
            </svg>
            Google
          </button>

          <button
            type="button"
            style={tabStyle(tab === 'email')}
            onClick={() => {
              setTab('email');
              setError('');
              setSuccess('');
            }}
          >
            <Mail size={15} /> ইমেইল
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '24px' }}>
          {/* Error */}
          {error && (
            <div
              style={{
                padding: '12px 14px',
                background: '#fee2e2',
                color: '#991b1b',
                borderRadius: '10px',
                marginBottom: '16px',
                fontSize: '13.5px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                lineHeight: 1.5,
              }}
            >
              <AlertCircle
                size={16}
                style={{ flexShrink: 0, marginTop: '2px' }}
              />
              <span>{error}</span>
            </div>
          )}

          {/* Success */}
          {success && (
            <div
              style={{
                padding: '12px 14px',
                background: '#dcfce7',
                color: '#166534',
                borderRadius: '10px',
                marginBottom: '16px',
                fontSize: '13.5px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
              <span>{success}</span>
            </div>
          )}

          {/* MOBILE TAB (Password Login + OTP New Password + 7-Day Forgot Password Reset) */}
          {tab === 'mobile' && (
            <div>
              {/* Mode Switcher: Login vs New Account */}
              {!otpSent && mobileMode !== 'forgot' && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '6px',
                    background: '#f1f5f9',
                    padding: '4px',
                    borderRadius: '11px',
                    marginBottom: '15px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMode('login');
                      setError('');
                      setSuccess('');
                    }}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: 'none',
                      background: mobileMode === 'login' ? '#ffffff' : 'transparent',
                      color: mobileMode === 'login' ? '#0f2942' : '#64748b',
                      fontWeight: '700',
                      fontSize: '13px',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      boxShadow: mobileMode === 'login' ? '0 2px 6px rgba(15,23,42,0.08)' : 'none',
                    }}
                  >
                    পাসওয়ার্ড দিয়ে লগইন
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMode('register');
                      setError('');
                      setSuccess('');
                    }}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: 'none',
                      background: mobileMode === 'register' ? '#ffffff' : 'transparent',
                      color: mobileMode === 'register' ? '#0d7c73' : '#64748b',
                      fontWeight: '700',
                      fontSize: '13px',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      boxShadow: mobileMode === 'register' ? '0 2px 6px rgba(15,23,42,0.08)' : 'none',
                    }}
                  >
                    নতুন অ্যাকাউন্ট (OTP)
                  </button>
                </div>
              )}

              {/* MODE 1: MOBILE + PASSWORD LOGIN */}
              {mobileMode === 'login' && !otpSent && (
                <form onSubmit={handleMobilePasswordLogin}>
                  <div style={{ marginBottom: '13px' }}>
                    <label style={labelStyle}>মোবাইল নম্বর *</label>
                    <div style={{ position: 'relative' }}>
                      <Phone
                        size={16}
                        color="#94a3b8"
                        style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                      />
                      <input
                        type="tel"
                        required
                        value={mobileInput}
                        onChange={(e) => setMobileInput(e.target.value)}
                        placeholder="018XXXXXXXX"
                        style={{ ...inputStyle, paddingLeft: '38px' }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '10px' }}>
                    <label style={labelStyle}>পাসওয়ার্ড *</label>
                    <div style={{ position: 'relative' }}>
                      <Lock
                        size={16}
                        color="#94a3b8"
                        style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={mobilePassword}
                        onChange={(e) => setMobilePassword(e.target.value)}
                        placeholder="আপনার পাসওয়ার্ড লিখুন"
                        style={{ ...inputStyle, paddingLeft: '38px' }}
                      />
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', marginBottom: '14px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMode('forgot');
                        setOtpSent(false);
                        setError('');
                        setSuccess('');
                      }}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: '#1c5fa8',
                        fontSize: '12.5px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        textDecoration: 'underline',
                      }}
                    >
                      পাসওয়ার্ড ভুলে গেছেন? (OTP দিয়ে রিসেট)
                    </button>
                  </div>

                  <button type="submit" disabled={loading} style={btnPrimary}>
                    {loading ? (
                      <>
                        <Loader2 size={17} className="spin" /> লগইন হচ্ছে...
                      </>
                    ) : (
                      <>লগইন করুন</>
                    )}
                  </button>
                </form>
              )}

              {/* MODE 2 & 3: NEW ACCOUNT OR FORGOT PASSWORD (STEP 1: SEND OTP) */}
              {(mobileMode === 'register' || mobileMode === 'forgot') && !otpSent && (
                <form onSubmit={handleSendOtp}>
                  {mobileMode === 'forgot' && (
                    <div
                      style={{
                        marginBottom: '13px',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        background: '#eff6ff',
                        border: '1px solid #bfdbfe',
                        fontSize: '12.5px',
                        color: '#1e3a8a',
                        lineHeight: 1.5,
                      }}
                    >
                      <strong>পাসওয়ার্ড রিসেট (OTP ভেরিফিকেশন):</strong> একবার পাসওয়ার্ড সেট করার পর নিরাপত্তার জন্য ৭ দিন পর পুনরায় রিসেট করা যাবে।
                    </div>
                  )}

                  {mobileMode === 'register' && (
                    <div style={{ marginBottom: '13px' }}>
                      <label style={labelStyle}>আপনার নাম *</label>
                      <div style={{ position: 'relative' }}>
                        <UserIcon
                          size={16}
                          color="#94a3b8"
                          style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                        />
                        <input
                          type="text"
                          required
                          value={otpName}
                          onChange={(e) => setOtpName(e.target.value)}
                          placeholder="যেমন: মোঃ রফিকুল ইসলাম"
                          style={{ ...inputStyle, paddingLeft: '38px' }}
                        />
                      </div>
                    </div>
                  )}

                  <div style={{ marginBottom: '14px' }}>
                    <label style={labelStyle}>মোবাইল নম্বর *</label>
                    <div style={{ position: 'relative' }}>
                      <Phone
                        size={16}
                        color="#94a3b8"
                        style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                      />
                      <input
                        type="tel"
                        required
                        value={mobileInput}
                        onChange={(e) => setMobileInput(e.target.value)}
                        placeholder="018XXXXXXXX"
                        style={{ ...inputStyle, paddingLeft: '38px' }}
                      />
                    </div>
                  </div>

                  {cooldownSec > 0 && (
                    <div
                      style={{
                        marginBottom: '12px',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        background: isLockedTimer ? '#fef2f2' : '#fffbeb',
                        border: `1px solid ${isLockedTimer ? '#fecaca' : '#fde68a'}`,
                        color: isLockedTimer ? '#991b1b' : '#92400e',
                        fontSize: '12.5px',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <Clock size={15} style={{ flexShrink: 0 }} />
                      <span>
                        {isLockedTimer
                          ? `নিরাপত্তা লক চালু আছে — আবার চেষ্টা করুন ${formatTimerMMSS(cooldownSec)} পর`
                          : `নতুন OTP পাঠাতে অপেক্ষা করুন: ${formatTimerMMSS(cooldownSec)}`}
                      </span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || cooldownSec > 0}
                    style={{
                      ...btnPrimary,
                      background:
                        loading || cooldownSec > 0
                          ? '#94a3b8'
                          : 'linear-gradient(135deg, #0d9488, #1c5fa8)',
                      cursor: loading || cooldownSec > 0 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={17} className="spin" /> OTP পাঠানো হচ্ছে...
                      </>
                    ) : cooldownSec > 0 ? (
                      <>অপেক্ষা করুন ({formatTimerMMSS(cooldownSec)})</>
                    ) : (
                      <>SMS-এ OTP কোড পাঠান</>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!mobileInput.trim()) {
                        setError('প্রথমে আপনার ১১ সংখ্যার মোবাইল নম্বরটি লিখুন।');
                        return;
                      }
                      setError('');
                      setOtpSent(true);
                      setMaskedMobile(mobileInput);
                      savePendingOtpSession(
                        mobileInput,
                        otpName,
                        mobileInput,
                        mobileMode === 'forgot' ? 'password_reset' : 'register'
                      );
                    }}
                    style={{
                      marginTop: '10px',
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      color: '#0f766e',
                      fontSize: '13px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    ইতিমধ্যেই OTP পেয়েছেন? কোড ও পাসওয়ার্ড দিন →
                  </button>

                  {mobileMode === 'forgot' && (
                    <div style={{ marginTop: '12px', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMode('login');
                          setError('');
                          setSuccess('');
                        }}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: '#475569',
                          fontSize: '13px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        ← পাসওয়ার্ড লগইনে ফিরে যান
                      </button>
                    </div>
                  )}
                </form>
              )}

              {/* STEP 2: ENTER 6-DIGIT OTP + NEW PASSWORD */}
              {otpSent && (
                <form onSubmit={handleVerifyOtp}>
                  <div
                    style={{
                      marginBottom: '14px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: '#f0fdfa',
                      border: '1px solid #99f6e4',
                      fontSize: '13px',
                      color: '#0f766e',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span>
                      <strong>{maskedMobile || mobileInput}</strong> নম্বরে OTP পাঠানো হয়েছে
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        clearPendingOtpSession();
                        setOtpSent(false);
                        setOtpCode('');
                        setNewPassword('');
                        setError('');
                        setSuccess('');
                      }}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: '#1c5fa8',
                        fontWeight: '700',
                        fontSize: '12px',
                        cursor: 'pointer',
                        textDecoration: 'underline',
                        fontFamily: 'inherit',
                      }}
                    >
                      নম্বর বদলান
                    </button>
                  </div>

                  <div style={{ marginBottom: '13px' }}>
                    <label style={labelStyle}>৬ ডিজিটের OTP কোড লিখুন *</label>
                    <div style={{ position: 'relative' }}>
                      <KeyRound
                        size={16}
                        color="#94a3b8"
                        style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="১২৩৪৫৬"
                        style={{
                          ...inputStyle,
                          paddingLeft: '38px',
                          letterSpacing: '6px',
                          fontWeight: '800',
                          fontSize: '18px',
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <label style={labelStyle}>নতুন পাসওয়ার্ড সেট করুন (কমপক্ষে ৬ অক্ষর) *</label>
                    <div style={{ position: 'relative' }}>
                      <Lock
                        size={16}
                        color="#94a3b8"
                        style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="নতুন পাসওয়ার্ড লিখুন"
                        style={{ ...inputStyle, paddingLeft: '38px' }}
                      />
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '4px' }}>
                      পরবর্তীতে এই পাসওয়ার্ড দিয়েই সরাসরি লগইন করতে পারবেন। (৭ দিন পর পুনরায় রিসেট করা যাবে)
                    </div>
                  </div>

                  <button type="submit" disabled={loading} style={btnPrimary}>
                    {loading ? (
                      <>
                        <Loader2 size={17} className="spin" /> যাচাই হচ্ছে...
                      </>
                    ) : mobileMode === 'forgot' ? (
                      <>নতুন পাসওয়ার্ড সেট করে লগইন করুন</>
                    ) : (
                      <>OTP যাচাই ও পাসওয়ার্ড সেট করুন</>
                    )}
                  </button>

                  <div style={{ marginTop: '14px', textAlign: 'center', fontSize: '13px', color: '#475569' }}>
                    {cooldownSec > 0 ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: '700', color: isLockedTimer ? '#b91c1c' : '#b45309' }}>
                        <Clock size={14} />
                        {isLockedTimer
                          ? `নিরাপত্তা টাইমার: ${formatTimerMMSS(cooldownSec)}`
                          : `পুনরায় OTP পাঠাতে পারবেন: ${formatTimerMMSS(cooldownSec)} পর`}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={loading}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: '#0d9488',
                          fontWeight: '800',
                          fontSize: '13.5px',
                          cursor: 'pointer',
                          textDecoration: 'underline',
                          fontFamily: 'inherit',
                        }}
                      >
                        পুনরায় OTP পাঠান
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}

          {/* GOOGLE TAB */}
          {tab === 'google' && (
            <div>
              <p
                style={{
                  fontSize: '14px',
                  color: '#475569',
                  margin: '0 0 20px',
                  textAlign: 'center',
                  lineHeight: 1.6,
                }}
              >
                Google account দিয়ে দ্রুত ও নিরাপদে লগইন করুন।
              </p>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                style={googleBtn}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.currentTarget.style.borderColor = '#1c5fa8';
                    e.currentTarget.style.background = '#f8fafc';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#e2e8f0';
                  e.currentTarget.style.background = '#fff';
                }}
              >
                {loading ? (
                  <Loader2 size={18} className="spin" />
                ) : (
                  <svg width="18" height="18" viewBox="0 0 48 48">
                    <path
                      fill="#FFC107"
                      d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"
                    />
                    <path
                      fill="#FF3D00"
                      d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
                    />
                    <path
                      fill="#4CAF50"
                      d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
                    />
                    <path
                      fill="#1976D2"
                      d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.5l6.2 5.2C41 35.1 44 30 44 24c0-1.3-.1-2.3-.4-3.5z"
                    />
                  </svg>
                )}
                {loading ? 'অপেক্ষা করুন...' : 'Google দিয়ে চালিয়ে যান'}
              </button>
            </div>
          )}

          {/* EMAIL TAB (Login + Register + 7-Day Email Password Reset) */}
          {tab === 'email' && emailForgotMode && (
            <form onSubmit={handleEmailForgotSubmit}>
              <div
                style={{
                  marginBottom: '14px',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  fontSize: '12.5px',
                  color: '#1e3a8a',
                  lineHeight: 1.5,
                }}
              >
                <strong>ইমেইলে পাসওয়ার্ড রিসেট:</strong> আপনার রেজিস্টার্ড ইমেইলে রিসেট লিংক পাঠানো হবে। (নিরাপত্তার জন্য একবার রিসেট করার ৭ দিন পর পুনরায় রিসেট করা যাবে)
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>আপনার ইমেইল *</label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={16}
                    color="#94a3b8"
                    style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                  />
                  <input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ ...inputStyle, paddingLeft: '40px' }}
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} style={btnPrimary}>
                {loading && <Loader2 size={18} className="spin" />}
                {loading ? 'পাঠানো হচ্ছে...' : 'ইমেইলে রিসেট লিংক পাঠান'}
              </button>

              <div style={{ marginTop: '14px', textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={() => {
                    setEmailForgotMode(false);
                    setError('');
                    setSuccess('');
                  }}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#475569',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  ← ইমেইল লগইনে ফিরে যান
                </button>
              </div>
            </form>
          )}

          {tab === 'email' && !emailForgotMode && (
            <form onSubmit={handleEmailSubmit}>
              {isRegister && (
                <div style={{ marginBottom: '14px' }}>
                  <label style={labelStyle}>আপনার নাম</label>
                  <div style={{ position: 'relative' }}>
                    <UserIcon
                      size={16}
                      color="#94a3b8"
                      style={{
                        position: 'absolute',
                        left: '14px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        pointerEvents: 'none',
                      }}
                    />
                    <input
                      type="text"
                      placeholder="যেমন: আব্দুল্লাহ"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      style={{ ...inputStyle, paddingLeft: '40px' }}
                      onFocus={(e) =>
                        (e.target.style.borderColor = '#1c5fa8')
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor = '#e2e8f0')
                      }
                    />
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>ইমেইল</label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={16}
                    color="#94a3b8"
                    style={{
                      position: 'absolute',
                      left: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ ...inputStyle, paddingLeft: '40px' }}
                    onFocus={(e) =>
                      (e.target.style.borderColor = '#1c5fa8')
                    }
                    onBlur={(e) =>
                      (e.target.style.borderColor = '#e2e8f0')
                    }
                  />
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={labelStyle}>পাসওয়ার্ড</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  style={inputStyle}
                  onFocus={(e) => (e.target.style.borderColor = '#1c5fa8')}
                  onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
                />
                {!isRegister && (
                  <div style={{ textAlign: 'right', marginTop: '7px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setEmailForgotMode(true);
                        setError('');
                        setSuccess('');
                      }}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: '#1c5fa8',
                        fontSize: '12.5px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        textDecoration: 'underline',
                      }}
                    >
                      পাসওয়ার্ড ভুলে গেছেন? (ইমেইলে রিসেট)
                    </button>
                  </div>
                )}
              </div>

              <button type="submit" disabled={loading} style={btnPrimary}>
                {loading && <Loader2 size={18} className="spin" />}
                {loading
                  ? 'অপেক্ষা করুন...'
                  : isRegister
                  ? 'রেজিস্ট্রেশন করুন'
                  : 'লগইন করুন'}
              </button>

              <p
                style={{
                  textAlign: 'center',
                  fontSize: '13.5px',
                  marginTop: '16px',
                  color: '#475569',
                }}
              >
                {isRegister ? 'অ্যাকাউন্ট আছে? ' : 'নতুন ব্যবহারকারী? '}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(!isRegister);
                    setError('');
                    setSuccess('');
                  }}
                  style={{
                    color: '#1c5fa8',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontWeight: '700',
                    padding: 0,
                    fontFamily: 'inherit',
                    fontSize: 'inherit',
                  }}
                >
                  {isRegister ? 'লগইন করুন' : 'রেজিস্ট্রেশন করুন'}
                </button>
              </p>

              <div
                style={{
                  marginTop: '18px',
                  padding: '12px 14px',
                  background: '#eff6ff',
                  borderRadius: '10px',
                  fontSize: '12.5px',
                  color: '#1e40af',
                  lineHeight: 1.6,
                  border: '1px solid #bfdbfe',
                }}
              >
                💡 <strong>টিপস:</strong> আপনি যদি Google দিয়ে অ্যাকাউন্ট
                খুলে থাকেন, তাহলে ইমেইল/পাসওয়ার্ড কাজ করবে না। উপরের{' '}
                <strong>"Google"</strong> tab-এ ক্লিক করে সাইন-ইন করুন।
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 24px',
            borderTop: '1px solid #f1f5f9',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: '11.5px',
              color: '#94a3b8',
              lineHeight: 1.6,
            }}
          >
            লগইন করার মাধ্যমে আপনি আমাদের শর্তাবলি ও গোপনীয়তা নীতি মেনে
            নিচ্ছেন।
          </p>
        </div>
      </div>

      {/* Spin animation */}
      <style>{`
        @keyframes authSpin {
          to { transform: rotate(360deg); }
        }
        .spin { animation: authSpin 1s linear infinite; }
      `}</style>
    </div>
  );
}
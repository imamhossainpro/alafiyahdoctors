// src/components/DoctorDashboard.jsx
// ==================================================
// 🩺 Doctor Dashboard — Main Component
// ==================================================
// ✅ Only accessible for designation: 'Doctor'
// ✅ Real data from Firestore (safe fields only)
// ✅ Responsive: hamburger drawer (mobile) + sticky sidebar (desktop)
// ✅ FIXED: React Error #310 — all hooks before any return
// ✅ NEW: Real-time pending profile request badge
// ✅ NEW: Error boundary
// ✅ NEW: Dynamic hospital branding (name + logo)
// ✅ NEW: Home/Back button to main site
// ==================================================
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  User,
  LogOut,
  Stethoscope,
  ShieldAlert,
  Menu,
  X,
  Home,
} from 'lucide-react';
import { getDoc, doc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useHospital } from '../context/HospitalContext';
import { usePermission } from '../context/PermissionContext';
import { db } from '../firebase';
import AuthPage from './AuthPage';
import NotificationBell from './NotificationBell';

import DoctorSummaryCards from './doctor/DoctorSummaryCards';
import DoctorPatientList from './doctor/DoctorPatientList';
import DoctorDailyReport from './doctor/DoctorDailyReport';
import DoctorProfile from './doctor/DoctorProfile';
import DoctorErrorBoundary from './doctor/DoctorErrorBoundary';

import {
  subscribeToDoctorAppointments,
  computeSummaryCounts,
  getTodayString,
} from '../services/doctorAppointmentService';

import { subscribeToMyRequests } from '../services/doctorProfileRequestService';

// ==================================================
// ✅ Component CSS
// ==================================================
const DASH_CSS = `
  .dd-root {
    display: flex;
    min-height: 100vh;
    background: #eef8f7;
    font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: #06202f;
    overflow-x: hidden;
    box-sizing: border-box;
    font-synthesis: weight style;
  }
  .dd-root * { box-sizing: border-box; }

  /* ---------- Ocean-Depth Sidebar ---------- */
  .dd-sidebar {
    width: 262px;
    background: linear-gradient(180deg, #031526 0%, #052e47 68%, #041d31 100%);
    border-right: 1px solid rgba(142, 218, 232, 0.14);
    display: flex;
    flex-direction: column;
    position: sticky;
    top: 0;
    height: 100vh;
    flex-shrink: 0;
    z-index: 30;
    transition: transform 0.25s ease;
    color: #eef8f7;
  }

  .dd-sidebar-brand {
    padding: 18px 18px 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.10);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .dd-brand-wordmark {
    height: 36px;
    width: auto;
    max-width: 172px;
    object-fit: contain;
    display: block;
  }

  .dd-sidebar-user {
    padding: 14px 18px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.10);
    background: rgba(255, 255, 255, 0.04);
  }
  .dd-user-name {
    font-size: 15.5px;
    font-weight: 700;
    color: #ffffff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-bottom: 2px;
  }
  .dd-user-role {
    font-size: 12.5px;
    color: #8edae8;
    font-weight: 600;
  }
  .dd-admin-tag {
    margin-top: 6px;
    font-size: 10.5px;
    background: rgba(211, 244, 152, 0.18);
    color: #d3f498;
    border: 1px solid rgba(211, 244, 152, 0.42);
    padding: 2px 9px;
    border-radius: 999px;
    display: inline-block;
    font-weight: 700;
  }

  .dd-nav {
    flex: 1;
    padding: 14px 12px;
    overflow-y: auto;
  }
  .dd-nav-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 11px 14px;
    background: transparent;
    color: #cfe6ea;
    border: 1px solid transparent;
    border-radius: 12px;
    cursor: pointer;
    font-size: 14.5px;
    font-weight: 600;
    margin-bottom: 5px;
    text-align: left;
    font-family: inherit;
    transition: all 0.16s ease;
  }
  .dd-nav-item:hover {
    background: rgba(255, 255, 255, 0.10);
    color: #ffffff;
  }
  .dd-nav-item.is-active {
    background: linear-gradient(180deg, #e4fbbd 0%, #d3f498 55%, #c3ea80 100%);
    color: #06202f;
    font-weight: 700;
    box-shadow: 0 6px 18px rgba(195, 234, 128, 0.30);
  }

  .dd-nav-home {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px dashed rgba(255, 255, 255, 0.16);
  }
  .dd-nav-item.dd-home-btn {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.14);
    color: #eef8f7;
    font-weight: 700;
  }
  .dd-nav-item.dd-home-btn:hover {
    background: rgba(255, 255, 255, 0.16);
    border-color: #d3f498;
    color: #d3f498;
  }

  .dd-sidebar-footer {
    padding: 14px;
    border-top: 1px solid rgba(255, 255, 255, 0.10);
  }
  .dd-logout-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 10px;
    background: rgba(239, 68, 68, 0.18);
    color: #fecaca;
    border: 1px solid rgba(248, 113, 113, 0.38);
    border-radius: 11px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 700;
    font-family: inherit;
    transition: all 0.16s ease;
  }
  .dd-logout-btn:hover { background: #dc2626; color: #ffffff; }

  /* ---------- Mobile Ocean-Glass Top Header ---------- */
  .dd-mobile-header {
    display: none;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    background: linear-gradient(135deg, #031526 0%, #052e47 100%);
    border-bottom: 1px solid rgba(142, 218, 232, 0.16);
    position: sticky;
    top: 0;
    z-index: 25;
    color: #ffffff;
  }
  .dd-hamburger {
    width: 38px;
    height: 38px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.10);
    border: 1px solid rgba(255, 255, 255, 0.20);
    border-radius: 10px;
    cursor: pointer;
    color: #eef8f7;
    flex-shrink: 0;
    transition: background 0.15s;
  }
  .dd-hamburger:hover { background: rgba(255, 255, 255, 0.18); }
  .dd-hamburger:focus-visible {
    outline: 2px solid #d3f498;
    outline-offset: 2px;
  }
  .dd-mobile-title {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;
  }

  /* ---------- Mobile Native 4-Tab Bottom Bar ---------- */
  .dd-mobile-bottom-nav {
    display: none;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 35;
    background: rgba(3, 21, 38, 0.94);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border-top: 1px solid rgba(142, 218, 232, 0.18);
    padding: 6px 8px calc(8px + env(safe-area-inset-bottom, 0px));
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 4px;
  }
  .dd-mnav-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    padding: 6px 4px;
    border-radius: 11px;
    border: none;
    background: transparent;
    color: #9ec6d1;
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
  }
  .dd-mnav-btn.is-active {
    background: rgba(211, 244, 152, 0.16);
    color: #d3f498;
  }

  /* ---------- Main ---------- */
  .dd-main {
    flex: 1;
    min-width: 0;
    padding: 26px 28px;
    overflow-x: hidden;
  }

  /* ---------- Overlay ---------- */
  .dd-overlay {
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(3, 21, 38, 0.56);
    backdrop-filter: blur(4px);
    z-index: 40;
    animation: dd-fade-in 0.18s ease;
  }
  @keyframes dd-fade-in { from { opacity: 0 } to { opacity: 1 } }

  /* ---------- Responsive ---------- */
  @media (max-width: 1023px) {
    .dd-sidebar { width: 230px; }
    .dd-main { padding: 20px; }
  }

  @media (max-width: 767px) {
    .dd-root {
      display: block;
      padding-bottom: calc(74px + env(safe-area-inset-bottom, 0px));
    }
    .dd-mobile-header { display: flex; }
    .dd-mobile-bottom-nav { display: grid; }
    .dd-sidebar {
      position: fixed;
      top: 0;
      left: 0;
      height: 100vh;
      width: 270px;
      max-width: 82vw;
      transform: translateX(-100%);
      z-index: 50;
      box-shadow: 0 14px 36px rgba(3, 21, 38, 0.40);
    }
    .dd-sidebar.is-open { transform: translateX(0); }
    .dd-overlay.is-open { display: block; }
    .dd-main {
      padding: 14px;
      width: 100%;
      min-width: 0;
    }
  }

  @media (max-width: 360px) {
    .dd-main { padding: 10px; }
    .dd-sidebar { max-width: 88vw; }
  }

  /* ---------- Loading / Error / Access ---------- */
  .dd-loading-box {
    background: #fff;
    padding: 60px 20px;
    border-radius: 14px;
    border: 1px solid #E2E8F0;
    text-align: center;
    color: #64748B;
  }
  .dd-spinner {
    display: inline-block;
    width: 32px;
    height: 32px;
    border: 3px solid #E2E8F0;
    border-top-color: #1D4ED8;
    border-radius: 50%;
    animation: dd-spin 0.8s linear infinite;
  }
  @keyframes dd-spin { to { transform: rotate(360deg) } }

  .dd-error-box {
    background: #FEE2E2;
    border: 1px solid #FCA5A5;
    padding: 20px 24px;
    border-radius: 12px;
    color: #991B1B;
  }
  .dd-error-box strong { display: block; margin-bottom: 6px; }

  .dd-tab-header h2 {
    margin: 0 0 4px 0;
    font-size: 22px;
    font-weight: 800;
    color: #0F172A;
  }
  .dd-tab-header p {
    margin: 0;
    color: #64748B;
    font-size: 13.5px;
  }

  .dd-centered-wrap {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #F8FAFC;
    padding: 20px;
    font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', -apple-system, sans-serif;
  }
  .dd-access-card {
    background: #fff;
    padding: 40px 32px;
    border-radius: 16px;
    border: 1px solid #E2E8F0;
    text-align: center;
    max-width: 440px;
    box-shadow: 0 20px 60px rgba(0,0,0,0.08);
  }
  .dd-access-card h2 {
    margin: 16px 0 8px;
    color: #0F172A;
    font-size: 20px;
    font-weight: 700;
  }
  .dd-access-card p {
    color: #64748B;
    font-size: 14px;
    line-height: 1.6;
    margin-bottom: 20px;
  }
  .dd-access-btn {
    padding: 10px 24px;
    background: #1D4ED8;
    color: #fff;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    font-size: 14px;
    font-family: inherit;
  }
  .dd-access-btn:hover { background: #1E40AF; }
`;

// ==================================================
// ✅ Default branding (fallback)
// ==================================================
const DEFAULT_BRANDING = {
  name: 'আল-আফিয়াহ হসপিটাল',
  subtitle: 'ডাক্তার পোর্টাল',   
  logo: './assets/logo.png',
};

// ==================================================
// ✅ Component
// ==================================================
export default function DoctorDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading, logout } = useAuth();
  const { currentHospital } = useHospital();
  const { can } = usePermission();

  const [showAuth] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [appointmentsError, setAppointmentsError] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingProfileRequests, setPendingProfileRequests] = useState(0);
  const [branding, setBranding] = useState(DEFAULT_BRANDING);

  const hospitalId = currentHospital?.id || 'alafiyah_main';

  const isDoctor = user?.designation === 'Doctor' && !!user?.doctorId;
  const isAdmin = ['admin', 'sub-admin', 'super-admin', 'super_admin'].includes(user?.role);

  const path = location.pathname;
  const activeTab = path.includes('/doctor/')
    ? path.split('/doctor/')[1]?.split('/')[0] || 'overview'
    : 'overview';

  const todayStr = getTodayString();

  const todayCounts = useMemo(
    () => computeSummaryCounts(appointments, todayStr),
    [appointments, todayStr]
  );

  // ==================================================
  // ✅ Effects
  // ==================================================

  // Auth redirect
  useEffect(() => {
    if (authLoading) return;
    if (!user) return;
    if (isDoctor) return;
    if (isAdmin) {
      navigate('/admin', { replace: true });
      return;
    }
  }, [authLoading, user, isDoctor, isAdmin, navigate]);

  // Subscribe to appointments
  useEffect(() => {
    if (!isDoctor || !user?.doctorId) return;
    setAppointmentsLoading(true);
    const unsub = subscribeToDoctorAppointments(
      hospitalId,
      user.doctorId,
      (data) => {
        setAppointments(data);
        setAppointmentsLoading(false);
      },
      (err) => {
        setAppointmentsError(err.message);
        setAppointmentsLoading(false);
      }
    );
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [hospitalId, user?.doctorId, isDoctor]);

  // Pending profile request count
  useEffect(() => {
    if (!isDoctor || !user?.doctorId) return;
    const unsub = subscribeToMyRequests(
      hospitalId,
      user.doctorId,
      (list) => {
        const pending = (list || []).filter(
          (r) => r.status === 'pending'
        ).length;
        setPendingProfileRequests(pending);
      },
      (err) => console.warn('subscribeToMyRequests error:', err.message)
    );
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [hospitalId, user?.doctorId, isDoctor]);

  // Load hospital branding
  useEffect(() => {
    if (!hospitalId) return;
    let mounted = true;

    (async () => {
      try {
        const ref = doc(db, 'hospitals', hospitalId, 'footer', 'data');
        const snap = await getDoc(ref);
        if (!mounted) return;

        if (snap.exists()) {
          const data = snap.data();
          setBranding({
            name: data.hospitalName || DEFAULT_BRANDING.name,
            subtitle: data.hospitalSubtitle || DEFAULT_BRANDING.subtitle,
            logo: data.logo || DEFAULT_BRANDING.logo,
          });
        }
      } catch (err) {
        console.warn('Hospital branding load failed:', err.message);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [hospitalId]);

  // Close drawer on route change
  useEffect(() => {
    setDrawerOpen(false);
  }, [path]);

  // ESC + body scroll lock
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen]);

  // ==================================================
  // ✅ Derived values
  // ==================================================
  const handleLogout = () => {
    logout();
    setTimeout(() => window.location.reload(), 100);
  };

  const handleNavClick = (itemPath) => {
    navigate(itemPath);
    setDrawerOpen(false);
  };

  // ✅ NEW — Back to home handler
  const handleGoHome = () => {
    setDrawerOpen(false);
    navigate('/');
  };

  const sidebarItems = [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      path: '/doctor',
      perm: 'doctor_dashboard.view',
    },
    {
      id: 'patients',
      label: 'My Patients',
      icon: Users,
      path: '/doctor/patients',
      perm: 'doctor_dashboard.patients.view',
    },
    {
      id: 'reports',
      label: 'Daily Reports',
      icon: FileText,
      path: '/doctor/reports',
      perm: 'doctor_dashboard.reports.view',
    },
    {
      id: 'profile',
      label: 'My Profile',
      icon: User,
      path: '/doctor/profile',
      perm: 'doctor_dashboard.profile.view',
    },
  ];

  const renderTabContent = () => {
    if (appointmentsLoading && activeTab === 'overview') {
      return (
        <div className="dd-loading-box">
          <div className="dd-spinner" />
          <p style={{ marginTop: 12, fontSize: 14 }}>লোড হচ্ছে...</p>
        </div>
      );
    }

    if (appointmentsError) {
      return (
        <div className="dd-error-box">
          <strong>⚠️ ডেটা লোড করতে সমস্যা:</strong>
          <div style={{ fontSize: 13 }}>{appointmentsError}</div>
        </div>
      );
    }

    switch (activeTab) {
      case 'overview':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="dd-tab-header">
              <h2>Overview</h2>
              <p>আজকের ({todayStr}) সিরিয়াল এবং রোগীর পরিসংখ্যান</p>
            </div>

            <DoctorSummaryCards
            counts={todayCounts}
            onCardClick={(status) => {
                // ✅ Card click → patients list with status + today filter
                navigate(`/doctor/patients?status=${status}&date=today`);
            }}
            />

            <DoctorPatientList
            appointments={appointments}
            initialDate={todayStr}
            showDateFilter={true}
            title="Today's Patients"
            />
          </div>
        );

      case 'patients':
        return (
            <DoctorPatientList
            appointments={appointments}
            showDateFilter={true}
            title="My Patients"
            />
        );

      case 'reports':
        return <DoctorDailyReport appointments={appointments} />;

      case 'profile':
        return <DoctorProfile user={user} />;

      default:
        return <div className="dd-loading-box">Page not found</div>;
    }
  };

  // ==================================================
  // ✅ CONDITIONAL RETURNS — only after ALL hooks
  // ==================================================

  if (authLoading) {
    return (
      <>
        <style>{DASH_CSS}</style>
        <div className="dd-centered-wrap">
          <div style={{ color: '#64748B', fontSize: 16 }}>লোড হচ্ছে...</div>
        </div>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <style>{DASH_CSS}</style>
        <div style={{ minHeight: '100vh', background: '#F8FAFC' }}>
          <AuthPage onClose={() => {}} />
        </div>
      </>
    );
  }

  if (!isDoctor && !isAdmin) {
    return (
      <>
        <style>{DASH_CSS}</style>
        <div className="dd-centered-wrap">
          <div className="dd-access-card">
            <ShieldAlert size={56} color="#DC2626" />
            <h2>Access Denied</h2>
            <p>আপনি Doctor designation-এ নেই।</p>
            <button
              className="dd-access-btn"
              onClick={() => navigate('/')}
              type="button"
            >
              হোমপেজে ফিরে যান
            </button>
          </div>
        </div>
      </>
    );
  }

  // ==================================================
  // ✅ MAIN RENDER
  // ==================================================
  return (
    <>
      <style>{DASH_CSS}</style>
      <div className="dd-root">

        {/* Mobile top header */}
        <header className="dd-mobile-header">
          <button
            type="button"
            className="dd-hamburger"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={20} />
          </button>

          <div className="dd-mobile-title">
            <img
              src="/logo-horizontal-light.webp"
              alt="আল-আফিয়াহ হসপিটাল"
              className="dd-brand-wordmark"
              style={{ height: 30 }}
            />
          </div>

          <div style={{ marginLeft: 'auto' }}>
            <NotificationBell user={user} />
          </div>
        </header>

        {/* Overlay */}
        <div
          className={`dd-overlay ${drawerOpen ? 'is-open' : ''}`}
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />

        {/* Sidebar */}
        <aside className={`dd-sidebar ${drawerOpen ? 'is-open' : ''}`}>
          <div className="dd-sidebar-brand">
            <img
              src="/logo-horizontal-light.webp"
              alt="আল-আফিয়াহ হসপিটাল"
              className="dd-brand-wordmark"
            />

            <button
              type="button"
              className="dd-hamburger"
              aria-label="Close navigation menu"
              onClick={() => setDrawerOpen(false)}
              style={{
                marginLeft: 'auto',
                background: 'transparent',
                border: 'none',
              }}
            >
              <X size={18} />
            </button>
          </div>

          <div className="dd-sidebar-user">
            <div className="dd-user-name">{user?.name || 'Doctor'}</div>
            <div className="dd-user-role">
              {user?.designation || 'Doctor'}
            </div>
            {isAdmin && <span className="dd-admin-tag">ADMIN</span>}
          </div>

          <nav className="dd-nav" role="navigation">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const hasPerm = item.perm ? can(item.perm) : true;
              if (!hasPerm) return null;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.path)}
                  className={`dd-nav-item ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={18} />
                  {item.label}
                  {item.id === 'profile' && pendingProfileRequests > 0 && (
                    <span
                      style={{
                        marginLeft: 'auto',
                        background: '#DC2626',
                        color: '#fff',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        borderRadius: '10px',
                        padding: '2px 7px',
                        minWidth: '18px',
                        textAlign: 'center',
                      }}
                    >
                      {pendingProfileRequests}
                    </span>
                  )}
                </button>
              );
            })}

            {/* ============================================
                ✅ NEW — Back to Home button
                ============================================ */}
            <div className="dd-nav-home">
              <button
                type="button"
                onClick={handleGoHome}
                className="dd-nav-item dd-home-btn"
                aria-label="Back to Home"
              >
                <Home size={18} />
                হোমপেজে ফিরে যান
              </button>
            </div>
          </nav>

          <div className="dd-sidebar-footer">
            <button
              type="button"
              className="dd-logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={16} /> লগআউট
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="dd-main">
          <DoctorErrorBoundary>
            {renderTabContent()}
          </DoctorErrorBoundary>
        </main>

        {/* Native Mobile 4-Tab Bottom App Bar (1-Handed Doctor Navigation) */}
        <nav className="dd-mobile-bottom-nav" aria-label="ডাক্তার মোবাইল নেভিগেশন">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const shortLabel =
              item.id === 'overview'
                ? 'আজকের'
                : item.id === 'patients'
                  ? 'রোগী'
                  : item.id === 'reports'
                    ? 'রিপোর্ট'
                    : 'কার্ড ও প্রোফাইল';
            return (
              <button
                key={item.id}
                type="button"
                className={`dd-mnav-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => handleNavClick(item.path)}
              >
                <Icon size={19} />
                <span>{shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
}
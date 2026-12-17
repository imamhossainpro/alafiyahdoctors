// src/dpb/Header.jsx
// ==================================================
// 🏥 Doctor Panel Builder — Header Component
// ==================================================
// ✅ Hospital logo + name (Firestore থেকে load)
// ✅ Desktop: All buttons visible
// ✅ Mobile: Logo + hamburger + 4-button grid
// ✅ Mobile hamburger: extra options drawer
// ✅ NEW: Public "সকল ডাক্তার" link (guests + non-doctor users)
// ✅ NEW: Chamber Override button (Admin/Sub-admin/Editor/Moderator)
// ==================================================
import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CalendarPlus, CalendarCheck, Users, LayoutDashboard, Settings,
  Shield, LogIn, LogOut, Menu, X, Stethoscope, Ticket,
  ClipboardList, ChevronDown, ChevronRight, Ban, FlaskConical, Gift,
} from 'lucide-react';
import NotificationBell from '../components/NotificationBell';
import { DIAGNOSTIC_SERVICES } from '../data/diagnosticsData';

export default function Header({
  branding,
  user,
  isGuest,
  isAdmin,
  isSubAdmin,
  isEditor,
  isModerator,
  isDoctorLoggedIn,
  activeView,
  onSetView,
  onGoLogin,
  onLogout,
  onGoHome,
  onGoDoctorDashboard,
  onGoMyBookings,
  onGoMou,
  mobileMenuOpen,
  setMobileMenuOpen,
  onShowOverrideModal, // ✅ নতুন প্রপ
}) {
  const navigate = useNavigate();
  const [diagMenuOpen, setDiagMenuOpen] = useState(false);
  const diagMenuRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (diagMenuRef.current && !diagMenuRef.current.contains(e.target)) {
        setDiagMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // ✅ "সকল ডাক্তার" only shows for guests and non-doctor users
  const showAllDoctorsLink = isGuest || !isDoctorLoggedIn;

  // ✅ Permission check for Chamber Override
  const canManageChamber = !isGuest && (isAdmin || isSubAdmin || isEditor || isModerator);

  const handleGoAllDoctors = () => {
    navigate('/all-doctors');
    if (setMobileMenuOpen) setMobileMenuOpen(false);
  };

  return (
    <>
      {/* ==================================================
          TOP HEADER
          ================================================== */}
      <header className="topbar no-print">
        {/* Hospital Brand */}
        <div className="hospital-brand">
          <div className="hospital-brand-logo">
            {branding?.logo ? (
              <img
                src={branding.logo === '/logo.png' ? '/logo-88.webp' : branding.logo}
                alt={branding?.name ? `${branding.name} লোগো` : 'আল-আফিয়াহ হসপিটাল লোগো'}
                width="44"
                height="44"
                decoding="async"
              />
            ) : (
              <Stethoscope size={22} color="#1c5fa8" aria-hidden="true" />
            )}
          </div>
          <div className="hospital-brand-name">
            {branding?.name || 'আল আফিয়া হাসপাতাল'}
          </div>
        </div>

        {/* Right Controls: Desktop Actions + Notification Bell + Mobile Menu */}
        <div className="topbar-right">
        {/* Desktop Actions */}
        <nav className="topbar-actions" aria-label="প্রধান নেভিগেশন">
          {/* Primary: Booking */}
          <button
            className="header-btn btn-teal"
            onClick={() => onSetView('booking')}
            title="সিরিয়াল নিশ্চিত করুন"
            type="button"
          >
            <CalendarPlus size={16} />
            সিরিয়াল নিশ্চিত করুন
          </button>

          {/* Primary: Preview */}
          <button
            className="header-btn btn-blue-outline"
            onClick={() => onSetView('preview')}
            title="আজকের ডাক্তার সময়সূচি"
            type="button"
          >
            <CalendarCheck size={16} />
            আজকের ডাক্তার সময়সূচি
          </button>

          {/* ✅ NEW: Public All Doctors */}
          {showAllDoctorsLink && (
            <button
              className="header-btn btn-all-doctors"
              onClick={handleGoAllDoctors}
              title="সকল ডাক্তার"
              type="button"
            >
              <Users size={16} />
              সকল ডাক্তার
            </button>
          )}

          {/* ✅ NEW: Diagnostic Services Mega-Menu (Desktop) */}
          <div ref={diagMenuRef} style={{ position: 'relative' }}>
            <button
              className="header-btn btn-blue-outline"
              onClick={() => setDiagMenuOpen((o) => !o)}
              title="ডায়াগনস্টিক সেবা ও পরীক্ষার তালিকা"
              type="button"
              aria-expanded={diagMenuOpen}
            >
              <FlaskConical size={16} />
              ডায়াগনস্টিক সেবা
              <ChevronDown size={14} />
            </button>

            {diagMenuOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: 0,
                  width: 'min(700px, calc(100vw - 32px))',
                  background: '#ffffff',
                  border: '1px solid #dbe7f3',
                  borderRadius: 18,
                  boxShadow: '0 20px 50px rgba(9, 38, 74, 0.18)',
                  padding: 18,
                  zIndex: 999,
                  textAlign: 'left',
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                    gap: 6,
                  }}
                >
                  {DIAGNOSTIC_SERVICES.map((svc) => (
                    <Link
                      key={svc.slug}
                      to={`/diagnostics/${svc.slug}`}
                      onClick={() => setDiagMenuOpen(false)}
                      style={{
                        display: 'block',
                        padding: '8px 10px',
                        borderRadius: 10,
                        textDecoration: 'none',
                        color: '#0f172a',
                        background: '#f8fafc',
                      }}
                    >
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#0b2e59', lineHeight: 1.2 }}>
                        {svc.nameEn}
                      </div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                        {svc.nameBn}
                      </div>
                    </Link>
                  ))}
                </div>

                <div
                  style={{
                    marginTop: 12,
                    paddingTop: 10,
                    borderTop: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <Link
                      to="/diagnostics"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 13.5, fontWeight: 800, color: '#0f766e', textDecoration: 'none' }}
                    >
                      সকল সেবা →
                    </Link>
                    <Link
                      to="/tests"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 13.5, fontWeight: 800, color: '#1c5fa8', textDecoration: 'none' }}
                    >
                      পরীক্ষার তালিকা →
                    </Link>
                  </div>
                  <Link
                    to="/packages"
                    onClick={() => setDiagMenuOpen(false)}
                    style={{ fontSize: 13, fontWeight: 800, color: '#b45309', textDecoration: 'none' }}
                  >
                    🎁 হেলথ চেকআপ প্যাকেজ →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* ✅ NEW: Diagnostics & Health Packages (Mobile Drawer) */}
          <button
            className="mobile-nav-item"
            onClick={() => {
              navigate('/diagnostics');
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <FlaskConical size={18} />
            ডায়াগনস্টিক সেবা
          </button>

          <button
            className="mobile-nav-item"
            onClick={() => {
              navigate('/tests');
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <ClipboardList size={18} />
            সকল পরীক্ষার তালিকা
          </button>

          <button
            className="mobile-nav-item"
            onClick={() => {
              navigate('/packages');
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <Gift size={18} />
            হেলথ চেকআপ প্যাকেজ
          </button>

          {/* Panel Builder */}
          {!isGuest && (isEditor || isModerator || isSubAdmin || isAdmin) && (
            <button
              className="header-btn btn-gray-outline"
              onClick={() => onSetView('edit')}
              title="প্যানেল বিল্ডার"
              type="button"
            >
              <Settings size={16} />
              প্যানেল বিল্ডার
            </button>
          )}

          {/* ✅ NEW: Chamber Override (Desktop) */}
          {canManageChamber && onShowOverrideModal && (
            <button
              className="header-btn"
              onClick={onShowOverrideModal}
              title="চেম্বার ওভাররাইড"
              type="button"
              style={{ background: 'linear-gradient(45deg, #dc2626, #f87171)', color: '#fff', border: 'none', fontWeight: 700 }}
            >
              <Ban size={16} />
              চেম্বার ওভাররাইড
            </button>
          )}

          {/* Doctors List */}
          {!isGuest && (isSubAdmin || isAdmin) && (
            <button
              className="header-btn btn-gray-outline"
              onClick={() => onSetView('doctors')}
              title="ডাক্তার লিস্ট"
              type="button"
            >
              <Users size={16} />
              ডাক্তার লিস্ট
            </button>
          )}

          {/* Dashboard */}
          {!isGuest && (isEditor || isModerator || isSubAdmin || isAdmin) && (
            <button
              className="header-btn btn-gray-outline"
              onClick={() => onSetView('dashboard')}
              title="ড্যাশবোর্ড"
              type="button"
            >
              <LayoutDashboard size={16} />
              ড্যাশবোর্ড
            </button>
          )}

          {/* Admin Panel */}
          {isAdmin && (
            <button
              className="header-btn btn-gray-outline"
              onClick={() => onSetView('admin')}
              title="অ্যাডমিন প্যানেল"
              type="button"
            >
              <Shield size={16} />
              অ্যাডমিন প্যানেল
            </button>
          )}

          {/* MOU */}
          {isAdmin && (
            <button
              className="header-btn btn-gray-outline"
              onClick={onGoMou}
              title="MOU"
              type="button"
            >
              <ClipboardList size={16} />
              MOU
            </button>
          )}

          {/* Doctor Dashboard (for doctors) */}
          {!isGuest && isDoctorLoggedIn && (
            <button
              className="header-btn btn-gray-outline"
              onClick={onGoDoctorDashboard}
              title="ডাক্তার ড্যাশবোর্ড"
              type="button"
            >
              <Stethoscope size={14} />
              ড্যাশবোর্ড
            </button>
          )}

          {/* My Bookings (for non-doctor users) */}
          {!isGuest && !isDoctorLoggedIn && (
            <button
              className="header-btn btn-gray-outline"
              onClick={onGoMyBookings}
              title="আমার সিরিয়াল"
              type="button"
            >
              <Ticket size={14} />
              আমার সিরিয়াল
            </button>
          )}

          {/* Login / Logout */}
          {isGuest ? (
            <button
              className="header-btn btn-gray-outline"
              onClick={onGoLogin}
              title="লগইন করুন"
              type="button"
            >
              <LogIn size={14} />
              লগইন
            </button>
          ) : (
            <button
              className="header-btn btn-red"
              onClick={onLogout}
              title="লগআউট"
              type="button"
            >
              <LogOut size={14} />
              লগআউট
            </button>
          )}
        </nav>

        {/* ✅ Notification Bell — visible after login on BOTH Desktop & Mobile (right next to menu button) */}
        {!isGuest && user && (
          <NotificationBell
            user={user}
            onOpenDashboard={() => onSetView('dashboard')}
          />
        )}

        {/* ✅ Mobile hamburger — OUTSIDE .topbar-actions (mobile-only) */}
        <button
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="মেনু খুলুন"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          type="button"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        </div>
      </header>

      {/* ==================================================
          ✅ MOBILE BUTTON BAR (Reference Design)
          Only visible on mobile (< 767px)
          ================================================== */}
      <nav className="mobile-button-bar no-print" aria-label="দ্রুত নেভিগেশন">
        {/* Row 1: Booking + Preview */}
        <div className="mobile-button-row">
          <button
            className="mobile-action-btn btn-teal"
            onClick={() => onSetView('booking')}
            type="button"
          >
            <CalendarPlus size={16} />
            <span>ডাক্তার অ্যাপয়েন্টমেন্ট</span>
            <ChevronRight size={14} />
          </button>

          <button
            className="mobile-action-btn btn-blue-outline"
            onClick={() => onSetView('preview')}
            type="button"
          >
            <Users size={16} />
            <span>ডাক্তার তালিকা</span>
          </button>
        </div>

        {/* Row 2: All Doctors / Override + Report / Login-Logout */}
        <div className="mobile-button-row">
          {showAllDoctorsLink ? (
            <button
              className="mobile-action-btn btn-gray-outline"
              onClick={handleGoAllDoctors}
              type="button"
            >
              <Users size={16} />
              <span>সকল ডাক্তার</span>
              <ChevronRight size={14} />
            </button>
          ) : (
            !isGuest && (isEditor || isModerator || isSubAdmin || isAdmin) && (
              <button
                className="mobile-action-btn btn-gray-outline"
                onClick={() => onSetView('dashboard')}
                type="button"
              >
                <ClipboardList size={16} />
                <span>রিপোর্ট</span>
                <ChevronDown size={14} />
              </button>
            )
          )}

          {/* Row 2.5: Diagnostics & Packages (Mobile Bar) */}
          <div className="mobile-button-row" style={{ marginTop: 0 }}>
            <button
              className="mobile-action-btn btn-blue-outline"
              onClick={() => navigate('/diagnostics')}
              type="button"
            >
              <FlaskConical size={16} />
              <span>ডায়াগনস্টিক সেবা</span>
              <ChevronRight size={14} />
            </button>
            <button
              className="mobile-action-btn btn-gray-outline"
              onClick={() => navigate('/tests')}
              type="button"
            >
              <ClipboardList size={16} />
              <span>পরীক্ষার তালিকা</span>
            </button>
          </div>

          {/* ✅ NEW: Chamber Override (Mobile Bar) */}
          {canManageChamber && onShowOverrideModal && (
            <button
              className="mobile-action-btn"
              onClick={onShowOverrideModal}
              type="button"
              style={{ background: 'linear-gradient(45deg, #dc2626, #f87171)', color: '#fff', border: 'none' }}
            >
              <Ban size={16} />
              <span>চেম্বার ওভাররাইড</span>
            </button>
          )}

          {isGuest && (
            <button
              className="mobile-action-btn btn-gray-outline"
              onClick={onGoLogin}
              type="button"
            >
              <LogIn size={16} />
              <span>লগইন</span>
            </button>
          )}

          {!isGuest && (
            <button
              className="mobile-action-btn btn-gray-outline"
              onClick={onLogout}
              type="button"
            >
              <LogOut size={16} />
              <span>লগআউট</span>
            </button>
          )}
        </div>
      </nav>

      {/* ==================================================
          MOBILE NAVIGATION MENU (Hamburger Drawer)
          ================================================== */}
      <div
        className={`mobile-nav-overlay ${mobileMenuOpen ? 'is-open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />
      <div
        id="mobile-nav-drawer"
        className={`mobile-nav-panel ${mobileMenuOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="মোবাইল নেভিগেশন মেনু"
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen}
      >
        <div className="mobile-nav-header">
          <div className="mobile-nav-title">মেনু</div>
          <button
            className="mobile-nav-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="মেনু বন্ধ করুন"
            type="button"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="mobile-nav-items">
          {/* ✅ NEW: All Doctors — Mobile Drawer */}
          {showAllDoctorsLink && (
            <button
              className="mobile-nav-item"
              onClick={handleGoAllDoctors}
              type="button"
            >
              <Users size={18} />
              সকল ডাক্তার
            </button>
          )}

          {/* ✅ NEW: Diagnostics & Health Packages (Mobile Drawer) */}
          <button
            className="mobile-nav-item"
            onClick={() => {
              navigate('/diagnostics');
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <FlaskConical size={18} />
            ডায়াগনস্টিক সেবা
          </button>

          <button
            className="mobile-nav-item"
            onClick={() => {
              navigate('/tests');
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <ClipboardList size={18} />
            সকল পরীক্ষার তালিকা
          </button>

          <button
            className="mobile-nav-item"
            onClick={() => {
              navigate('/packages');
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <Gift size={18} />
            হেলথ চেকআপ প্যাকেজ
          </button>

          {/* Panel Builder */}
          {!isGuest && (isEditor || isModerator || isSubAdmin || isAdmin) && (
            <button
              className={`mobile-nav-item ${
                activeView === 'edit' ? 'is-active' : ''
              }`}
              onClick={() => {
                onSetView('edit');
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <Settings size={18} />
              প্যানেল বিল্ডার
            </button>
          )}

          {/* ✅ NEW: Chamber Override (Mobile Drawer) */}
          {canManageChamber && onShowOverrideModal && (
            <button
              className="mobile-nav-item"
              onClick={() => {
                onShowOverrideModal();
                setMobileMenuOpen(false);
              }}
              type="button"
              style={{ color: '#dc2626' }}
            >
              <Ban size={18} />
              চেম্বার ওভাররাইড
            </button>
          )}

          {/* Doctors List */}
          {!isGuest && (isSubAdmin || isAdmin) && (
            <button
              className={`mobile-nav-item ${
                activeView === 'doctors' ? 'is-active' : ''
              }`}
              onClick={() => {
                onSetView('doctors');
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <Users size={18} />
              ডাক্তার লিস্ট
            </button>
          )}

          {/* Dashboard */}
          {!isGuest && (isEditor || isModerator || isSubAdmin || isAdmin) && (
            <button
              className={`mobile-nav-item ${
                activeView === 'dashboard' ? 'is-active' : ''
              }`}
              onClick={() => {
                onSetView('dashboard');
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <LayoutDashboard size={18} />
              ড্যাশবোর্ড
            </button>
          )}

          {/* Admin Panel */}
          {isAdmin && (
            <button
              className={`mobile-nav-item ${
                activeView === 'admin' ? 'is-active' : ''
              }`}
              onClick={() => {
                onSetView('admin');
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <Shield size={18} />
              অ্যাডমিন প্যানেল
            </button>
          )}

          {/* MOU */}
          {isAdmin && (
            <button
              className={`mobile-nav-item ${
                activeView === 'mou' ? 'is-active' : ''
              }`}
              onClick={() => {
                onGoMou();
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <ClipboardList size={18} />
              MOU
            </button>
          )}

          {/* Doctor Dashboard */}
          {!isGuest && isDoctorLoggedIn && (
            <button
              className="mobile-nav-item"
              onClick={() => {
                onGoDoctorDashboard();
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <Stethoscope size={18} />
              ডাক্তার ড্যাশবোর্ড
            </button>
          )}

          {/* My Bookings */}
          {!isGuest && !isDoctorLoggedIn && (
            <button
              className="mobile-nav-item"
              onClick={() => {
                onGoMyBookings();
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <Ticket size={18} />
              আমার সিরিয়াল
            </button>
          )}

          {/* Home */}
          <button
            className="mobile-nav-item"
            onClick={() => {
              onGoHome();
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <Stethoscope size={18} />
            হোমপেজ
          </button>

          {/* Login / Logout */}
          {isGuest ? (
            <button
              className="mobile-nav-item"
              onClick={() => {
                onGoLogin();
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <LogIn size={18} />
              লগইন
            </button>
          ) : (
            <button
              className="mobile-nav-item"
              onClick={() => {
                onLogout();
                setMobileMenuOpen(false);
              }}
              type="button"
              style={{ color: '#dc2626' }}
            >
              <LogOut size={18} />
              লগআউট
            </button>
          )}
        </div>
      </div>
    </>
  );
}
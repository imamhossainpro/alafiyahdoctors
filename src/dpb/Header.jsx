// src/dpb/Header.jsx
// ==================================================
// 🏥 Doctor Panel Builder — 3-Zone Balanced Pill Header
// ==================================================
// ✅ Desktop: 3 balanced zones (Left Brand · Center Soft Pill Nav · Right CTA + Sleek Staff Chip + Bell)
// ✅ Mobile: Compact 1-Line Scrollable Quick-Chip Bar + Grouped Hamburger Drawer
// ✅ All existing features & roles 100% preserved
// ==================================================
import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CalendarPlus, CalendarCheck, Users, LayoutDashboard, Settings,
  Shield, LogIn, LogOut, Menu, X, Stethoscope, Ticket,
  ClipboardList, ChevronDown, Ban, FlaskConical, Gift,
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
  onShowOverrideModal,
}) {
  const navigate = useNavigate();
  const [diagMenuOpen, setDiagMenuOpen] = useState(false);
  const [manageMenuOpen, setManageMenuOpen] = useState(false);
  const diagMenuRef = useRef(null);
  const manageMenuRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (diagMenuRef.current && !diagMenuRef.current.contains(e.target)) {
        setDiagMenuOpen(false);
      }
      if (manageMenuRef.current && !manageMenuRef.current.contains(e.target)) {
        setManageMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const showAllDoctorsLink = isGuest || !isDoctorLoggedIn;
  const isStaff = !isGuest && (isAdmin || isSubAdmin || isEditor || isModerator);
  const canManageChamber = isStaff;

  const handleGoAllDoctors = () => {
    navigate('/all-doctors');
    if (setMobileMenuOpen) setMobileMenuOpen(false);
  };

  const closeAllDropdowns = () => {
    setDiagMenuOpen(false);
    setManageMenuOpen(false);
  };

  return (
    <>
      {/* ==================================================
          3-ZONE BALANCED TOP HEADER
          ================================================== */}
      <header className="topbar no-print">
        {/* Zone 1 (Left): Hospital Brand */}
        <button
          type="button"
          className="hospital-brand"
          onClick={() => {
            closeAllDropdowns();
            onGoHome();
          }}
          title="হোমপেজে যান"
        >
          <div className="hospital-brand-logo">
            {branding?.logo ? (
              <img
                src={branding.logo === '/logo.png' ? '/logo-88.webp' : branding.logo}
                alt={branding?.name ? `${branding.name} লোগো` : 'আল-আফিয়াহ হসপিটাল লোগো'}
                width="40"
                height="40"
                decoding="async"
              />
            ) : (
              <Stethoscope size={22} color="#1c5fa8" aria-hidden="true" />
            )}
          </div>
          <div className="hospital-brand-text">
            <div className="hospital-brand-name">
              {branding?.name || 'আল-আফিয়াহ হসপিটাল'}
            </div>
            <div className="hospital-brand-sub">বাকলিয়া, চট্টগ্রাম</div>
          </div>
        </button>

        {/* Zone 2 (Center): Soft Pill Navigation Bar */}
        <nav className="topbar-center-pill" aria-label="প্রধান নেভিগেশন">
          <button
            className={`pill-nav-link ${activeView === 'preview' ? 'is-active' : ''}`}
            onClick={() => {
              closeAllDropdowns();
              onSetView('preview');
            }}
            type="button"
          >
            <CalendarCheck size={14} />
            আজকের ডাক্তার
          </button>

          {showAllDoctorsLink && (
            <button
              className="pill-nav-link"
              onClick={() => {
                closeAllDropdowns();
                handleGoAllDoctors();
              }}
              type="button"
            >
              <Users size={14} />
              সকল ডাক্তার
            </button>
          )}

          {/* Diagnostic Mega-Menu */}
          <div ref={diagMenuRef} className="nav-dropdown-wrap">
            <button
              className={`pill-nav-link ${diagMenuOpen ? 'is-active' : ''}`}
              onClick={() => {
                setManageMenuOpen(false);
                setDiagMenuOpen((o) => !o);
              }}
              type="button"
              aria-expanded={diagMenuOpen}
            >
              <FlaskConical size={14} />
              ডায়াগনস্টিক সেবা
              <ChevronDown size={13} />
            </button>

            {diagMenuOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 14px)',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 'min(740px, calc(100vw - 32px))',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 20,
                  boxShadow: '0 24px 56px -16px rgba(15, 23, 42, 0.22)',
                  padding: 20,
                  zIndex: 999,
                  textAlign: 'left',
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                    gap: 8,
                  }}
                >
                  {DIAGNOSTIC_SERVICES.map((svc) => (
                    <Link
                      key={svc.slug}
                      to={`/diagnostics/${svc.slug}`}
                      onClick={() => setDiagMenuOpen(false)}
                      className="nav-dropdown-item"
                      style={{
                        display: 'block',
                        padding: '9px 11px',
                        borderRadius: 11,
                      }}
                    >
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>
                        {svc.nameEn}
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2, fontWeight: 500 }}>
                        {svc.nameBn}
                      </div>
                    </Link>
                  ))}
                </div>

                <div
                  style={{
                    marginTop: 14,
                    paddingTop: 12,
                    borderTop: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 14,
                  }}
                >
                  <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                    <Link
                      to="/diagnostics"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 14, fontWeight: 700, color: '#0d9488', textDecoration: 'none' }}
                    >
                      সকল সেবা →
                    </Link>
                    <Link
                      to="/tests"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 14, fontWeight: 700, color: '#1c5fa8', textDecoration: 'none' }}
                    >
                      পরীক্ষার তালিকা →
                    </Link>
                  </div>
                  <Link
                    to="/packages"
                    onClick={() => setDiagMenuOpen(false)}
                    style={{ fontSize: 13.5, fontWeight: 700, color: '#0f766e', textDecoration: 'none' }}
                  >
                    হেলথ চেকআপ প্যাকেজ →
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            to="/packages"
            className="pill-nav-link"
            onClick={closeAllDropdowns}
          >
            <Gift size={14} />
            প্যাকেজ
          </Link>
        </nav>

        {/* Zone 3 (Right): Single Primary CTA + Sleek Staff Chip + Bell + Mobile Menu */}
        <div className="topbar-right">
          <div className="topbar-actions">
            {/* Primary CTA */}
            <button
              className="header-btn btn-teal"
              onClick={() => {
                closeAllDropdowns();
                onSetView('booking');
              }}
              title="সিরিয়াল নিশ্চিত করুন"
              type="button"
            >
              <CalendarPlus size={15} />
              সিরিয়াল নিন
            </button>

            {/* Role-Based Account / Management Control */}
            {isStaff ? (
              <div ref={manageMenuRef} className="nav-dropdown-wrap">
                <button
                  className={`header-btn btn-manage ${manageMenuOpen ? 'is-open' : ''}`}
                  onClick={() => {
                    setDiagMenuOpen(false);
                    setManageMenuOpen((o) => !o);
                  }}
                  type="button"
                  aria-expanded={manageMenuOpen}
                  title="অ্যাডমিন ও স্টাফ ম্যানেজমেন্ট মেনু"
                >
                  <span className="manage-avatar">
                    <Shield size={13} />
                  </span>
                  ম্যানেজমেন্ট
                  <ChevronDown size={14} />
                </button>

                {manageMenuOpen && (
                  <div className="nav-dropdown-panel">
                    <div className="nav-dropdown-label">হসপিটাল ম্যানেজমেন্ট</div>

                    <button
                      className={`nav-dropdown-item ${activeView === 'dashboard' ? 'is-active' : ''}`}
                      onClick={() => {
                        setManageMenuOpen(false);
                        onSetView('dashboard');
                      }}
                      type="button"
                    >
                      <LayoutDashboard size={16} />
                      ড্যাশবোর্ড
                    </button>

                    {isAdmin && (
                      <button
                        className={`nav-dropdown-item ${activeView === 'admin' ? 'is-active' : ''}`}
                        onClick={() => {
                          setManageMenuOpen(false);
                          onSetView('admin');
                        }}
                        type="button"
                      >
                        <Shield size={16} />
                        অ্যাডমিন প্যানেল
                      </button>
                    )}

                    <button
                      className={`nav-dropdown-item ${activeView === 'edit' ? 'is-active' : ''}`}
                      onClick={() => {
                        setManageMenuOpen(false);
                        onSetView('edit');
                      }}
                      type="button"
                    >
                      <Settings size={16} />
                      প্যানেল বিল্ডার
                    </button>

                    {(isSubAdmin || isAdmin) && (
                      <button
                        className={`nav-dropdown-item ${activeView === 'doctors' ? 'is-active' : ''}`}
                        onClick={() => {
                          setManageMenuOpen(false);
                          onSetView('doctors');
                        }}
                        type="button"
                      >
                        <Users size={16} />
                        ডাক্তার লিস্ট
                      </button>
                    )}

                    {canManageChamber && onShowOverrideModal && (
                      <button
                        className="nav-dropdown-item is-danger"
                        onClick={() => {
                          setManageMenuOpen(false);
                          onShowOverrideModal();
                        }}
                        type="button"
                      >
                        <Ban size={16} />
                        চেম্বার ওভাররাইড
                      </button>
                    )}

                    {isAdmin && (
                      <button
                        className="nav-dropdown-item"
                        onClick={() => {
                          setManageMenuOpen(false);
                          onGoMou();
                        }}
                        type="button"
                      >
                        <ClipboardList size={16} />
                        MOU প্যানেল
                      </button>
                    )}

                    <div className="nav-dropdown-divider" />

                    <button
                      className="nav-dropdown-item"
                      onClick={() => {
                        setManageMenuOpen(false);
                        onGoMyBookings();
                      }}
                      type="button"
                    >
                      <Ticket size={16} />
                      আমার সিরিয়াল
                    </button>

                    <button
                      className="nav-dropdown-item is-danger"
                      onClick={() => {
                        setManageMenuOpen(false);
                        onLogout();
                      }}
                      type="button"
                    >
                      <LogOut size={16} />
                      লগআউট
                    </button>
                  </div>
                )}
              </div>
            ) : !isGuest && isDoctorLoggedIn ? (
              <>
                <button
                  className="header-btn btn-blue-outline"
                  onClick={onGoDoctorDashboard}
                  title="ডাক্তার ড্যাশবোর্ড"
                  type="button"
                >
                  <Stethoscope size={15} />
                  ড্যাশবোর্ড
                </button>
                <button
                  className="header-btn btn-red"
                  onClick={onLogout}
                  title="লগআউট"
                  type="button"
                >
                  <LogOut size={14} />
                  লগআউট
                </button>
              </>
            ) : !isGuest ? (
              <>
                <button
                  className="header-btn btn-gray-outline"
                  onClick={onGoMyBookings}
                  title="আমার সিরিয়াল"
                  type="button"
                >
                  <Ticket size={15} />
                  আমার সিরিয়াল
                </button>
                <button
                  className="header-btn btn-red"
                  onClick={onLogout}
                  title="লগআউট"
                  type="button"
                >
                  <LogOut size={14} />
                  লগআউট
                </button>
              </>
            ) : (
              <button
                className="header-btn btn-gray-outline"
                onClick={onGoLogin}
                title="লগইন করুন"
                type="button"
              >
                <LogIn size={15} />
                লগইন
              </button>
            )}
          </div>

          {/* Notification Bell */}
          {!isGuest && user && (
            <NotificationBell
              user={user}
              onOpenDashboard={() => onSetView('dashboard')}
            />
          )}

          {/* Mobile Hamburger Button */}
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
          MOBILE COMPACT 1-LINE SCROLLABLE QUICK-CHIP BAR
          Only visible on mobile (< 920px) — keeps doctor panel front & center
          ================================================== */}
      <nav className="mobile-button-bar no-print" aria-label="দ্রুত নেভিগেশন">
        <button
          className="mobile-chip-btn is-primary"
          onClick={() => onSetView('booking')}
          type="button"
        >
          <CalendarPlus size={14} />
          সিরিয়াল নিন
        </button>

        <button
          className="mobile-chip-btn is-blue"
          onClick={() => navigate('/diagnostics')}
          type="button"
        >
          <FlaskConical size={14} />
          ডায়াগনস্টিক সেবা
        </button>

        {showAllDoctorsLink ? (
          <button
            className="mobile-chip-btn"
            onClick={handleGoAllDoctors}
            type="button"
          >
            <Users size={14} />
            সকল ডাক্তার
          </button>
        ) : (
          <button
            className="mobile-chip-btn"
            onClick={onGoDoctorDashboard}
            type="button"
          >
            <Stethoscope size={14} />
            ডাক্তার ড্যাশবোর্ড
          </button>
        )}

        <button
          className="mobile-chip-btn"
          onClick={() => navigate('/tests')}
          type="button"
        >
          <ClipboardList size={14} />
          পরীক্ষার তালিকা
        </button>

        <button
          className="mobile-chip-btn"
          onClick={() => navigate('/packages')}
          type="button"
        >
          <Gift size={14} />
          হেলথ প্যাকেজ
        </button>

        {isStaff && (
          <button
            className="mobile-chip-btn is-blue"
            onClick={() => onSetView('dashboard')}
            type="button"
          >
            <LayoutDashboard size={14} />
            ড্যাশবোর্ড
          </button>
        )}

        {canManageChamber && onShowOverrideModal && (
          <button
            className="mobile-chip-btn is-danger"
            onClick={onShowOverrideModal}
            type="button"
          >
            <Ban size={14} />
            চেম্বার ওভাররাইড
          </button>
        )}
      </nav>

      {/* ==================================================
          MOBILE NAVIGATION MENU (Grouped Hamburger Drawer)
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
          <div className="mobile-nav-section-label">সেবাসমূহ</div>

          <button
            className="mobile-nav-item"
            onClick={() => {
              onGoHome();
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <Stethoscope size={18} />
            হোমপেজ ও আজকের ডাক্তার
          </button>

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

          {isStaff && (
            <>
              <div className="mobile-nav-section-label">ম্যানেজমেন্ট</div>

              <button
                className={`mobile-nav-item ${activeView === 'dashboard' ? 'is-active' : ''}`}
                onClick={() => {
                  onSetView('dashboard');
                  setMobileMenuOpen(false);
                }}
                type="button"
              >
                <LayoutDashboard size={18} />
                ড্যাশবোর্ড
              </button>

              {isAdmin && (
                <button
                  className={`mobile-nav-item ${activeView === 'admin' ? 'is-active' : ''}`}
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

              <button
                className={`mobile-nav-item ${activeView === 'edit' ? 'is-active' : ''}`}
                onClick={() => {
                  onSetView('edit');
                  setMobileMenuOpen(false);
                }}
                type="button"
              >
                <Settings size={18} />
                প্যানেল বিল্ডার
              </button>

              {(isSubAdmin || isAdmin) && (
                <button
                  className={`mobile-nav-item ${activeView === 'doctors' ? 'is-active' : ''}`}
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

              {isAdmin && (
                <button
                  className={`mobile-nav-item ${activeView === 'mou' ? 'is-active' : ''}`}
                  onClick={() => {
                    onGoMou();
                    setMobileMenuOpen(false);
                  }}
                  type="button"
                >
                  <ClipboardList size={18} />
                  MOU প্যানেল
                </button>
              )}
            </>
          )}

          <div className="mobile-nav-section-label">অ্যাকাউন্ট</div>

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

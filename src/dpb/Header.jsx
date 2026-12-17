// src/dpb/Header.jsx
// ==================================================
// 🏥 Doctor Panel Builder — Clean Modern Header
// ==================================================
// ✅ Single-row clutter-free Desktop Header (5-6 items max)
// ✅ 3-Column Diagnostic Services Mega-Menu
// ✅ Unified "ম্যানেজমেন্ট ▾" dropdown for Staff/Admin tools
// ✅ Clean 2-column Mobile Quick Bar (no nested rows) + Grouped Mobile Drawer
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
          TOP HEADER (Single Clean Row)
          ================================================== */}
      <header className="topbar no-print">
        {/* Hospital Brand (Clickable Home) */}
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
          <div className="hospital-brand-name">
            {branding?.name || 'আল আফিয়া হাসপাতাল'}
          </div>
        </button>

        {/* Right Controls: Clean Desktop Nav + Notification Bell + Mobile Hamburger */}
        <div className="topbar-right">
          <nav className="topbar-actions" aria-label="প্রধান নেভিগেশন">
            {/* 1. Today's Schedule */}
            <button
              className={`header-btn btn-nav-link ${activeView === 'preview' ? 'is-active' : ''}`}
              onClick={() => {
                closeAllDropdowns();
                onSetView('preview');
              }}
              title="আজকের ডাক্তার সময়সূচি"
              type="button"
            >
              <CalendarCheck size={15} />
              আজকের ডাক্তার
            </button>

            {/* 2. All Doctors */}
            {showAllDoctorsLink && (
              <button
                className="header-btn btn-nav-link"
                onClick={() => {
                  closeAllDropdowns();
                  handleGoAllDoctors();
                }}
                title="সকল ডাক্তার"
                type="button"
              >
                <Users size={15} />
                সকল ডাক্তার
              </button>
            )}

            {/* 3. Diagnostic Services Mega-Menu */}
            <div ref={diagMenuRef} className="nav-dropdown-wrap">
              <button
                className={`header-btn btn-nav-link ${diagMenuOpen ? 'is-active' : ''}`}
                onClick={() => {
                  setManageMenuOpen(false);
                  setDiagMenuOpen((o) => !o);
                }}
                title="ডায়াগনস্টিক সেবা, পরীক্ষার তালিকা ও হেলথ প্যাকেজ"
                type="button"
                aria-expanded={diagMenuOpen}
              >
                <FlaskConical size={15} />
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
                    borderRadius: 16,
                    boxShadow: '0 20px 50px rgba(9, 38, 74, 0.18)',
                    padding: 16,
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

            {/* 4. Primary CTA: Book Serial */}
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

            {/* 5. Role-Based Right Action (Staff Unified Dropdown / Doctor / Patient / Guest) */}
            {isStaff ? (
              <div ref={manageMenuRef} className="nav-dropdown-wrap">
                <button
                  className="header-btn btn-manage"
                  onClick={() => {
                    setDiagMenuOpen(false);
                    setManageMenuOpen((o) => !o);
                  }}
                  type="button"
                  aria-expanded={manageMenuOpen}
                  title="অ্যাডমিন ও স্টাফ ম্যানেজমেন্ট মেনু"
                >
                  <Shield size={15} />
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
          </nav>

          {/* Notification Bell (Visible after login on Desktop & Mobile) */}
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
          MOBILE QUICK ACTION BAR (Clean 2-Column Rows)
          Only visible on mobile (< 860px)
          ================================================== */}
      <nav className="mobile-button-bar no-print" aria-label="দ্রুত নেভিগেশন">
        {/* Row 1: Book Appointment + Today's Schedule */}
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
            <CalendarCheck size={16} />
            <span>আজকের ডাক্তার</span>
          </button>
        </div>

        {/* Row 2: Diagnostics + All Doctors (or Doctor Dashboard) */}
        <div className="mobile-button-row">
          <button
            className="mobile-action-btn btn-blue-outline"
            onClick={() => navigate('/diagnostics')}
            type="button"
          >
            <FlaskConical size={16} />
            <span>ডায়াগনস্টিক সেবা</span>
            <ChevronRight size={14} />
          </button>

          {showAllDoctorsLink ? (
            <button
              className="mobile-action-btn btn-gray-outline"
              onClick={handleGoAllDoctors}
              type="button"
            >
              <Users size={16} />
              <span>সকল ডাক্তার</span>
            </button>
          ) : (
            <button
              className="mobile-action-btn btn-gray-outline"
              onClick={onGoDoctorDashboard}
              type="button"
            >
              <Stethoscope size={16} />
              <span>ডাক্তার ড্যাশবোর্ড</span>
            </button>
          )}
        </div>

        {/* Row 3 (Staff Only): Dashboard + Chamber Override */}
        {isStaff && (
          <div className="mobile-button-row">
            <button
              className="mobile-action-btn btn-gray-outline"
              onClick={() => onSetView('dashboard')}
              type="button"
            >
              <LayoutDashboard size={16} />
              <span>ড্যাশবোর্ড</span>
            </button>

            {canManageChamber && onShowOverrideModal ? (
              <button
                className="mobile-action-btn"
                onClick={onShowOverrideModal}
                type="button"
                style={{ background: 'linear-gradient(45deg, #dc2626, #ef4444)', color: '#fff', border: 'none' }}
              >
                <Ban size={16} />
                <span>চেম্বার ওভাররাইড</span>
              </button>
            ) : (
              <button
                className="mobile-action-btn btn-gray-outline"
                onClick={() => onSetView('edit')}
                type="button"
              >
                <Settings size={16} />
                <span>প্যানেল বিল্ডার</span>
              </button>
            )}
          </div>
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
            হোমপেজ ও ডাক্তার তালিকা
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

          {/* Staff Management Section */}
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

          {/* Account Section */}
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

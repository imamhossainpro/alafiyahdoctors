// src/dpb/Header.jsx
// ==================================================
// 🏥 Doctor Panel Builder — 3-Zone Desktop Pill Header + Native Mobile App Bottom Bar
// ==================================================
// ✅ Desktop: 3 balanced zones (Left Brand · Center Soft Pill Nav · Right CTA + Sleek Staff Chip + Bell)
// ✅ Mobile: Minimal App Header (Logo + Call Pill + Bell) + Fixed 5-Tab Bottom App Bar + Slide-Up Bottom Sheet
// ✅ All existing features, roles, and print rules 100% preserved
// ==================================================
import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CalendarPlus, CalendarCheck, Users, LayoutDashboard, Settings,
  Shield, LogIn, LogOut, Menu, X, Stethoscope, Ticket,
  ClipboardList, ChevronDown, Ban, FlaskConical, Gift, PhoneCall, FileText, BookOpen, Siren, ShieldCheck, Baby, Clock, MapPin,
} from 'lucide-react';
import NotificationBell from '../components/NotificationBell';
import { DIAGNOSTIC_SERVICES } from '../data/diagnosticsData';
import '../components/diagnostics/diagnostics.css';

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
          SOLID MEDICAL TEAL UTILITY RIBBON (#0D7C73)
          ================================================== */}
      <div className="af-ribbon no-print" data-html2canvas-ignore="true">
        <div className="af-ribbon-inner">
          <div className="af-ribbon-group">
            <span className="af-ribbon-item">
              <PhoneCall size={13} color="#A7F3D0" /> জরুরি হটলাইন:{' '}
              <a href="tel:01886776512">০১৮৮৬-৭৭৬৫১২</a> · <a href="tel:01886776513">০১৮৮৬-৭৭৬৫১৩</a>
            </span>
            <span className="af-ribbon-item af-ribbon-lab">
              <Clock size={13} color="#A7F3D0" /> ২৪/৭ জরুরি ও NICU সেবা
            </span>
          </div>
          <span className="af-ribbon-item">
            <MapPin size={13} color="#A7F3D0" /> বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম
          </span>
        </div>
      </div>

      {/* ==================================================
          3-ZONE BALANCED TOP HEADER (Desktop + Compact Mobile App Bar)
          ================================================== */}
      <header className="topbar no-print" data-html2canvas-ignore="true">
        <div className="topbar-inner">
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
            <div className="hospital-brand-sub">অ্যান্ড ডায়াগনস্টিক সেন্টার</div>
          </div>
        </button>

        {/* Zone 2 (Center — Desktop Only): Unified Soft Pill Navigation Bar */}
        <nav className="topbar-center-pill" aria-label="প্রধান নেভিগেশন">
          <button
            className={`pill-nav-link ${activeView === 'preview' ? 'is-active' : ''}`}
            onClick={() => {
              closeAllDropdowns();
              onSetView('preview');
            }}
            type="button"
          >
            হোম
          </button>

          {showAllDoctorsLink && (
            <button
              className={`pill-nav-link ${activeView === 'all-doctors' ? 'is-active' : ''}`}
              onClick={() => {
                closeAllDropdowns();
                handleGoAllDoctors();
              }}
              type="button"
            >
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
                  background: 'rgba(255, 255, 255, 0.92)',
                  backdropFilter: 'blur(22px) saturate(185%)',
                  WebkitBackdropFilter: 'blur(22px) saturate(185%)',
                  border: '1px solid rgba(226, 232, 240, 0.88)',
                  borderRadius: 20,
                  boxShadow: '0 24px 56px -16px rgba(15, 23, 42, 0.22), inset 0 1px 0 #ffffff',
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
                    <Link
                      to="/reports"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 14, fontWeight: 700, color: '#0f766e', textDecoration: 'none' }}
                    >
                      অনলাইন রিপোর্ট →
                    </Link>
                    <Link
                      to="/surgery"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 14, fontWeight: 700, color: '#0D7C73', textDecoration: 'none' }}
                    >
                      অপারেশন ও সার্জারি →
                    </Link>
                    <Link
                      to="/physiotherapy-hijama"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 14, fontWeight: 700, color: '#0F766E', textDecoration: 'none' }}
                    >
                      ফিজিওথেরাপি ও হিজামা →
                    </Link>
                    <Link
                      to="/pharmacy"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 14, fontWeight: 700, color: '#DC2626', textDecoration: 'none' }}
                    >
                      ২৪/৭ ফার্মেসি →
                    </Link>
                    <Link
                      to="/reviews"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 14, fontWeight: 700, color: '#B45309', textDecoration: 'none' }}
                    >
                      রোগীদের রিভিউ →
                    </Link>
                    <Link
                      to="/home-sample-collection"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 14, fontWeight: 700, color: '#0D7C73', textDecoration: 'none' }}
                    >
                      হোম স্যাম্পল →
                    </Link>
                    <Link
                      to="/symptoms"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 14, fontWeight: 700, color: '#12366A', textDecoration: 'none' }}
                    >
                      রোগ ও লক্ষণ গাইড →
                    </Link>
                    <Link
                      to="/health-tools#labchecker"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 14, fontWeight: 700, color: '#b8256e', textDecoration: 'none' }}
                    >
                      রিপোর্ট ভ্যালু চেকার →
                    </Link>
                    <Link
                      to="/blog"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 14, fontWeight: 700, color: '#b45309', textDecoration: 'none' }}
                    >
                      হেলথ টিপস ও ক্যাম্প →
                    </Link>
                    <Link
                      to="/health-tools"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 14, fontWeight: 700, color: '#a21c66', textDecoration: 'none' }}
                    >
                      হেলথ ক্যালকুলেটর →
                    </Link>
                    <Link
                      to="/services"
                      onClick={() => setDiagMenuOpen(false)}
                      style={{ fontSize: 14, fontWeight: 700, color: '#dc2626', textDecoration: 'none' }}
                    >
                      ২৪/৭ জরুরি, NICU ও মাতৃসেবা →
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
            to="/tests"
            className="pill-nav-link"
            onClick={closeAllDropdowns}
          >
            পরীক্ষার তালিকা
          </Link>

          <Link
            to="/reports"
            className="pill-nav-link"
            onClick={closeAllDropdowns}
          >
            অনলাইন রিপোর্ট
          </Link>

          <Link
            to="/packages"
            className="pill-nav-link"
            onClick={closeAllDropdowns}
          >
            হেলথ প্যাকেজ
          </Link>

          <Link
            to="/blog"
            className="pill-nav-link"
            onClick={closeAllDropdowns}
          >
            হেলথ টিপস
          </Link>

          <Link
            to="/reviews"
            className="pill-nav-link"
            onClick={closeAllDropdowns}
          >
            রিভিউ
          </Link>
        </nav>

        {/* Zone 3 (Right): Desktop Actions · Mobile Call Pill · Notification Bell */}
        <div className="topbar-right">
          <div className="topbar-actions">
            <a href="tel:01886776512" className="desktop-phone-pill" title="সরাসরি কল করুন">
              <PhoneCall size={14} />
              <span>০১৮৮৬-৭৭৬৫১২</span>
            </a>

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

          {/* Mobile Quick Call Pill (Clean Native App Header) */}
          <a href="tel:01886776512" className="mobile-call-pill" aria-label="হটলাইন কল করুন">
            <PhoneCall size={14} /> কল করুন
          </a>

          {/* Notification Bell */}
          {!isGuest && user && (
            <NotificationBell
              user={user}
              onOpenDashboard={() => onSetView('dashboard')}
            />
          )}
        </div>
        </div>
      </header>

      {/* ==================================================
          NATIVE APP-STYLE 5-TAB BOTTOM NAVIGATION BAR (Mobile Only)
          ================================================== */}
      <nav className="mobile-app-bottom-nav no-print" aria-label="মোবাইল অ্যাপ নেভিগেশন">
        <button
          type="button"
          className={`mnav-tab ${activeView === 'preview' ? 'is-active' : ''}`}
          onClick={() => {
            setMobileMenuOpen(false);
            onSetView('preview');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <CalendarCheck size={20} />
          <span>আজকের</span>
        </button>

        {showAllDoctorsLink ? (
          <button
            type="button"
            className={`mnav-tab ${activeView === 'all-doctors' ? 'is-active' : ''}`}
            onClick={handleGoAllDoctors}
          >
            <Users size={20} />
            <span>ডাক্তার</span>
          </button>
        ) : (
          <button
            type="button"
            className="mnav-tab"
            onClick={() => {
              setMobileMenuOpen(false);
              onGoDoctorDashboard();
            }}
          >
            <Stethoscope size={20} />
            <span>ড্যাশবোর্ড</span>
          </button>
        )}

        {/* Elevated Center Primary Serial Button */}
        <div className="mnav-center-wrap">
          <button
            type="button"
            className="mnav-center-fab"
            onClick={() => {
              setMobileMenuOpen(false);
              onSetView('booking');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="সিরিয়াল নিন"
          >
            <CalendarPlus size={22} />
          </button>
          <span className="mnav-center-label">সিরিয়াল</span>
        </div>

        <button
          type="button"
          className="mnav-tab"
          onClick={() => {
            setMobileMenuOpen(false);
            navigate('/diagnostics');
          }}
        >
          <FlaskConical size={20} />
          <span>টেস্ট</span>
        </button>

        <button
          type="button"
          className={`mnav-tab ${mobileMenuOpen ? 'is-active' : ''}`}
          onClick={() => setMobileMenuOpen((o) => !o)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
        >
          <Menu size={20} />
          <span>মেনু</span>
        </button>
      </nav>

      {/* ==================================================
          APP-STYLE SLIDE-UP BOTTOM SHEET MENU (Mobile)
          ================================================== */}
      <div
        className={`mobile-nav-overlay no-print ${mobileMenuOpen ? 'is-open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />
      <div
        id="mobile-nav-drawer"
        className={`mobile-nav-panel no-print ${mobileMenuOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="মোবাইল অ্যাপ মেনু"
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen}
      >
        <div className="mobile-sheet-handle" />
        <div className="mobile-nav-header">
          <div className="mobile-nav-title">সকল সেবা ও মেনু</div>
          <button
            className="mobile-nav-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="মেনু বন্ধ করুন"
            type="button"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="mobile-nav-section-label" style={{ paddingTop: 0, marginTop: 0 }}>
          ২৪/৭ বিশেষায়িত হাসপাতাল সেবা (সরাসরি কল)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 7, marginBottom: 12 }}>
          <button
            type="button"
            onClick={() => {
              navigate('/services#emergency-24-7');
              setMobileMenuOpen(false);
            }}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
              padding: '10px 6px', borderRadius: 12, background: '#fef2f2', border: '1px solid #fecaca',
              color: '#b91c1c', fontSize: 11.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', lineHeight: 1.2,
            }}
          >
            <Siren size={17} />
            <span>২৪/৭ জরুরি</span>
          </button>
          <button
            type="button"
            onClick={() => {
              navigate('/services#maternal-women-care');
              setMobileMenuOpen(false);
            }}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
              padding: '10px 6px', borderRadius: 12, background: '#fdf2f8', border: '1px solid #fbcfe8',
              color: '#9d174d', fontSize: 11.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', lineHeight: 1.2,
            }}
          >
            <ShieldCheck size={17} />
            <span>পর্দা মাতৃসেবা</span>
          </button>
          <button
            type="button"
            onClick={() => {
              navigate('/services#modern-nicu-unit');
              setMobileMenuOpen(false);
            }}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
              padding: '10px 6px', borderRadius: 12, background: '#ecfdf8', border: '1px solid #b8ece0',
              color: '#0f766e', fontSize: 11.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', lineHeight: 1.2,
            }}
          >
            <Baby size={17} />
            <span>আধুনিক NICU</span>
          </button>
        </div>

        <div className="mobile-nav-section-label">
          হাসপাতাল ও ডায়াগনস্টিক সেবা
        </div>
        <div className="mobile-sheet-grid">
          <button
            className={`mobile-sheet-tile ${activeView === 'preview' ? 'is-active' : ''}`}
            onClick={() => {
              onSetView('preview');
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <CalendarCheck size={17} color="#1c5fa8" />
            আজকের ডাক্তার
          </button>

          {showAllDoctorsLink && (
            <button
              className={`mobile-sheet-tile ${activeView === 'all-doctors' ? 'is-active' : ''}`}
              onClick={handleGoAllDoctors}
              type="button"
            >
              <Users size={17} color="#1c5fa8" />
              সকল ডাক্তার
            </button>
          )}

          <button
            className="mobile-sheet-tile is-teal"
            onClick={() => {
              navigate('/diagnostics');
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <FlaskConical size={17} />
            ডায়াগনস্টিক সেবা
          </button>

          <button
            className="mobile-sheet-tile"
            onClick={() => {
              navigate('/tests');
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <ClipboardList size={17} color="#0d9488" />
            পরীক্ষার তালিকা
          </button>

          <button
            className="mobile-sheet-tile is-active"
            onClick={() => {
              navigate('/reports');
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <FileText size={17} />
            অনলাইন রিপোর্ট
          </button>

          <button
            className="mobile-sheet-tile"
            onClick={() => {
              navigate('/packages');
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <Gift size={17} color="#b45309" />
            হেলথ প্যাকেজ
          </button>

          <button
            className="mobile-sheet-tile"
            onClick={() => {
              navigate('/blog');
              setMobileMenuOpen(false);
            }}
            type="button"
          >
            <BookOpen size={17} color="#0d9488" />
            হেলথ টিপস ও ক্যাম্প
          </button>

          <a href="tel:01886776512" className="mobile-sheet-tile is-teal">
            <PhoneCall size={17} />
            হটলাইন কল
          </a>
        </div>

        {/* Staff Management Grid */}
        {isStaff && (
          <>
            <div className="mobile-nav-section-label" style={{ marginTop: 14 }}>
              অ্যাডমিন ও স্টাফ ম্যানেজমেন্ট
            </div>
            <div className="mobile-sheet-grid">
              <button
                className={`mobile-sheet-tile ${activeView === 'dashboard' ? 'is-active' : ''}`}
                onClick={() => {
                  onSetView('dashboard');
                  setMobileMenuOpen(false);
                }}
                type="button"
              >
                <LayoutDashboard size={17} color="#1c5fa8" />
                ড্যাশবোর্ড
              </button>

              {canManageChamber && onShowOverrideModal && (
                <button
                  className="mobile-sheet-tile is-danger"
                  onClick={() => {
                    onShowOverrideModal();
                    setMobileMenuOpen(false);
                  }}
                  type="button"
                >
                  <Ban size={17} />
                  চেম্বার ওভাররাইড
                </button>
              )}

              <button
                className={`mobile-sheet-tile ${activeView === 'edit' ? 'is-active' : ''}`}
                onClick={() => {
                  onSetView('edit');
                  setMobileMenuOpen(false);
                }}
                type="button"
              >
                <Settings size={17} color="#475569" />
                প্যানেল বিল্ডার
              </button>

              {isAdmin && (
                <button
                  className={`mobile-sheet-tile ${activeView === 'admin' ? 'is-active' : ''}`}
                  onClick={() => {
                    onSetView('admin');
                    setMobileMenuOpen(false);
                  }}
                  type="button"
                >
                  <Shield size={17} color="#1c5fa8" />
                  অ্যাডমিন প্যানেল
                </button>
              )}

              {(isSubAdmin || isAdmin) && (
                <button
                  className={`mobile-sheet-tile ${activeView === 'doctors' ? 'is-active' : ''}`}
                  onClick={() => {
                    onSetView('doctors');
                    setMobileMenuOpen(false);
                  }}
                  type="button"
                >
                  <Users size={17} color="#475569" />
                  ডাক্তার লিস্ট
                </button>
              )}

              {isAdmin && (
                <button
                  className={`mobile-sheet-tile ${activeView === 'mou' ? 'is-active' : ''}`}
                  onClick={() => {
                    onGoMou();
                    setMobileMenuOpen(false);
                  }}
                  type="button"
                >
                  <ClipboardList size={17} color="#475569" />
                  MOU প্যানেল
                </button>
              )}
            </div>
          </>
        )}

        {/* Account Footer Strip inside Bottom Sheet */}
        <div className="mobile-sheet-account">
          {!isGuest && isDoctorLoggedIn ? (
            <button
              className="mobile-sheet-tile"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => {
                onGoDoctorDashboard();
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <Stethoscope size={16} color="#1c5fa8" /> ডাক্তার ড্যাশবোর্ড
            </button>
          ) : !isGuest ? (
            <button
              className="mobile-sheet-tile"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => {
                onGoMyBookings();
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <Ticket size={16} color="#1c5fa8" /> আমার সিরিয়াল
            </button>
          ) : null}

          {isGuest ? (
            <button
              className="mobile-sheet-tile is-active"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => {
                onGoLogin();
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <LogIn size={16} /> লগইন করুন
            </button>
          ) : (
            <button
              className="mobile-sheet-tile is-danger"
              style={{ justifyContent: 'center', minWidth: 115 }}
              onClick={() => {
                onLogout();
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <LogOut size={16} /> লগআউট
            </button>
          )}
        </div>
      </div>
    </>
  );
}

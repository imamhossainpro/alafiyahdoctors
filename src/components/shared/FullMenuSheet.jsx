// src/components/shared/FullMenuSheet.jsx
// ==================================================
// 📱 Unified Full Navigation Menu Sheet (All Pages · Always Includes Login/Account)
// ==================================================
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  X,
  CalendarCheck,
  Users,
  FlaskConical,
  ClipboardList,
  FileText,
  Gift,
  BookOpen,
  PhoneCall,
  LayoutDashboard,
  Settings,
  Shield,
  Stethoscope,
  Ticket,
  LogIn,
  LogOut,
  Siren,
  ShieldCheck,
  Baby,
  Calculator,
  Home,
  HeartPulse,
  Activity,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function FullMenuSheet({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  if (!isOpen) return null;

  const isGuest = !user;
  const role = user?.role || '';
  const isAdmin = role === 'admin' || role === 'super-admin' || role === 'super_admin';
  const isSubAdmin = role === 'sub-admin';
  const isEditor = role === 'editor';
  const isModerator = role === 'moderator';
  const isDoctor = role === 'doctor';
  const isStaff = !isGuest && (isAdmin || isSubAdmin || isEditor || isModerator);

  const go = (to) => {
    onClose();
    navigate(to);
  };

  const handleLogout = async () => {
    onClose();
    await logout();
    navigate('/');
  };

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.52)',
          backdropFilter: 'blur(3px)',
          WebkitBackdropFilter: 'blur(3px)',
          zIndex: 1100,
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="সকল সেবা ও মেনু"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          maxHeight: '85vh',
          background: '#ffffff',
          zIndex: 1101,
          padding: '12px 18px calc(22px + env(safe-area-inset-bottom, 0px))',
          borderRadius: '24px 24px 0 0',
          boxShadow: '0 -16px 44px rgba(15, 23, 42, 0.22)',
          overflowY: 'auto',
          boxSizing: 'border-box',
          fontFamily: "'Tiro Bangla', 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
        }}
      >
        <div style={{ width: 42, height: 4, borderRadius: 999, background: '#cbd5e1', margin: '0 auto 12px' }} />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 12,
            marginBottom: 12,
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <strong style={{ fontSize: 16.5, color: '#0f172a' }}>সকল সেবা ও মেনু</strong>
          <button
            type="button"
            onClick={onClose}
            aria-label="মেনু বন্ধ করুন"
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              border: 'none',
              background: '#f1f5f9',
              color: '#475569',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Highlighted 3-Card 24/7 Signature Services Mini-Row */}
        <div style={sectionLabelStyle}>২৪/৭ বিশেষায়িত হাসপাতাল সেবা (সরাসরি কল)</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 7, marginBottom: 14 }}>
          <Link to="/services#emergency-24-7" onClick={onClose} style={miniPillarStyle('#fef2f2', '#fecaca', '#b91c1c')}>
            <Siren size={17} />
            <span>২৪/৭ জরুরি</span>
          </Link>
          <Link to="/services#maternal-women-care" onClick={onClose} style={miniPillarStyle('#fdf2f8', '#fbcfe8', '#9d174d')}>
            <ShieldCheck size={17} />
            <span>পর্দা মাতৃসেবা</span>
          </Link>
          <Link to="/services#modern-nicu-unit" onClick={onClose} style={miniPillarStyle('#ecfdf8', '#b8ece0', '#0f766e')}>
            <Baby size={17} />
            <span>আধুনিক NICU</span>
          </Link>
        </div>

        <div style={sectionLabelStyle}>হাসপাতাল ও ডায়াগনস্টিক সেবা</div>
        <div style={gridStyle}>
          <Link to="/" onClick={onClose} style={tileStyle(pathname === '/')}>
            <CalendarCheck size={16} color="#1c5fa8" /> আজকের ডাক্তার
          </Link>
          <Link to="/all-doctors" onClick={onClose} style={tileStyle(pathname === '/all-doctors')}>
            <Users size={16} color="#1c5fa8" /> সকল ডাক্তার
          </Link>
          <Link to="/pregnancy-care" onClick={onClose} style={tileStyle(pathname === '/pregnancy-care')}>
            <Baby size={16} color="#B8256E" /> প্রেগন্যান্সি কেয়ার
          </Link>
          <Link to="/diagnostics" onClick={onClose} style={tileTealStyle(pathname.startsWith('/diagnostics'))}>
            <FlaskConical size={16} /> ডায়াগনস্টিক সেবা
          </Link>
          <Link to="/tests" onClick={onClose} style={tileStyle(pathname === '/tests')}>
            <ClipboardList size={16} color="#0d9488" /> পরীক্ষার তালিকা
          </Link>
          <Link to="/reports" onClick={onClose} style={tileBlueStyle(pathname === '/reports')}>
            <FileText size={16} /> অনলাইন রিপোর্ট
          </Link>
          <Link to="/packages" onClick={onClose} style={tileStyle(pathname === '/packages')}>
            <Gift size={16} color="#b45309" /> হেলথ প্যাকেজ
          </Link>
          <Link to="/blog" onClick={onClose} style={tileStyle(pathname.startsWith('/blog'))}>
            <BookOpen size={16} color="#0d9488" /> হেলথ টিপস ও ক্যাম্প
          </Link>
          <Link to="/health-tools" onClick={onClose} style={tileStyle(pathname === '/health-tools')}>
            <Calculator size={16} color="#a21c66" /> হেলথ ক্যালকুলেটর ও রিপোর্ট চেকার
          </Link>
          <Link to="/surgery" onClick={onClose} style={tileStyle(pathname === '/surgery')}>
            <Activity size={16} color="#12366A" /> অপারেশন ও সার্জারি (OT)
          </Link>
          <Link to="/physiotherapy-hijama" onClick={onClose} style={tileTealStyle(pathname === '/physiotherapy-hijama')}>
            <ShieldCheck size={16} /> ফিজিওথেরাপি ও হিজামা
          </Link>
          <Link to="/pharmacy" onClick={onClose} style={tileStyle(pathname === '/pharmacy')}>
            <Siren size={16} color="#dc2626" /> ২৪/৭ ফার্মেসি
          </Link>
          <Link to="/reviews" onClick={onClose} style={tileStyle(pathname === '/reviews')}>
            <BookOpen size={16} color="#b45309" /> রোগীদের রিভিউ
          </Link>
          <Link to="/home-sample-collection" onClick={onClose} style={tileTealStyle(pathname === '/home-sample-collection')}>
            <Home size={16} /> হোম স্যাম্পল কালেকশন
          </Link>
          <Link to="/symptoms" onClick={onClose} style={tileStyle(pathname.startsWith('/symptoms'))}>
            <HeartPulse size={16} color="#dc2626" /> রোগ ও লক্ষণ গাইড
          </Link>
          <a href="tel:01886776512" style={tileTealStyle(false)}>
            <PhoneCall size={16} /> হটলাইন কল
          </a>
        </div>

        {isStaff && (
          <>
            <div style={{ ...sectionLabelStyle, marginTop: 14 }}>অ্যাডমিন ও স্টাফ ম্যানেজমেন্ট</div>
            <div style={gridStyle}>
              <button type="button" onClick={() => go('/dashboard')} style={tileStyle(pathname === '/dashboard')}>
                <LayoutDashboard size={16} color="#1c5fa8" /> ড্যাশবোর্ড
              </button>
              <button type="button" onClick={() => go('/edit')} style={tileStyle(pathname === '/edit')}>
                <Settings size={16} color="#475569" /> প্যানেল বিল্ডার
              </button>
              {isAdmin && (
                <button type="button" onClick={() => go('/admin')} style={tileStyle(pathname === '/admin')}>
                  <Shield size={16} color="#1c5fa8" /> অ্যাডমিন প্যানেল
                </button>
              )}
              {(isAdmin || isSubAdmin) && (
                <button type="button" onClick={() => go('/doctors')} style={tileStyle(pathname === '/doctors')}>
                  <Users size={16} color="#475569" /> ডাক্তার লিস্ট
                </button>
              )}
              {isAdmin && (
                <button type="button" onClick={() => go('/mou')} style={tileStyle(pathname.startsWith('/mou'))}>
                  <ClipboardList size={16} color="#475569" /> MOU প্যানেল
                </button>
              )}
            </div>
          </>
        )}

        {/* Account Footer Strip (Always Visible) */}
        <div
          style={{
            marginTop: 14,
            paddingTop: 12,
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            flexWrap: 'wrap',
          }}
        >
          {!isGuest && isDoctor ? (
            <button type="button" onClick={() => go('/doctor')} style={{ ...tileStyle(false), flex: 1, justifyContent: 'center' }}>
              <Stethoscope size={16} color="#1c5fa8" /> ডাক্তার ড্যাশবোর্ড
            </button>
          ) : !isGuest ? (
            <button type="button" onClick={() => go('/my-bookings')} style={{ ...tileStyle(false), flex: 1, justifyContent: 'center' }}>
              <Ticket size={16} color="#1c5fa8" /> আমার সিরিয়াল
            </button>
          ) : null}

          {isGuest ? (
            <button
              type="button"
              onClick={() => go('/login')}
              style={{ ...tileBlueStyle(true), flex: 1, justifyContent: 'center' }}
            >
              <LogIn size={16} /> লগইন করুন
            </button>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                padding: '11px 14px',
                borderRadius: 13,
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#dc2626',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
                minWidth: 112,
              }}
            >
              <LogOut size={16} /> লগআউট
            </button>
          )}
        </div>
      </div>
    </>
  );
}

const sectionLabelStyle = {
  fontSize: 12,
  fontWeight: 800,
  color: '#64748b',
  letterSpacing: 0,
  marginBottom: 8,
};

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 8,
};

const baseTile = {
  display: 'flex',
  alignItems: 'center',
  gap: 7,
  padding: '11px 10px',
  borderRadius: 13,
  fontSize: 13.5,
  fontWeight: 700,
  lineHeight: 1.35,
  minWidth: 0,
  wordBreak: 'break-word',
  textDecoration: 'none',
  cursor: 'pointer',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
  textAlign: 'left',
};

const tileStyle = (active) => ({
  ...baseTile,
  background: active ? '#eef5fc' : '#f8fafc',
  border: `1px solid ${active ? '#1c5fa8' : '#e2e8f0'}`,
  color: active ? '#1c5fa8' : '#1e293b',
});

const tileTealStyle = (active) => ({
  ...baseTile,
  background: '#ecfdf8',
  border: `1px solid ${active ? '#0d9488' : '#b8ece0'}`,
  color: '#0f766e',
});

const tileBlueStyle = (active) => ({
  ...baseTile,
  background: '#eef5fc',
  border: `1px solid ${active ? '#1c5fa8' : '#c8def5'}`,
  color: '#1c5fa8',
});

const miniPillarStyle = (bg, border, color) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  padding: '10px 6px',
  borderRadius: 12,
  background: bg,
  border: `1px solid ${border}`,
  color,
  fontSize: 11.5,
  fontWeight: 800,
  textDecoration: 'none',
  textAlign: 'center',
  lineHeight: 1.2,
});

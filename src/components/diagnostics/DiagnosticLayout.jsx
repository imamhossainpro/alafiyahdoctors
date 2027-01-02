// src/components/diagnostics/DiagnosticLayout.jsx
// ==================================================
// 🏥 Al-Afiyah Original Diagnostic Layout, Pill Navbar, Mega-Menu & Modal
// ==================================================
import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { DialButton, MapAddressLink } from '../ui/LinkedPhoneText';
import {
  FlaskConical,
  Droplets,
  TestTube,
  Microscope,
  ShieldCheck,
  Activity,
  FileSearch,
  ScanLine,
  Radio,
  Waves,
  HeartPulse,
  Heart,
  Stethoscope,
  Home,
  PhoneCall,
  Clock,
  MapPin,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  CalendarPlus,
  CalendarCheck,
  Users,
  User,
  MessageCircle,
  CheckCircle2,
  Loader2,
  LogIn,
  LogOut,
  LayoutDashboard,
  Ticket,
  Shield,
  Navigation,
  Copy,
  Check,
  LocateFixed,
} from 'lucide-react';
import { DIAGNOSTIC_SERVICES } from '../../data/diagnosticsData';
import { CHATTOGRAM_LOCAL_AREAS } from '../../data/seoGrowthData';
import { useAuth } from '../../context/AuthContext';
import FullMenuSheet from '../shared/FullMenuSheet';
import NotificationBell from '../NotificationBell';
import {
  submitDiagnosticBooking,
  getDiagnosticSettings,
  resolveDiagnosticCatalog,
} from '../../services/diagnosticService';
import { getBDTodayString, getBDOffsetDateString } from '../../utils/bdDate';
import LazyHospitalMap from '../../dpb/LazyHospitalMap';
import './diagnostics.css';

const SERVICE_ICON_MAP = {
  FlaskConical,
  Droplets,
  TestTube,
  TestTube2: TestTube,
  Microscope,
  ShieldCheck,
  ShieldPlus: ShieldCheck,
  Activity,
  FileSearch,
  SearchCheck: FileSearch,
  Dna: Activity,
  ScanLine,
  Radio,
  Waves,
  HeartPulse,
  Heart,
  Stethoscope,
  Home,
};

export function ServiceIcon({ name, size = 20, color = 'currentColor' }) {
  const IconComp = SERVICE_ICON_MAP[name] || FlaskConical;
  return <IconComp size={size} color={color} />;
}

export function DiagnosticBookingModal(props) {
  if (!props.isOpen) return null;
  return <DiagnosticBookingModalContent {...props} />;
}

function DiagnosticBookingModalContent({
  onClose,
  initialType = 'hospital_visit',
  initialServiceName = '',
  initialTests = [],
  initialPackageTitle = '',
  hospitalId = 'alafiyah_main',
}) {
  const [bookingType, setBookingType] = useState(initialType || 'hospital_visit');
  const [patientName, setPatientName] = useState('');
  const [mobile, setMobile] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => getBDTodayString());
  const [preferredTime, setPreferredTime] = useState('সকাল (৮:৩০ - ১১:০০)');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      await submitDiagnosticBooking(hospitalId, {
        patientName,
        mobile,
        bookingType,
        preferredDate,
        preferredTime,
        address,
        serviceName: initialServiceName,
        selectedTests: initialTests,
        packageTitle: initialPackageTitle,
        notes,
      });
      setSuccess(true);
    } catch (err) {
      setError(err?.message || 'বুকিং রিকোয়েস্ট পাঠাতে সমস্যা হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = encodeURIComponent(
    `আসসালামু আলাইকুম! আমি আল-আফিয়াহ হসপিটালে ডায়াগনস্টিক পরীক্ষার তথ্য/মূল্য জানতে চাই।${
      initialPackageTitle ? `\nপ্যাকেজ: ${initialPackageTitle}` : ''
    }${initialServiceName ? `\nবিভাগ: ${initialServiceName}` : ''}${
      initialTests.length > 0 ? `\nপরীক্ষা: ${initialTests.join(', ')}` : ''
    }\nআমার প্রেসক্রিপশনের ছবি পাঠাচ্ছি:`
  );

  const inputStyle = {
    width: '100%',
    padding: '11px 14px',
    border: '1.5px solid #cbd5e1',
    borderRadius: 12,
    fontSize: 14.5,
    color: '#0f172a',
    background: '#ffffff',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    outline: 'none',
  };

  const labelStyle = {
    display: 'block',
    fontSize: 13.5,
    fontWeight: 600,
    color: '#334155',
    marginBottom: 6,
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ডায়াগনস্টিক টেস্ট বুকিং"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.58)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 500,
          background: '#ffffff',
          borderRadius: 22,
          overflow: 'hidden',
          boxShadow: '0 28px 64px -16px rgba(15, 23, 42, 0.42)',
          fontFamily: "'Tiro Bangla', 'Hind Siliguri', 'Noto Sans Bengali', sans-serif",
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #1c5fa8 0%, #0d9488 100%)',
            color: '#ffffff',
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 18.5, fontWeight: 700, lineHeight: 1.25 }}>
              {bookingType === 'home_sample'
                ? 'হোম স্যাম্পল কালেকশন বুকিং'
                : bookingType === 'package'
                ? 'হেলথ চেকআপ প্যাকেজ বুকিং'
                : 'ডায়াগনস্টিক টেস্ট বুকিং'}
            </div>
            <div style={{ fontSize: 13, color: 'rgba(255, 255, 255, 0.88)', marginTop: 3 }}>
              আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              border: 'none',
              background: 'rgba(255,255,255,0.18)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: 24, maxHeight: '78vh', overflowY: 'auto' }}>
          {success ? (
            <div style={{ textAlign: 'center', padding: '16px 8px' }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: '#ecfdf8',
                  color: '#0d9488',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 14px',
                }}
              >
                <CheckCircle2 size={34} />
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: 21, fontWeight: 700, color: '#0f172a' }}>
                আপনার রিকোয়েস্ট গৃহীত হয়েছে!
              </h3>
              <p style={{ margin: '0 0 20px', fontSize: 14.5, color: '#475569', lineHeight: 1.7 }}>
                ধন্যবাদ! আমাদের ল্যাব প্রতিনিধি খুব শীঘ্রই আপনার মোবাইল নম্বরে কল করে সময় ও ডিসকাউন্টেড মূল্য নিশ্চিত করবেন।
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <a
                  href={`https://wa.me/8801886776512?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    padding: '10px 18px',
                    borderRadius: 11,
                    background: '#16a34a',
                    color: '#ffffff',
                    textDecoration: 'none',
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  <MessageCircle size={16} /> প্রেসক্রিপশন পাঠান
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    padding: '10px 22px',
                    borderRadius: 11,
                    border: '1.5px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#0f172a',
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Booking Type Toggle */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                  gap: 6,
                  padding: 4,
                  borderRadius: 12,
                  background: '#f1f5f9',
                }}
              >
                {[
                  { id: 'hospital_visit', label: 'ল্যাবে এসে পরীক্ষা' },
                  { id: 'home_sample', label: 'হোম স্যাম্পল কালেকশন' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBookingType(opt.id)}
                    style={{
                      padding: '9px 10px',
                      borderRadius: 9,
                      border: 'none',
                      background: bookingType === opt.id ? '#ffffff' : 'transparent',
                      color: bookingType === opt.id ? '#1c5fa8' : '#475569',
                      fontWeight: 700,
                      fontSize: 13.5,
                      boxShadow: bookingType === opt.id ? '0 2px 8px rgba(15,23,42,0.08)' : 'none',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {(initialPackageTitle || initialServiceName || initialTests.length > 0) && (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 12,
                    background: '#eef5fc',
                    border: '1px solid #c8def5',
                    fontSize: 13.5,
                    color: '#0f172a',
                    lineHeight: 1.55,
                  }}
                >
                  {initialPackageTitle && (
                    <div>
                      <strong>নির্বাচিত প্যাকেজ:</strong> {initialPackageTitle}
                    </div>
                  )}
                  {initialServiceName && !initialPackageTitle && (
                    <div>
                      <strong>নির্বাচিত বিভাগ:</strong> {initialServiceName}
                    </div>
                  )}
                  {initialTests.length > 0 && (
                    <div style={{ marginTop: 4 }}>
                      <strong>পরীক্ষাসমূহ ({initialTests.length}):</strong> {initialTests.join(', ')}
                    </div>
                  )}
                </div>
              )}

              <div>
                <label style={labelStyle}>রোগীর নাম *</label>
                <input
                  type="text"
                  required
                  placeholder="পূর্ণ নাম লিখুন"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>মোবাইল নম্বর *</label>
                <input
                  type="tel"
                  required
                  placeholder="যেমন: 018XXXXXXXX"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
                <div>
                  <label style={labelStyle}>পছন্দের তারিখ</label>
                  <input
                    type="date"
                    min={getBDTodayString()}
                    max={getBDOffsetDateString(30)}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>সময়ের স্লট</label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="সকাল (৮:৩০ - ১১:০০)">সকাল (৮:৩০ - ১১:০০)</option>
                    <option value="দুপুর (১১:০০ - ২:০০)">দুপুর (১১:০০ - ২:০০)</option>
                    <option value="বিকাল (৪:০০ - ৭:০০)">বিকাল (৪:০০ - ৭:০০)</option>
                    <option value="সন্ধ্যা / রাত (সুবিধামতো সময়)">সন্ধ্যা / রাত (সুবিধামতো সময়)</option>
                  </select>
                </div>
              </div>

              {bookingType === 'home_sample' && (
                <div>
                  <label style={labelStyle}>বাসার পূর্ণ ঠিকানা (চট্টগ্রাম) *</label>
                  <input
                    type="text"
                    required
                    placeholder="বাসা/ফ্ল্যাট নং, রোড, এলাকা (যেমন: বাকলিয়া, চকবাজার)"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              )}

              <div>
                <label style={labelStyle}>অন্য কোনো পরীক্ষার নাম বা নোট (ঐচ্ছিক)</label>
                <textarea
                  rows={2}
                  placeholder="যেমন: ডাক্তারের লেখা টেস্ট বা বিশেষ কোনো জিজ্ঞাসা..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={inputStyle}
                />
              </div>

              {error && (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#991b1b',
                    fontSize: 13.5,
                  }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: '100%',
                  padding: '13px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'linear-gradient(135deg, #1c5fa8 0%, #0d9488 100%)',
                  color: '#ffffff',
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: submitting ? 'wait' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  fontFamily: 'inherit',
                }}
              >
                {submitting ? (
                  <>
                    <Loader2 size={17} style={{ animation: 'afSpin 1s linear infinite' }} />
                    অনুগ্রহ করে অপেক্ষা করুন...
                  </>
                ) : (
                  'বুকিং রিকোয়েস্ট নিশ্চিত করুন'
                )}
              </button>

              <a
                href={`https://wa.me/8801886776512?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 7,
                  padding: '11px',
                  borderRadius: 11,
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  color: '#15803d',
                  textDecoration: 'none',
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                <MessageCircle size={16} /> প্রেসক্রিপশনের ছবি WhatsApp-এ পাঠান
              </a>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

const HOSPITAL_MAP_LAT = 22.3508119;
const HOSPITAL_MAP_LON = 91.8475064;
const HOSPITAL_MAPS_CID_URL = 'https://maps.google.com/?cid=15020624792634552990';
const HOSPITAL_FULL_ADDR = 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিঃ, বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম';

const CHATTOGRAM_LANDMARK_ROUTES = [
  { label: 'চকবাজার', eta: '৫ মি.', origin: 'Chawkbazar,Chattogram' },
  { label: 'নতুন ব্রিজ', eta: '৮ মি.', origin: 'Shah+Amanat+Bridge,Chattogram' },
  { label: 'বহদ্দারহাট', eta: '১০ মি.', origin: 'Bahaddarhat,Chattogram' },
  { label: 'মুরাদপুর', eta: '১২ মি.', origin: 'Muradpur,Chattogram' },
];

const BN_NUMS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBnDigitsFooter(v) {
  return String(v).replace(/\d/g, (d) => BN_NUMS[Number(d)] || d);
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function SiteFooter({ services = DIAGNOSTIC_SERVICES }) {
  const list = Array.isArray(services) && services.length > 0 ? services : DIAGNOSTIC_SERVICES;
  const [gpsState, setGpsState] = useState({ status: 'idle', km: null, mins: null, origin: null });
  const [addrCopied, setAddrCopied] = useState(false);

  const handleCheckDistance = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsState({ status: 'error', km: null, mins: null, origin: null });
      return;
    }
    setGpsState({ status: 'loading', km: null, mins: null, origin: null });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const rawKm = haversineKm(latitude, longitude, HOSPITAL_MAP_LAT, HOSPITAL_MAP_LON);
        const roadKm = Math.max(0.2, rawKm * 1.28);
        const mins = Math.max(2, Math.round((roadKm / 22) * 60));
        setGpsState({
          status: 'ready',
          km: roadKm.toFixed(1),
          mins,
          origin: `${latitude.toFixed(6)},${longitude.toFixed(6)}`,
        });
      },
      () => {
        setGpsState({ status: 'denied', km: null, mins: null, origin: null });
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  const handleCopyAddress = async () => {
    const text = `${HOSPITAL_FULL_ADDR}\nহটলাইন: 01886-776512, 01898-792305\nম্যাপ লিংক: ${HOSPITAL_MAPS_CID_URL}`;
    try {
      await navigator.clipboard.writeText(text);
      setAddrCopied(true);
      setTimeout(() => setAddrCopied(false), 2200);
    } catch {
      window.prompt('ঠিকানা কপি করুন:', text);
    }
  };

  const directionHref = gpsState.origin
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(gpsState.origin)}&destination=${HOSPITAL_MAP_LAT},${HOSPITAL_MAP_LON}&travelmode=driving`
    : HOSPITAL_MAPS_CID_URL;

  const whatsappLocationHref = `https://wa.me/?text=${encodeURIComponent(
    `🏥 ${HOSPITAL_FULL_ADDR}\n📞 সিরিয়াল: 01886-776512 | ল্যাব/জরুরি: 01898-792305\n📍 গুগল ম্যাপ লোকেশন: ${HOSPITAL_MAPS_CID_URL}`
  )}`;

  return (
    <footer className="af-footer no-print" data-html2canvas-ignore="true">
      {/* Interactive Street/Satellite Map + Upgraded Branded Info Card */}
      <div className="af-footer-map-band">
        <div className="af-footer-map-stage">
          <LazyHospitalMap variant="footer" />
        </div>

        <div className="af-map-card-container">
          <div className="af-map-info-card">
            {/* Real Hospital Building Preview Header */}
            <div className="af-map-photo-head">
              <img
                src="/images/al-afiyah-hospital-bakalia-chattogram.jpg"
                alt="আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, বাকলিয়া এক্সেস রোড, চট্টগ্রাম"
                loading="lazy"
                decoding="async"
              />
              <div className="af-map-photo-overlay">
                <span className="af-map-open-tag">২৪/৭ খোলা · নারী-পুরুষ পৃথক ইমার্জেন্সি</span>
              </div>
            </div>

            <div className="af-map-card-body">
              <div className="af-map-head-row">
                <div className="af-map-card-kicker">
                  <MapPin size={13} aria-hidden="true" /> আমাদের অবস্থান
                </div>
                <button
                  type="button"
                  className="af-map-gps-btn"
                  onClick={handleCheckDistance}
                  disabled={gpsState.status === 'loading'}
                >
                  {gpsState.status === 'loading' ? (
                    <Loader2 size={12} className="af-spin" aria-hidden="true" />
                  ) : (
                    <LocateFixed size={12} aria-hidden="true" />
                  )}
                  <span>
                    {gpsState.status === 'loading'
                      ? 'হিসাব হচ্ছে...'
                      : gpsState.status === 'ready'
                      ? 'আবার দেখুন'
                      : 'আমার দূরত্ব দেখুন'}
                  </span>
                </button>
              </div>

              <h3 className="af-map-card-title">
                আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার
              </h3>
              <p className="af-map-card-addr">
                <MapAddressLink variant="light" compact>
                  বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম
                </MapAddressLink>
              </p>

              {/* Live GPS Distance Result Pill */}
              {gpsState.status === 'ready' && (
                <div className="af-map-gps-result">
                  <Navigation size={13} aria-hidden="true" />
                  <span>
                    আপনার অবস্থান থেকে <strong>{toBnDigitsFooter(gpsState.km)} কিমি</strong> · গাড়িতে ~
                    <strong>{toBnDigitsFooter(gpsState.mins)} মিনিট</strong>
                  </span>
                </div>
              )}
              {gpsState.status === 'denied' && (
                <div className="af-map-gps-note">
                  লোকেশন পারমিশন চালু করলে দূরত্ব দেখাবে — নিচের যেকোনো মোড় থেকে রুট দেখুন।
                </div>
              )}

              {/* Quick Chattogram Landmark Route Chips */}
              <div className="af-map-landmarks" aria-label="প্রধান মোড় থেকে আসার রুট">
                {CHATTOGRAM_LANDMARK_ROUTES.map((lm) => (
                  <a
                    key={lm.label}
                    href={`https://www.google.com/maps/dir/?api=1&origin=${lm.origin}&destination=${HOSPITAL_MAP_LAT},${HOSPITAL_MAP_LON}&travelmode=driving`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="af-map-landmark-chip"
                    title={`${lm.label} থেকে আল-আফিয়াহ হসপিটালের গুগল ম্যাপ রুট`}
                  >
                    <span>{lm.label}</span>
                    <span className="af-map-landmark-eta">{lm.eta}</span>
                  </a>
                ))}
              </div>

              <div className="af-map-card-phones" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 12.5, color: '#475569', fontWeight: 700 }}>চেম্বার:</span>
                  <DialButton phone="০১৮৮৬-৭৭৬৫১২" variant="light" compact />
                  <DialButton phone="০১৮৮৬-৭৭৬৫১৩" variant="light" compact />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 12.5, color: '#475569', fontWeight: 700 }}>রিসিপশন ও ল্যাব:</span>
                  <DialButton phone="০১৮৯৮-৭৯২৩০৫" variant="light" compact />
                </div>
              </div>

              <a
                href={directionHref}
                target="_blank"
                rel="noopener noreferrer"
                className="af-map-dir-btn"
              >
                <Navigation size={15} aria-hidden="true" />
                <span>
                  {gpsState.origin
                    ? 'আপনার লোকেশন থেকে লাইভ রুট চালু করুন'
                    : 'Google Maps-এ ডিরেকশন দেখুন'}
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </a>

              <div className="af-map-quick-row">
                <button
                  type="button"
                  className="af-map-quick-btn"
                  onClick={handleCopyAddress}
                >
                  {addrCopied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                  <span>{addrCopied ? 'ঠিকানা কপি হয়েছে' : 'ঠিকানা কপি'}</span>
                </button>
                <a
                  href={whatsappLocationHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="af-map-quick-btn is-wa"
                >
                  <MessageCircle size={13} aria-hidden="true" />
                  <span>WhatsApp লোকেশন</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="af-footer-body">
        <div className="af-wrap">
        <div className="af-footer-grid">
          <div>
            <div style={{ marginBottom: 14 }}>
              <img
                src="/logo-horizontal-light.webp"
                alt="আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার"
                width="178"
                height="46"
                loading="lazy"
                decoding="async"
                style={{ height: 44, width: 'auto', maxWidth: '100%', objectFit: 'contain', display: 'block' }}
              />
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.75, color: '#94a3b8', margin: 0 }}>
              চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ বিশেষজ্ঞ চিকিৎসকদের নিয়মিত চেম্বার এবং আধুনিক মান-নিয়ন্ত্রিত ডায়াগনস্টিক সেবা।
            </p>
          </div>

          <div>
            <h4>দ্রুত লিংক</h4>
            <ul>
              <li><Link to="/">আজকের ডক্টরস প্যানেল</Link></li>
              <li><Link to="/all-doctors">সকল বিশেষজ্ঞ ডাক্তার</Link></li>
              <li><Link to="/booking">অনলাইন সিরিয়াল বুকিং</Link></li>
              <li><Link to="/diagnostics">সকল ডায়াগনস্টিক সেবা</Link></li>
              <li><Link to="/services">২৪/৭ জরুরি, NICU ও মাতৃসেবা</Link></li>
              <li><Link to="/surgery">অপারেশন ও সার্জারি (OT)</Link></li>
              <li><Link to="/physiotherapy-hijama">ফিজিওথেরাপি ও হিজামা</Link></li>
              <li><Link to="/pharmacy">২৪/৭ সার্বক্ষণিক ফার্মেসি</Link></li>
              <li><Link to="/reviews">রোগীদের আসল রিভিউ</Link></li>
              <li><Link to="/pregnancy-calculator">প্রেগন্যান্সি EDD ক্যালকুলেটর ও USG গাইড</Link></li>
              <li><Link to="/pregnancy-care">আল-আফিয়াহ প্রেগন্যান্সি কেয়ার</Link></li>
              <li><Link to="/tests">পরীক্ষার তালিকা ও সার্চ</Link></li>
              <li><Link to="/home-sample-collection">বাসা থেকে হোম স্যাম্পল</Link></li>
              <li><Link to="/symptoms">বাংলা রোগ ও লক্ষণ গাইড</Link></li>
              <li><Link to="/reports">অনলাইন ল্যাব রিপোর্ট</Link></li>
              <li><Link to="/packages">হেলথ চেকআপ প্যাকেজ</Link></li>
              <li><Link to="/blog">হেলথ টিপস ও ক্যাম্প নোটিশ</Link></li>
              <li><Link to="/health-tools">হেলথ ক্যালকুলেটর ও রিপোর্ট চেকার</Link></li>
            </ul>
          </div>

          <div>
            <h4>ডায়াগনস্টিক বিভাগ</h4>
            <ul>
              {list.slice(0, 7).map((s) => (
                <li key={s.slug}>
                  <Link to={`/diagnostics/${s.slug}`}>{s.nameEn}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4>যোগাযোগ ও সময়</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, color: '#cbd5e1' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <MapAddressLink variant="dark" compact iconColor="#38bdf8" style={{ whiteSpace: 'normal', textAlign: 'left', padding: '4px 11px' }}>
                  বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম
                </MapAddressLink>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <PhoneCall size={15} color="#38bdf8" style={{ flexShrink: 0, marginTop: 4 }} />
                <div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>ডাক্তার চেম্বার ও সিরিয়াল</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    <DialButton phone="০১৮৮৬-৭৭৬৫১২" variant="dark" compact />
                    <DialButton phone="০১৮৮৬-৭৭৬৫১৩" variant="dark" compact />
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <FlaskConical size={15} color="#38bdf8" style={{ flexShrink: 0, marginTop: 4 }} />
                <div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>রিসিপশন, ডায়াগনস্টিক ও ল্যাব</div>
                  <DialButton phone="০১৮৯৮-৭৯২৩০৫" variant="dark" compact />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={15} color="#38bdf8" style={{ flexShrink: 0 }} />
                <span>২৪/৭ জরুরি বিভাগ ও ডায়াগনস্টিক সহায়তা</span>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                <a
                  href="https://www.facebook.com/profile.php?id=61575751396330"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '6px 14px',
                    borderRadius: 9,
                    border: '1px solid #334155',
                    background: '#1e293b',
                    color: '#ffffff',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  Facebook
                </a>
                <a
                  href="https://www.youtube.com/@AL-AFIYAH-HOSPITAL"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '6px 14px',
                    borderRadius: 9,
                    border: '1px solid #334155',
                    background: '#1e293b',
                    color: '#ffffff',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  YouTube
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Inclusive Chattogram & Nationwide Route Guide Links */}
        <div
          style={{
            marginTop: 28,
            paddingTop: 18,
            borderTop: '1px solid #1e293b',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '6px 8px',
            fontSize: 13.5,
            lineHeight: 1.75,
          }}
        >
          <span style={{ color: '#94a3b8', fontWeight: 700, marginRight: 4 }}>
            নিকটবর্তী এলাকা থেকে যাতায়াত গাইড:
          </span>
          {CHATTOGRAM_LOCAL_AREAS.map((area, idx) => {
            const shortName = area.nameBn.split(' ও ')[0];
            return (
              <span key={area.slug} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {idx > 0 && <span style={{ color: '#94a3b8' }} aria-hidden="true">·</span>}
                <Link
                  to={`/chattogram/${area.slug}`}
                  style={{ color: '#cbd5e1', textDecoration: 'none' }}
                >
                  {shortName}
                </Link>
              </span>
            );
          })}
          <span style={{ color: '#94a3b8' }} aria-hidden="true">·</span>
          <Link
            to="/booking"
            style={{ color: '#5eead4', fontWeight: 700, textDecoration: 'none' }}
          >
            ও সমগ্র চট্টগ্রামসহ সারা বাংলাদেশ
          </Link>
        </div>

        <div
          style={{
            marginTop: 22,
            paddingTop: 18,
            borderTop: '1px solid #1e293b',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: 13.5,
            color: '#94a3b8',
          }}
        >
          <span>© AlafiyahHospital. All rights reserved.</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <Link to="/privacy-policy" style={{ color: '#cbd5e1', textDecoration: 'none' }}>
              Privacy Policy
            </Link>
            <Link to="/data-deletion" style={{ color: '#cbd5e1', textDecoration: 'none' }}>
              Data Deletion
            </Link>
            <span>রুটিন পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায় প্রদান করা হয়</span>
          </div>
        </div>
        </div>
      </div>
    </footer>
  );
}

export default function DiagnosticLayout({ children, hideMobileBottomNav = false }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [catalog, setCatalog] = useState(() => resolveDiagnosticCatalog());
  const megaRef = useRef(null);

  const isGuest = !user;
  const role = String(user?.role || '').toLowerCase();
  const isStaff = !isGuest && ['super-admin', 'super_admin', 'admin', 'sub-admin', 'editor', 'moderator', 'receptionist'].includes(role);
  const isDoctor = !isGuest && !isStaff && (role === 'doctor' || user?.designation === 'Doctor');

  useEffect(() => {
    getDiagnosticSettings()
      .then((cfg) => setCatalog(resolveDiagnosticCatalog(cfg)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const isDiagActive = pathname.startsWith('/diagnostics');
  const navServices = catalog.visibleServices.length > 0 ? catalog.visibleServices : DIAGNOSTIC_SERVICES;

  return (
    <div className="af-shell">
      {/* Solid Medical Teal Utility Ribbon (#0D7C73) */}
      <div className="af-ribbon no-print" data-html2canvas-ignore="true">
        <div className="af-ribbon-inner">
          <div className="af-ribbon-group">
            <span className="af-ribbon-item">
              <span>জরুরি হটলাইন:</span>
              <DialButton phone="০১৮৮৬-৭৭৬৫১২" variant="ribbon" compact />
              <DialButton phone="০১৮৮৬-৭৭৬৫১৩" variant="ribbon" compact />
            </span>
            <span className="af-ribbon-item af-ribbon-lab">
              <Clock size={13} color="#A7F3D0" /> ২৪/৭ জরুরি ও NICU সেবা
            </span>
          </div>
          <span className="af-ribbon-item">
            <MapAddressLink variant="ribbon" compact>
              বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম
            </MapAddressLink>
          </span>
        </div>
      </div>

      {/* Modern Sticky Pill Header */}
      <header className="af-header no-print" data-html2canvas-ignore="true">
        <div className="af-header-inner">
          <Link to="/" className="af-brand" aria-label="আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার">
            <img
              src="/logo-horizontal-light.webp"
              alt="আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার"
              className="af-brand-wordmark"
              width="155"
              height="40"
              decoding="async"
            />
          </Link>

          <nav className="af-nav-pill" aria-label="প্রধান নেভিগেশন">
            <Link to="/" className={`af-nav-link ${pathname === '/' ? 'active' : ''}`}>
              হোম
            </Link>
            <Link
              to="/all-doctors"
              className={`af-nav-link ${
                pathname === '/all-doctors' ||
                pathname.startsWith('/department/') ||
                pathname.startsWith('/dr/')
                  ? 'active'
                  : ''
              }`}
            >
              সকল ডাক্তার
            </Link>

            {/* Categorized Mega-Menu */}
            <div ref={megaRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className={`af-nav-link ${isDiagActive || megaOpen ? 'active' : ''}`}
                onClick={() => setMegaOpen((o) => !o)}
                aria-expanded={megaOpen}
              >
                ডায়াগনস্টিক সেবা <ChevronDown size={15} />
              </button>

              {megaOpen && (
                <div className="af-mega">
                  <div className="af-mega-grid">
                    {navServices.map((svc) => (
                      <Link
                        key={svc.slug}
                        to={`/diagnostics/${svc.slug}`}
                        className="af-mega-item"
                        onClick={() => setMegaOpen(false)}
                      >
                        <div
                          className="af-mega-icon"
                          style={{ background: `${svc.color}15`, color: svc.color }}
                        >
                          <ServiceIcon name={svc.icon} size={17} color={svc.color} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }}>
                            {svc.nameEn}
                          </div>
                          <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                            {svc.nameBn}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {/* Mega-Menu Quick Highlight Card */}
                  <div className="af-mega-side">
                    <div>
                      <span
                        style={{
                          display: 'inline-block',
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: '#0f766e',
                          background: '#ffffff',
                          padding: '3px 10px',
                          borderRadius: 999,
                          marginBottom: 10,
                        }}
                      >
                        দ্রুত সেবা
                      </span>
                      <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', lineHeight: 1.35, marginBottom: 8 }}>
                        {catalog.settings.reportBannerTitle || 'রুটিন রিপোর্ট একই দিনে রাত ৮টায়'}
                      </div>
                      <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.6 }}>
                        বাসা থেকে স্যাম্পল কালেকশন অথবা ২,০০০+ পরীক্ষার পূর্ণাঙ্গ তালিকা এক ক্লিকে দেখুন।
                      </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <Link
                        to="/diagnostics"
                        className="af-btn-primary"
                        onClick={() => setMegaOpen(false)}
                        style={{ width: '100%', padding: '9px 12px', fontSize: 13.5 }}
                      >
                        সকল ১৪টি সেবা <ArrowRight size={14} />
                      </Link>
                      <Link
                        to="/tests"
                        className="af-btn-outline"
                        onClick={() => setMegaOpen(false)}
                        style={{ width: '100%', padding: '8px 12px', fontSize: 13.5 }}
                      >
                        ২,০০০+ পরীক্ষার তালিকা
                      </Link>
                      <Link
                        to="/packages"
                        style={{
                          textAlign: 'center',
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#0d9488',
                          textDecoration: 'none',
                          paddingTop: 4,
                        }}
                        onClick={() => setMegaOpen(false)}
                      >
                        হেলথ চেকআপ প্যাকেজ →
                      </Link>
                      <Link
                        to="/home-sample-collection"
                        style={{
                          textAlign: 'center',
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#0D7C73',
                          textDecoration: 'none',
                          paddingTop: 4,
                        }}
                        onClick={() => setMegaOpen(false)}
                      >
                        বাসা থেকে হোম স্যাম্পল →
                      </Link>
                      <Link
                        to="/surgery"
                        style={{
                          textAlign: 'center',
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#12366A',
                          textDecoration: 'none',
                        }}
                        onClick={() => setMegaOpen(false)}
                      >
                        অপারেশন ও সার্জারি (OT) →
                      </Link>
                      <Link
                        to="/physiotherapy-hijama"
                        style={{
                          textAlign: 'center',
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#0D7C73',
                          textDecoration: 'none',
                        }}
                        onClick={() => setMegaOpen(false)}
                      >
                        ফিজিওথেরাপি ও হিজামা →
                      </Link>
                      <Link
                        to="/pharmacy"
                        style={{
                          textAlign: 'center',
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#DC2626',
                          textDecoration: 'none',
                        }}
                        onClick={() => setMegaOpen(false)}
                      >
                        ২৪/৭ ফার্মেসি →
                      </Link>
                      <Link
                        to="/reviews"
                        style={{
                          textAlign: 'center',
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#B45309',
                          textDecoration: 'none',
                        }}
                        onClick={() => setMegaOpen(false)}
                      >
                        রোগীদের রিভিউ গ্যালারি →
                      </Link>
                      <Link
                        to="/pregnancy-care"
                        style={{
                          textAlign: 'center',
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#B8256E',
                          textDecoration: 'none',
                        }}
                        onClick={() => setMegaOpen(false)}
                      >
                        প্রেগন্যান্সি কেয়ার অ্যাপ →
                      </Link>
                      <Link
                        to="/symptoms"
                        style={{
                          textAlign: 'center',
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#12366A',
                          textDecoration: 'none',
                        }}
                        onClick={() => setMegaOpen(false)}
                      >
                        রোগ ও লক্ষণ গাইড →
                      </Link>
                      <Link
                        to="/health-tools"
                        style={{
                          textAlign: 'center',
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#b8256e',
                          textDecoration: 'none',
                        }}
                        onClick={() => setMegaOpen(false)}
                      >
                        হেলথ ক্যালকুলেটর ও রিপোর্ট চেকার →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link to="/tests" className={`af-nav-link ${pathname === '/tests' ? 'active' : ''}`}>
              পরীক্ষার তালিকা
            </Link>
            <Link to="/reports" className={`af-nav-link ${pathname === '/reports' ? 'active' : ''}`}>
              অনলাইন রিপোর্ট
            </Link>
            <Link to="/packages" className={`af-nav-link ${pathname === '/packages' ? 'active' : ''}`}>
              হেলথ প্যাকেজ
            </Link>
            <Link to="/blog" className={`af-nav-link ${pathname.startsWith('/blog') ? 'active' : ''}`}>
              হেলথ টিপস
            </Link>
            <Link to="/reviews" className={`af-nav-link ${pathname === '/reviews' ? 'active' : ''}`}>
              রিভিউ
            </Link>
          </nav>

          <div className="af-header-right">
            <a href="tel:01886776512" className="af-desktop-phone-pill" title="সরাসরি কল করুন">
              <PhoneCall size={14} />
              <span>০১৮৮৬-৭৭৬৫১২</span>
            </a>

            <button
              type="button"
              className="af-btn-primary"
              onClick={() => navigate('/booking')}
            >
              <CalendarPlus size={16} /> সিরিয়াল নিন
            </button>

            {isGuest ? (
              <button
                type="button"
                className="af-btn-outline af-desktop-auth-btn"
                onClick={() => navigate('/login')}
                style={{ padding: '9px 13px', fontSize: 13.5 }}
              >
                <LogIn size={15} /> লগইন
              </button>
            ) : isStaff ? (
              <>
                <button
                  type="button"
                  className="af-btn-outline af-desktop-auth-btn"
                  onClick={() => navigate('/dashboard')}
                  style={{ padding: '9px 13px', fontSize: 13.5 }}
                >
                  <Shield size={15} color="#d3f498" /> ড্যাশবোর্ড
                </button>
                <button
                  type="button"
                  className="af-btn-outline af-desktop-auth-btn"
                  onClick={async () => {
                    await logout();
                    navigate('/');
                  }}
                  title="লগআউট"
                  style={{ padding: '9px 10px', color: '#fecaca', borderColor: 'rgba(248,113,113,0.45)', background: 'rgba(239,68,68,0.18)' }}
                >
                  <LogOut size={15} />
                </button>
              </>
            ) : isDoctor ? (
              <button
                type="button"
                className="af-btn-outline af-desktop-auth-btn"
                onClick={() => navigate('/doctor')}
                style={{ padding: '9px 13px', fontSize: 13.5 }}
              >
                <LayoutDashboard size={15} color="#d3f498" /> ড্যাশবোর্ড
              </button>
            ) : (
              <button
                type="button"
                className="af-btn-outline af-desktop-auth-btn"
                onClick={() => navigate('/my-bookings')}
                style={{ padding: '9px 13px', fontSize: 13.5 }}
              >
                <Ticket size={15} color="#d3f498" /> আমার সিরিয়াল
              </button>
            )}

            <a href="tel:01886776512" className="af-mobile-call-pill" aria-label="হটলাইন কল করুন">
              <PhoneCall size={14} /> কল করুন
            </a>

            {/* Mobile Right Role Icon: Guest -> Login, Patient/Doctor -> Profile, Staff/Admin -> Bell */}
            {isGuest ? (
              <button
                type="button"
                className="af-mobile-auth-icon-btn"
                onClick={() => navigate('/login')}
                title="লগইন করুন"
                aria-label="লগইন করুন"
              >
                <LogIn size={17} />
              </button>
            ) : !isStaff ? (
              <button
                type="button"
                className="af-mobile-auth-icon-btn is-profile"
                onClick={() => navigate(isDoctor ? '/doctor' : '/my-bookings')}
                title={isDoctor ? 'ডাক্তার প্রোফাইল ও ড্যাশবোর্ড' : 'আমার প্রোফাইল ও সিরিয়াল'}
                aria-label={isDoctor ? 'ডাক্তার প্রোফাইল' : 'আমার প্রোফাইল'}
              >
                <User size={17} />
              </button>
            ) : null}

            {!isGuest && (
              <div className={isStaff ? 'af-header-bell-slot' : 'af-header-bell-slot af-desktop-only-bell'}>
                <NotificationBell />
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Native Mobile App 5-Tab Bottom Bar */}
      {!hideMobileBottomNav && (
        <nav className="af-mobile-bottom-nav no-print" data-html2canvas-ignore="true" aria-label="মোবাইল অ্যাপ নেভিগেশন">
          <Link to="/" className={`af-mnav-tab ${pathname === '/' ? 'active' : ''}`}>
            <CalendarCheck size={20} />
            <span>আজকের</span>
          </Link>

          <Link to="/all-doctors" className={`af-mnav-tab ${pathname === '/all-doctors' ? 'active' : ''}`}>
            <Users size={20} />
            <span>ডাক্তার</span>
          </Link>

          <div className="af-mnav-center-wrap">
            <Link to="/booking" className="af-mnav-center-fab" aria-label="সিরিয়াল নিন">
              <CalendarPlus size={22} />
            </Link>
            <span className="af-mnav-center-lbl">সিরিয়াল</span>
          </div>

          <Link
            to="/diagnostics"
            className={`af-mnav-tab ${
              pathname.startsWith('/diagnostics') || pathname === '/tests' || pathname === '/packages'
                ? 'active'
                : ''
            }`}
          >
            <FlaskConical size={20} />
            <span>টেস্ট</span>
          </Link>

          <button
            type="button"
            className={`af-mnav-tab ${mobileMenuOpen ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-expanded={mobileMenuOpen}
          >
            <Menu size={20} />
            <span>মেনু</span>
          </button>
        </nav>
      )}

      {/* Unified Full Slide-Up Menu Sheet (Includes All Options + Login/Staff/Account) */}
      <FullMenuSheet isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Main Content */}
      <main style={{ flex: 1 }}>{children}</main>

      {/* Clean Minimalist Slate Footer */}
      <SiteFooter services={navServices} />
    </div>
  );
}

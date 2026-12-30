// src/doctor-panel-builder.jsx
// ==================================================
// 🏥 Doctor Panel Builder — Full File (Fixed)
// ==================================================
import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom';

// Lightweight Firestore REST JSON value decoder (consumes index.html zero-waterfall prefetch)
function fromFsVal(v) {
  if (!v || typeof v !== 'object') return undefined;
  if ('stringValue' in v) return v.stringValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFsVal);
  if ('mapValue' in v) {
    const out = {};
    const fields = v.mapValue.fields || {};
    for (const k of Object.keys(fields)) out[k] = fromFsVal(fields[k]);
    return out;
  }
  return undefined;
}
function parseFsRestDoc(docObj) {
  if (!docObj || !docObj.fields) return null;
  const id = String(docObj.name || '').split('/').pop() || '';
  const data = { id };
  for (const k of Object.keys(docObj.fields)) {
    data[k] = fromFsVal(docObj.fields[k]);
  }
  return data;
}
import { AppShellSkeleton } from './components/ui/SkeletonScreens';
import {
  Plus, Ear, Trash2, Pencil, Printer, X, ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  MapPin, Globe, Phone, Loader2, Stethoscope, Scissors, Heart, Baby, Bone,
  Syringe, Pill, Activity, Brain, Eye, Utensils, Smile, Sparkles, User,
  Droplet, Thermometer, LogOut, CheckCircle, XCircle, RefreshCw, Link as LinkIcon,
  Copy, QrCode, Check, Camera, Upload, Ticket, Ban, CalendarX2,
} from 'lucide-react';
import {
  db, doc, getDoc, setDoc, getDocs, collection, deleteDoc, updateDoc,
  query, where, writeBatch, trackEvent,
} from './firebase';
import NotificationBell from './components/NotificationBell';
import { useHospital } from './context/HospitalContext';
import { useAuth } from './context/AuthContext';
import { usePermission } from './context/PermissionContext';
import { getAuthHeaders } from './utils/authHeader';
import SmartImageUploader from './components/admin/SmartImageUploader';
import {
  WEEKDAYS_BN,
  WEEKDAY_SHORT_BN,
  normalizeSlotDays,
  formatSlotLabel,
  formatTimeRangeBn,
} from './utils/timeSlots';
// ✅ Lazy load with stale-chunk auto-recovery (prevents 404 crash right after a Vercel deploy)
const lazyWithRetry = (importer) =>
  lazy(() =>
    importer().catch((err) => {
      if (typeof window !== 'undefined') {
        try {
          const key = 'alafiyah_chunk_reload_ts';
          const last = Number(window.sessionStorage.getItem(key) || 0);
          if (Date.now() - last > 15000) {
            window.sessionStorage.setItem(key, String(Date.now()));
            window.location.reload();
            return new Promise(() => {});
          }
        } catch {
          // fall through
        }
      }
      throw err;
    })
  );

const BookingSystem = lazyWithRetry(() => import('./BookingSystem'));
const AdminDashboard = lazyWithRetry(() => import('./components/AdminDashboard'));
const AuthPage = lazyWithRetry(() => import('./components/AuthPage'));
const DoctorOverrideModal = lazy(() => import('./components/admin/DoctorOverrideModal'));
const NotFoundPage = lazy(() => import('./components/NotFoundPage'));
const MoUClientManager = lazy(() => import('./components/admin/MoUClientManager'));
const HomeLatestBlogSection = lazyWithRetry(() => import('./components/HomeLatestBlogSection'));

// ✅ DPB modules
import { DPB_CSS } from './dpb/dpb.css.js';
import Header from './dpb/Header';
import { getDepartmentIcon, getDepartmentPsychologyTheme, MedicalKitIcon } from './dpb/DepartmentIcons';
import DoctorEntry from './dpb/DoctorEntry';
import { EmergencyQuickStrip } from './components/HospitalServicesShowcase';
import {
  uid,
  buildBookingUrl,
  html2canvasIgnoreElements,
  distributeDepartmentsWithMetrics,
  getPosterDensityClass,
  getOrderedDepartments,
  validateTimeFormat,
  standardizeTime,
  timeToMinutes,
  makeDoctor,
  makeDepartment,
} from './dpb/utils';
import {
  DAY_NAMES,
  titleForName,
  ICONS,
  ICON_KEYS,
  COLOR_THEMES,
  RESTRICTED_ROLES,
  DEFAULT_FOOTER,
  DEFAULT_BRANDING,
} from './dpb/constants';

// ✅ Chamber OFF + Custom Time + one-time doctor services
import {
  subscribeToDateOverrides,
  subscribeToOneTimeDoctors,
} from './services/doctorOverrideService';

import SmartSymptomSearch from './components/SmartSymptomSearch';
import { SiteFooter } from './components/diagnostics/DiagnosticLayout';

// ==================================================
// ✅ CSS
// ==================================================
const CSS = DPB_CSS;

// ==================================================
// ✅ BD timezone helper
// ==================================================
const getBDTodayString = () => {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const bd = new Date(utc + 6 * 60 * 60000);
  return `${bd.getFullYear()}-${String(bd.getMonth() + 1).padStart(2, '0')}-${String(
    bd.getDate()
  ).padStart(2, '0')}`;
};

// ==================================================
// ✅ Save Indicator
// ==================================================
function SaveIndicator({ status }) {
  if (status === 'idle') return null;
  const text =
    status === 'saving'
      ? 'সংরক্ষণ হচ্ছে...'
      : status === 'saved'
      ? '✓ সংরক্ষিত হয়েছে'
      : 'সংরক্ষণ ব্যর্থ হয়েছে';
  return <span className="save-indicator">{text}</span>;
}

// ==================================================
// ✅ Admin Panel — Full User Management
// ==================================================
function AdminPanel({ users, onApprove, onSetRole, onDeleteUser, viewerIsSuperAdmin = false }) {
  const [searchTerm, setSearchTerm] = React.useState('');

  const visibleUsers = React.useMemo(
    () =>
      viewerIsSuperAdmin
        ? users
        : (users || []).filter((u) => u.role !== 'super-admin' && u.role !== 'super_admin'),
    [users, viewerIsSuperAdmin]
  );

  const filteredUsers = React.useMemo(() => {
    if (!searchTerm.trim()) return visibleUsers;
    const term = searchTerm.toLowerCase().trim();
    return visibleUsers.filter(
      (u) =>
        (u.name || '').toLowerCase().includes(term) ||
        (u.email || '').toLowerCase().includes(term) ||
        (u.designation || '').toLowerCase().includes(term) ||
        (u.role || '').toLowerCase().includes(term) ||
        (u.id || '').toLowerCase().includes(term)
    );
  }, [visibleUsers, searchTerm]);

  return (
    <div className="edit-panel content-fade-in" style={{ padding: '20px' }}>
      <section className="panel-section">
        <div className="section-header">
          <label>ইউজার ম্যানেজমেন্ট</label>
          <span
            style={{
              background: '#eff6ff', color: '#1c5fa8',
              padding: '4px 12px', borderRadius: '20px',
              fontSize: '12px', fontWeight: '700',
            }}
          >
            মোট: {visibleUsers.length} জন
          </span>
        </div>
        <div className="section-hint">
          রেজিস্ট্রেশন করা ইউজারদের এপ্রুভ, রোল সেট ও ডিলিট করুন।
        </div>

        <div
          style={{
            display: 'flex', alignItems: 'center', background: '#f1f5f9',
            borderRadius: '8px', padding: '4px 12px', marginBottom: '16px',
            maxWidth: '420px', marginTop: '10px',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="নাম / ইমেইল / রোল / ডেসিগনেশন সার্চ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              border: 'none', background: 'transparent', outline: 'none',
              padding: '8px 10px', fontSize: '13.5px', width: '100%',
              fontFamily: 'inherit',
            }}
          />
        </div>

        {users.length === 0 ? (
          <div className="empty-state">এখনো কোনো ইউজার রেজিস্ট্রেশন করে নি।</div>
        ) : filteredUsers.length === 0 ? (
          <div className="empty-state">&quot;{searchTerm}&quot; এর সাথে মিলে এমন কোনো ইউজার নেই।</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '900px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e6ee', textAlign: 'left', background: '#f8fafc', color: '#475569', fontSize: '12.5px' }}>
                  <th style={{ padding: '12px 10px' }}>নাম</th>
                  <th style={{ padding: '12px 10px' }}>ইমেইল</th>
                  <th style={{ padding: '12px 10px' }}>ডেসিগনেশন</th>
                  <th style={{ padding: '12px 10px' }}>রোল</th>
                  <th style={{ padding: '12px 10px' }}>স্ট্যাটাস</th>
                  <th style={{ padding: '12px 10px' }}>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid #eef1f7', fontSize: '13.5px' }}>
                    <td style={{ padding: '12px 10px', fontWeight: '600', color: '#1e293b' }}>
                      {u.name || u.displayName || 'নাম নেই'}
                    </td>
                    <td style={{ padding: '12px 10px', color: '#475569', fontSize: '12.5px' }}>
                      {u.email ? (
                        <a href={`mailto:${u.email}`} style={{ color: '#1c5fa8', textDecoration: 'none' }}>
                          {u.email}
                        </a>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: '12px 10px', color: '#64748b', fontSize: '12.5px' }}>
                      {u.designation || <span style={{ color: '#cbd5e1' }}>—</span>}
                    </td>
                    <td style={{ padding: '12px 10px' }}>
                      <select
                        value={u.role || 'pending'}
                        onChange={(e) => onSetRole(u.id, e.target.value)}
                        style={{
                          padding: '6px 10px', borderRadius: '8px',
                          border: '1px solid #e2e6ee', fontSize: '13px',
                          background: '#fff', fontFamily: 'inherit', cursor: 'pointer',
                        }}
                      >
                        <option value="pending">পেন্ডিং</option>
                        {viewerIsSuperAdmin && (
                          <option value="super-admin">👑 সুপার অ্যাডমিন (Hidden)</option>
                        )}
                        <option value="admin">অ্যাডমিন</option>
                        <option value="sub-admin">সাব-অ্যাডমিন</option>
                        <option value="editor">এডিটর</option>
                        <option value="receptionist">রিসিপশনিস্ট</option>
                        <option value="moderator">মডারেটর</option>
                        <option value="viewer">ভিউয়ার</option>
                        <option value="doctor">ডাক্তার</option>
                        <option value="patient">রোগী</option>
                      </select>
                    </td>
                    <td style={{ padding: '12px 10px' }}>
                      {u.approved ? (
                        <span style={{ color: '#166534', fontWeight: '700', background: '#dcfce7', padding: '3px 10px', borderRadius: '20px', fontSize: '11.5px' }}>
                          এপ্রুভড
                        </span>
                      ) : (
                        <span style={{ color: '#991b1b', fontWeight: '700', background: '#fee2e2', padding: '3px 10px', borderRadius: '20px', fontSize: '11.5px' }}>
                          পেন্ডিং
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '12px 10px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {!u.approved && (
                        <button
                          onClick={() => onApprove(u.id)}
                          style={{ padding: '6px 12px', fontSize: '12px', background: '#1c5fa8', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
                        >
                          ✓ এপ্রুভ
                        </button>
                      )}
                      <button
                        onClick={() => {
                          if (window.confirm(`"${u.name || 'ইউজার'}"-কে ডিলিট করতে চান?`)) onDeleteUser(u.id);
                        }}
                        style={{ padding: '6px 12px', fontSize: '12px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}
                      >
                        🗑 ডিলিট
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

// ==================================================
// ✅ Doctor Link Modal
// ==================================================
function DoctorLinkModal({ doctor, onClose }) {
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [linkMode, setLinkMode] = useState('qr');

  const linkUrl = buildBookingUrl(
    doctor.id,
    doctor.nameEn || doctor.name || '',
    linkMode === 'qr' ? 'qr' : 'direct'
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (!linkUrl) return;
    let active = true;
    import('qrcode')
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(linkUrl, { width: 300, margin: 2, color: { dark: '#1c5fa8', light: '#ffffff' } })
      )
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => console.error('QR error:', err));
    return () => {
      active = false;
    };
  }, [linkUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(linkUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      const input = document.createElement('input');
      input.value = linkUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.download = `qr-${doctor.nameEn || doctor.name || 'doctor'}-${linkMode}.png`;
    link.href = qrDataUrl;
    link.click();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px' }}>
        <div className="modal-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <LinkIcon size={18} color="#0891b2" />
            ডাক্তারের বুকিং লিংক
          </h3>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <div style={{ width: '90px', height: '90px', borderRadius: '50%', overflow: 'hidden', margin: '0 auto 12px', border: '3px solid #e2e6ee', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {doctor.imageUrl ? (
                <img src={doctor.imageUrl} alt={doctor.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <User size={40} color="#94a3b8" />
              )}
            </div>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#1c5fa8', marginBottom: '4px' }}>
              {doctor.name}
            </div>
            {doctor.nameEn && (
              <div style={{ fontSize: '13px', color: '#64748b', fontStyle: 'italic' }}>{doctor.nameEn}</div>
            )}
            {doctor.specialty && (
              <div style={{ fontSize: '13px', color: '#9c2a7e', marginTop: '4px', fontWeight: '600' }}>{doctor.specialty}</div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '6px', background: '#f1f5f9', padding: '4px', borderRadius: '10px', marginBottom: '14px' }}>
            <button
              type="button"
              onClick={() => setLinkMode('qr')}
              style={{
                flex: 1, padding: '8px 12px', border: 'none', borderRadius: '8px',
                background: linkMode === 'qr' ? '#1c5fa8' : 'transparent',
                color: linkMode === 'qr' ? '#fff' : '#475569',
                fontSize: '13px', fontWeight: '700', cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              📱 QR Code (Offline)
            </button>
            <button
              type="button"
              onClick={() => setLinkMode('direct')}
              style={{
                flex: 1, padding: '8px 12px', border: 'none', borderRadius: '8px',
                background: linkMode === 'direct' ? '#1c5fa8' : 'transparent',
                color: linkMode === 'direct' ? '#fff' : '#475569',
                fontSize: '13px', fontWeight: '700', cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              🔗 Direct Link (Online)
            </button>
          </div>

          <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>
            📎 বুকিং লিংক {linkMode === 'qr' ? '(QR Scan-এর জন্য)' : '(Direct Share-এর জন্য)'}
          </label>
          <div className="link-modal-input">
            <input type="text" readOnly value={linkUrl} onClick={(e) => e.target.select()} />
            <button onClick={handleCopy} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '12px', flexShrink: 0 }}>
              {copied ? <><Check size={14} /> কপি হয়েছে</> : <><Copy size={14} /> কপি</>}
            </button>
          </div>

          <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '10px', lineHeight: '1.6', background: '#f0fdfa', padding: '10px 12px', borderRadius: '8px', border: '1px solid #99f6e4' }}>
            {linkMode === 'qr' ? (
              <>
                <strong style={{ color: '#0f766e' }}>📱 QR Code Mode:</strong> এই লিংকটি QR code-এ embed করা হবে।
                রোগী QR scan করলে GA4-তে <code style={{ background: '#ccfbf1', padding: '1px 5px', borderRadius: '3px' }}>qr / offline</code> source হিসেবে track হবে।
              </>
            ) : (
              <>
                <strong style={{ color: '#0f766e' }}>🔗 Direct Link Mode:</strong> এই লিংক Facebook/WhatsApp-এ share করুন।
                GA4-তে <code style={{ background: '#ccfbf1', padding: '1px 5px', borderRadius: '3px' }}>website / web_button</code> source হিসেবে track হবে।
              </>
            )}
          </div>

          {qrDataUrl && linkMode === 'qr' && (
            <div className="qr-container">
              <div style={{ fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '10px' }}>
                📱 QR কোড (স্ক্যান করে বুক করুন)
              </div>
              <img src={qrDataUrl} alt="QR Code" />
              <div style={{ marginTop: '12px' }}>
                <button className="btn btn-secondary" onClick={handleDownloadQR} style={{ fontSize: '12.5px' }}>
                  ⬇️ QR ডাউনলোড
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>বন্ধ করুন</button>
        </div>
      </div>
    </div>
  );
}

// ==================================================
// ✅ DoctorRow
// ==================================================
function DoctorRow({
  doc, index, total, checked, onToggleChecked, onEdit, onDelete,
  onMoveUp, onMoveDown, onShowLink, allowDelete = true, showCheckbox = true,
  isOffToday = false, isOneTime = false,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!confirmDelete) return;
    const t = setTimeout(() => setConfirmDelete(false), 3000);
    return () => clearTimeout(t);
  }, [confirmDelete]);

  return (
    <div className="doctor-row" key={doc.id}>
      {showCheckbox && (
        <input
          type="checkbox"
          className="doctor-checkbox"
          checked={checked}
          onChange={onToggleChecked}
          title="প্রিভিউতে দেখাতে টিক দিন"
        />
      )}

      <div className="doctor-thumb">
        {doc.imageUrl ? (
          <img src={doc.imageUrl} alt={doc.name} />
        ) : (
          <span className="placeholder"><User size={22} /></span>
        )}
      </div>

      <div className="doctor-row-info">
        <div className="doctor-row-name" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {doc.name || 'নামহীন ডাক্তার'}
          {isOffToday && (
            <span style={{ background: '#dc2626', color: '#fff', fontSize: 9.5, fontWeight: 700, padding: '2px 8px', borderRadius: 10 }}>
              চেম্বার অফ
            </span>
          )}
          {isOneTime && (
            <span style={{ background: '#1e40af', color: '#fff', fontSize: 9.5, fontWeight: 700, padding: '2px 8px', borderRadius: 10 }}>
              এই দিনে
            </span>
          )}
        </div>
        {doc.specialty ? <div className="doctor-row-specialty">{doc.specialty}</div> : null}
        {doc.timeSlots && doc.timeSlots.length > 0 && (
          <div className="doctor-row-time-slots">
            {doc.timeSlots.map((slot, idx) => (
              <span key={idx} className="doctor-row-time-slot-item">
                ⏱ {formatSlotLabel(slot)}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="doctor-row-actions">
        {onMoveUp && (
          <button className="icon-btn" onClick={onMoveUp} disabled={index === 0} title="উপরে সরান">
            <ChevronUp size={14} />
          </button>
        )}
        {onMoveDown && (
          <button className="icon-btn" onClick={onMoveDown} disabled={index === total - 1} title="নিচে সরান">
            <ChevronDown size={14} />
          </button>
        )}
        {onShowLink && (
          <button className="icon-btn link-btn" onClick={onShowLink} title="বুকিং লিংক দেখান">
            <LinkIcon size={14} />
          </button>
        )}
        <button className="icon-btn" onClick={onEdit} title="সম্পাদনা">
          <Pencil size={14} />
        </button>
        {allowDelete && (
          <button
            className={confirmDelete ? 'icon-btn danger-confirm' : 'icon-btn'}
            onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}
            title="মুছুন"
          >
            {confirmDelete ? 'নিশ্চিত?' : <Trash2 size={14} />}
          </button>
        )}
      </div>
    </div>
  );
}

// ==================================================
// ✅ DepartmentCard
// ==================================================
function DepartmentCard({
  dept, index, total, checkedIds, onEdit, onDelete, onMoveUp, onMoveDown,
  onAddDoctor, onEditDoctor, onDeleteDoctor, onMoveDoctorUp, onMoveDoctorDown,
  onToggleDoctorChecked, onToggleAllChecked, onShowDoctorLink,
  allowDeptDelete = true, allowDoctorDelete = true, showCheckbox = true,
  showSelectAll = true, offDoctorIds = new Set(),
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!confirmDelete) return;
    const t = setTimeout(() => setConfirmDelete(false), 3000);
    return () => clearTimeout(t);
  }, [confirmDelete]);

  const Icon = ICONS[dept.icon] || ICONS.Stethoscope;
  const deptDoctorIds = dept.doctors?.map((doc) => doc.id) || [];
  const allChecked = deptDoctorIds.length > 0 && deptDoctorIds.every((id) => checkedIds.has(id));

  return (
    <div className="dept-card" style={{ borderLeftColor: dept.color }} key={dept.id}>
      <div className="dept-card-header">
        <div className="dept-card-title">
          <span className="dept-card-icon" style={{ background: dept.color }}>
            <Icon size={15} color="#fff" />
          </span>
          <strong>{dept.name || 'নামহীন বিভাগ'}</strong>
          <span className="dept-doctor-count">{dept.doctors?.length || 0} জন ডাক্তার</span>
          {showSelectAll && dept.doctors?.length > 0 && (
            <button className="dept-toggle-btn" onClick={onToggleAllChecked}>
              {allChecked ? 'সব বাদ দিন' : 'সব বাছুন'}
            </button>
          )}
        </div>

        <div className="dept-card-actions">
          {onMoveUp && (
            <button className="icon-btn" onClick={onMoveUp} disabled={index === 0} title="উপরে সরান">
              <ChevronUp size={16} />
            </button>
          )}
          {onMoveDown && (
            <button className="icon-btn" onClick={onMoveDown} disabled={index === total - 1} title="নিচে সরান">
              <ChevronDown size={16} />
            </button>
          )}
          <button className="icon-btn" onClick={onEdit} title="সম্পাদনা">
            <Pencil size={16} />
          </button>
          {allowDeptDelete && (
            <button
              className={confirmDelete ? 'icon-btn danger-confirm' : 'icon-btn'}
              onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}
              title="মুছুন"
            >
              {confirmDelete ? 'নিশ্চিত?' : <Trash2 size={16} />}
            </button>
          )}
        </div>
      </div>

      <div className="doctor-mini-list">
        {dept.doctors?.map((doc, di) => (
          <DoctorRow
            key={doc.id}
            doc={doc}
            index={di}
            total={dept.doctors?.length || 0}
            checked={checkedIds.has(doc.id)}
            onToggleChecked={() => onToggleDoctorChecked(doc.id)}
            onEdit={() => onEditDoctor(doc)}
            onDelete={() => onDeleteDoctor(doc.id)}
            onMoveUp={() => onMoveDoctorUp(doc.id)}
            onMoveDown={() => onMoveDoctorDown(doc.id)}
            onShowLink={onShowDoctorLink ? () => onShowDoctorLink(doc) : null}
            allowDelete={allowDoctorDelete}
            showCheckbox={showCheckbox}
            isOffToday={offDoctorIds.has(doc.id)}
          />
        ))}
        {allowDoctorDelete && (
          <button className="add-doctor-btn" onClick={onAddDoctor}>
            <Plus size={14} /> ডাক্তার যোগ করুন
          </button>
        )}
      </div>
    </div>
  );
}

// ==================================================
// ✅ DepartmentModal
// ==================================================
function DepartmentModal({ initial, onSave, onClose }) {
  const [name, setName] = useState(initial ? initial.name : '');
  const [icon, setIcon] = useState(initial ? initial.icon : 'Stethoscope');
  const [color, setColor] = useState(initial ? initial.color : COLOR_THEMES[0]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({ name: name.trim(), icon, color });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{initial ? 'বিভাগ সম্পাদনা করুন' : 'নতুন বিভাগ যোগ করুন'}</h3>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <label>বিভাগের নাম</label>
          <input className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমনঃ মেডিসিন বিভাগ" />

          <label>আইকন বেছে নিন</label>
          <div className="icon-grid">
            {ICON_KEYS.map((key) => {
              const IconComp = ICONS[key];
              const selected = icon === key;
              return (
                <button
                  key={key}
                  className={selected ? 'icon-choice selected' : 'icon-choice'}
                  style={selected ? { borderColor: color, background: color } : {}}
                  onClick={() => setIcon(key)}
                  title={key}
                >
                  <IconComp size={17} color={selected ? '#fff' : '#555'} />
                </button>
              );
            })}
          </div>

          <label>রঙ বেছে নিন</label>
          <div className="color-grid">
            {COLOR_THEMES.map((c) => (
              <button
                key={c}
                className={color === c ? 'color-choice selected' : 'color-choice'}
                style={{ background: c }}
                onClick={() => setColor(c)}
                title={c}
              />
            ))}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>বাতিল</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={!name.trim()}>সংরক্ষণ করুন</button>
        </div>
      </div>
    </div>
  );
}

// ==================================================
// ✅ DoctorModal
// ==================================================
function DoctorModal({ initial, onSave, onClose }) {
  const [name, setName] = useState(initial ? initial.name : '');
  const [nameEn, setNameEn] = useState(initial ? initial.nameEn || '' : '');
  const [quals, setQuals] = useState(initial ? initial.quals : '');
  const [specialty, setSpecialty] = useState(initial ? initial.specialty : '');
  const [workplace, setWorkplace] = useState(initial ? initial.workplace : '');
  const [visitFee, setVisitFee] = useState(initial ? initial.visitFee || '' : '');
  const [followUpFee, setFollowUpFee] = useState(initial ? initial.followUpFee || '' : '');
  const [timeSlots, setTimeSlots] = useState(
    initial?.timeSlots && initial.timeSlots.length > 0
      ? initial.timeSlots.map((s) => ({
          start: s.start || '09:00 AM',
          end: s.end || '11:00 AM',
          days: normalizeSlotDays(s.days),
        }))
      : [{ start: '09:00 AM', end: '11:00 AM', days: [] }]
  );
  const [slotErrors, setSlotErrors] = useState({});

  const [imageUrl, setImageUrl] = useState(initial?.imageUrl || '');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleAddSlot = () =>
    setTimeSlots([...timeSlots, { start: '09:00 AM', end: '11:00 AM', days: [] }]);

  const handleToggleSlotDay = (index, day) => {
    setTimeSlots((prev) =>
      prev.map((slot, i) => {
        if (i !== index) return slot;
        const current = normalizeSlotDays(slot.days);
        const next = current.includes(day)
          ? current.filter((d) => d !== day)
          : normalizeSlotDays([...current, day]);
        return { ...slot, days: next };
      })
    );
  };

  const handleClearSlotDays = (index) => {
    setTimeSlots((prev) =>
      prev.map((slot, i) => (i === index ? { ...slot, days: [] } : slot))
    );
  };

  const handleRemoveSlot = (index) => {
    if (timeSlots.length <= 1) {
      alert('কমপক্ষে একটি সময় স্লট থাকতে হবে!');
      return;
    }
    const newSlots = timeSlots.filter((_, i) => i !== index);
    setTimeSlots(newSlots);
    const newErrors = { ...slotErrors };
    delete newErrors[`${index}-start`];
    delete newErrors[`${index}-end`];
    setSlotErrors(newErrors);
  };

  const handleSlotChange = (index, field, value) => {
    const updated = timeSlots.map((slot, i) => (i === index ? { ...slot, [field]: value } : slot));
    setTimeSlots(updated);
    const errorKey = `${index}-${field}`;
    const newErrors = { ...slotErrors };
    if (value.trim() && !validateTimeFormat(value)) {
      newErrors[errorKey] = 'ফরম্যাট: 09:00 AM বা 11:30 PM';
    } else {
      delete newErrors[errorKey];
    }
    setSlotErrors(newErrors);
  };

  const handleSlotBlur = (index, field) => {
    const value = timeSlots[index][field];
    if (value.trim() && validateTimeFormat(value)) {
      const standardized = standardizeTime(value);
      const updated = timeSlots.map((slot, i) => (i === index ? { ...slot, [field]: standardized } : slot));
      setTimeSlots(updated);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      alert('ডাক্তারের নাম লিখুন!');
      return;
    }

    const errors = {};
    let hasError = false;

    timeSlots.forEach((slot, i) => {
      if (!slot.start || !slot.start.trim()) {
        errors[`${i}-start`] = 'শুরুর সময় লিখুন';
        hasError = true;
      } else if (!validateTimeFormat(slot.start)) {
        errors[`${i}-start`] = 'ফরম্যাট: 09:00 AM বা 11:30 PM';
        hasError = true;
      }

      if (!slot.end || !slot.end.trim()) {
        errors[`${i}-end`] = 'শেষ সময় লিখুন';
        hasError = true;
      } else if (!validateTimeFormat(slot.end)) {
        errors[`${i}-end`] = 'ফরম্যাট: 09:00 AM বা 11:30 PM';
        hasError = true;
      }

      if (slot.start && slot.end && validateTimeFormat(slot.start) && validateTimeFormat(slot.end)) {
        const startMin = timeToMinutes(slot.start);
        const endMin = timeToMinutes(slot.end);
        if (startMin !== null && endMin !== null && startMin >= endMin) {
          errors[`${i}-end`] = 'শেষ সময় অবশ্যই শুরুর সময়ের পরে হতে হবে';
          hasError = true;
        }
      }
    });

    if (hasError) {
      setSlotErrors(errors);
      alert('সময় স্লটে ত্রুটি আছে। অনুগ্রহ করে ঠিক করুন।');
      return;
    }

    const cleanedSlots = timeSlots.map((slot) => {
      const days = normalizeSlotDays(slot.days);
      return {
        start: standardizeTime(slot.start),
        end: standardizeTime(slot.end),
        ...(days.length > 0 ? { days } : {}),
      };
    });

    onSave({
      name: name.trim(),
      nameEn: nameEn.trim(),
      quals,
      specialty,
      workplace,
      visitFee: String(visitFee || '').trim(),
      followUpFee: String(followUpFee || '').trim(),
      timeSlots: cleanedSlots,
      imageUrl: String(imageUrl || '').trim(),
    });
  };

  const inputBaseStyle = {
    padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: '8px',
    fontSize: '14px', fontFamily: 'inherit', outline: 'none', width: '100%',
    textAlign: 'center', fontWeight: '600', letterSpacing: '0.5px', background: '#fff',
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{initial ? 'ডাক্তারের তথ্য সম্পাদনা' : 'নতুন ডাক্তার যোগ করুন'}</h3>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="modal-body">
          <div style={{ marginBottom: '16px' }}>
            <SmartImageUploader
              value={imageUrl}
              onChange={setImageUrl}
              defaultPreset="doctor"
              label="ডাক্তারের ছবি (অটো TinyPNG অপটিমাইজার)"
              avatarPreview
              onBusyChange={setUploading}
            />
          </div>

          <label>ডাক্তারের নাম (বাংলা)</label>
          <input className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমনঃ ডাঃ মোহাম্মদ নূর" />

          <label style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            ডাক্তারের নাম (English)
            <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '400' }}>(SMS/Email-এ ব্যবহৃত হবে)</span>
          </label>
          <input className="input" value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="যেমনঃ Dr. Mohammad Nur" />

          <label style={{ marginTop: '12px' }}>শিক্ষাগত যোগ্যতা / ডিগ্রি</label>
          <textarea className="textarea" rows={3} value={quals} onChange={(e) => setQuals(e.target.value)} placeholder="প্রতি লাইনে একটি করে ডিগ্রি লিখুন" />

          <label>বিশেষত্ব</label>
          <textarea className="textarea" rows={2} value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder="যেমনঃ মেডিসিন বিশেষজ্ঞ" />

          <label>কর্মস্থল / পদবী</label>
          <textarea className="textarea" rows={2} value={workplace} onChange={(e) => setWorkplace(e.target.value)} placeholder="যেমনঃ চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল" />

          {/* 🔒 Private Consultation Fee (Chatbot-only — NEVER shown on public UI) */}
          <div
            style={{
              marginTop: '14px',
              padding: '12px 14px',
              borderRadius: '10px',
              background: '#fffbeb',
              border: '1px solid #fde68a',
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: '800', color: '#92400e', marginBottom: '4px' }}>
              🔒 ডাক্তারের ভিজিট ফি (শুধু চ্যাটবটের জন্য)
            </div>
            <div style={{ fontSize: '11.5px', color: '#78350f', marginBottom: '10px', lineHeight: 1.45 }}>
              এটি ওয়েবসাইটের কোনো পাবলিক পেজে দেখাবে না। কেউ চ্যাটবটে ডাক্তারের ফি জিজ্ঞেস করলে কেবল চ্যাটবট এই তথ্য জানাবে।
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: '#78350f', display: 'block', marginBottom: '4px' }}>
                  নতুন রোগী ভিজিট ফি (টাকা)
                </label>
                <input
                  className="input"
                  value={visitFee}
                  onChange={(e) => setVisitFee(e.target.value)}
                  placeholder="যেমনঃ ৮০০ বা 1000"
                  style={{ background: '#fff' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: '#78350f', display: 'block', marginBottom: '4px' }}>
                  ফলো-আপ / পুরাতন রোগী ফি (ঐচ্ছিক)
                </label>
                <input
                  className="input"
                  value={followUpFee}
                  onChange={(e) => setFollowUpFee(e.target.value)}
                  placeholder="যেমনঃ ৫০০ বা 600"
                  style={{ background: '#fff' }}
                />
              </div>
            </div>
          </div>

          <div style={{ marginTop: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
            <label style={{ fontWeight: '700', display: 'block', marginBottom: '4px' }}>
              ⏰ সাক্ষাতের সময় (একাধিক স্লট যোগ করুন)
            </label>
            <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 12px 0', lineHeight: '1.5' }}>
              ফরম্যাট:{' '}
              <code style={{ background: '#f1f5f9', padding: '1px 6px', borderRadius: '4px', fontSize: '11.5px' }}>HH:MM AM</code>{' '}
              অথবা{' '}
              <code style={{ background: '#f1f5f9', padding: '1px 6px', borderRadius: '4px', fontSize: '11.5px' }}>HH:MM PM</code>
              <br />
              উদাহরণ: <strong>09:00 AM</strong>, <strong>02:30 PM</strong>, <strong>11:45 PM</strong>
            </p>

            {timeSlots.map((slot, index) => {
              const startError = slotErrors[`${index}-start`];
              const endError = slotErrors[`${index}-end`];
              const selectedDays = normalizeSlotDays(slot.days);
              const isAllDays = selectedDays.length === 0;
              return (
                <div key={index} style={{ marginBottom: '12px', background: '#f8fafc', padding: '12px', borderRadius: '10px', border: startError || endError ? '1.5px solid #dc2626' : '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1 1 140px' }}>
                      <label style={{ fontSize: '11.5px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '4px' }}>শুরু</label>
                      <input
                        type="text"
                        value={slot.start}
                        onChange={(e) => handleSlotChange(index, 'start', e.target.value)}
                        onBlur={() => handleSlotBlur(index, 'start')}
                        placeholder="09:00 AM"
                        maxLength={8}
                        autoComplete="off"
                        style={{ ...inputBaseStyle, borderColor: startError ? '#dc2626' : '#cbd5e1' }}
                      />
                      {startError && (<div style={{ fontSize: '11px', color: '#dc2626', marginTop: '4px', fontWeight: '500' }}>⚠️ {startError}</div>)}
                    </div>
                    <div style={{ flex: '1 1 140px' }}>
                      <label style={{ fontSize: '11.5px', fontWeight: '600', color: '#475569', display: 'block', marginBottom: '4px' }}>শেষ</label>
                      <input
                        type="text"
                        value={slot.end}
                        onChange={(e) => handleSlotChange(index, 'end', e.target.value)}
                        onBlur={() => handleSlotBlur(index, 'end')}
                        placeholder="11:00 AM"
                        maxLength={8}
                        autoComplete="off"
                        style={{ ...inputBaseStyle, borderColor: endError ? '#dc2626' : '#cbd5e1' }}
                      />
                      {endError && (<div style={{ fontSize: '11px', color: '#dc2626', marginTop: '4px', fontWeight: '500' }}>⚠️ {endError}</div>)}
                    </div>
                    <div style={{ paddingTop: '22px' }}>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(index)}
                        title="স্লট মুছুন"
                        style={{ background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '10px', padding: '9px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(220,38,38,0.20)', transition: 'all 0.2s' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* ✅ দিনভিত্তিক স্লট নির্বাচন (ঐচ্ছিক — খালি রাখলে সব বারে প্রযোজ্য) */}
                  <div style={{ marginTop: '10px', paddingTop: '9px', borderTop: '1px dashed #e2e8f0' }}>
                    <div style={{ fontSize: '11.5px', fontWeight: '600', color: '#475569', marginBottom: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                      <span>
                        কোন বারগুলোতে এই সময় থাকবে?{' '}
                        <span style={{ fontWeight: '400', color: '#64748b' }}>
                          ({isAllDays ? 'সব বারে প্রযোজ্য' : selectedDays.join(', ')})
                        </span>
                      </span>
                      {validateTimeFormat(slot.start) && validateTimeFormat(slot.end) && (
                        <span style={{ fontSize: '11px', fontWeight: '700', color: '#0f766e', background: '#ccfbf1', padding: '2px 8px', borderRadius: '999px' }}>
                          প্রিভিউ: {formatTimeRangeBn(slot.start, slot.end)}
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                      <button
                        type="button"
                        onClick={() => handleClearSlotDays(index)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '999px',
                          fontSize: '11.5px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                          border: isAllDays ? '1.5px solid #0d9488' : '1px solid #cbd5e1',
                          background: isAllDays ? '#0d9488' : '#ffffff',
                          color: isAllDays ? '#ffffff' : '#475569',
                          transition: 'all 0.15s',
                        }}
                      >
                        সব বার
                      </button>
                      {WEEKDAYS_BN.map((day) => {
                        const active = selectedDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => handleToggleSlotDay(index, day)}
                            style={{
                              padding: '4px 9px',
                              borderRadius: '999px',
                              fontSize: '11.5px',
                              fontWeight: '700',
                              cursor: 'pointer',
                              fontFamily: 'inherit',
                              border: active ? '1.5px solid #1c5fa8' : '1px solid #cbd5e1',
                              background: active ? '#1c5fa8' : '#ffffff',
                              color: active ? '#ffffff' : '#334155',
                              transition: 'all 0.15s',
                            }}
                          >
                            {WEEKDAY_SHORT_BN[day]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}

            <button className="btn btn-secondary" onClick={handleAddSlot} style={{ marginTop: '6px' }}>
              <Plus size={14} /> আরও সময় যোগ করুন
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={uploading}>বাতিল</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={!name.trim() || uploading}>
            {uploading ? (<><Loader2 size={14} className="spin" /> আপলোড হচ্ছে...</>) : ('সংরক্ষণ করুন')}
          </button>
        </div>
      </div>
    </div>
  );
}

// ==================================================
// ✅ PanelModal
// ==================================================
function PanelModal({ mode, initial, activeDeptCount, departments, onSave, onClose }) {
  const [name, setName] = useState(initial ? initial.name : '');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [duplicate, setDuplicate] = useState(mode === 'add' && activeDeptCount > 0);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave({ name: trimmed, title: titleForName(trimmed), duplicate, selectedIds: [...selectedIds] });
  };

  const toggleDoctor = (id) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const toggleAll = () => {
    const allIds = [];
    departments.forEach((dept) => dept.doctors?.forEach((doc) => allIds.push(doc.id)));
    if (selectedIds.size === allIds.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(allIds));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
        <div className="modal-header">
          <h3>{mode === 'add' ? 'নতুন দিন/প্যানেল যোগ করুন' : 'প্যানেল সম্পাদনা করুন'}</h3>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          <label>দিন বা প্যানেলের নাম</label>
          {mode === 'add' ? (
            <div className="day-buttons">
              {DAY_NAMES.map((d) => (
                <button key={d} className="day-btn" onClick={() => setName(d)}>{d}</button>
              ))}
            </div>
          ) : null}
          <input className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমনঃ শনিবার, অথবা নিজের মতো নাম" />

          {mode === 'add' && (
            <>
              <label style={{ marginTop: '14px', display: 'block' }}>ডাক্তার বেছে নিন (টিক দিন)</label>
              <button className="btn btn-secondary" onClick={toggleAll} style={{ marginBottom: '10px' }}>
                {selectedIds.size === departments.flatMap((d) => d.doctors || []).length ? 'সব বাদ দিন' : 'সব বাছুন'}
              </button>
              {departments.map((dept) => (
                <div key={dept.id} style={{ marginBottom: '10px' }}>
                  <strong style={{ color: dept.color }}>{dept.name}</strong>
                  {dept.doctors?.map((doc) => (
                    <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: '4px 0' }}>
                      <input type="checkbox" checked={selectedIds.has(doc.id)} onChange={() => toggleDoctor(doc.id)} />
                      <label>{doc.name}</label>
                    </div>
                  ))}
                </div>
              ))}
              <label className="checkbox-row" style={{ marginTop: '14px' }}>
                <input type="checkbox" checked={duplicate} onChange={(e) => setDuplicate(e.target.checked)} />
                <span>বর্তমান দিনের ডাক্তার সিলেকশন কপি করুন</span>
              </label>
            </>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>বাতিল</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={!name.trim()}>সংরক্ষণ করুন</button>
        </div>
      </div>
    </div>
  );
}

// ==================================================
// ✅ PanelSwitcher (Fixed Day Tabs — No Rename / Delete / Add Day Controls)
// ==================================================
function PanelSwitcher({ panels, activePanelId, onSwitch }) {
  return (
    <div className="panel-switcher no-print">
      <div className="panel-switcher-scroll">
        {panels.map((p) => {
          const active = p.id === activePanelId;
          return (
            <button
              key={p.id}
              type="button"
              className={active ? 'panel-pill active' : 'panel-pill'}
              onClick={() => onSwitch(p.id)}
            >
              <span className="panel-pill-label">{p.name || 'নামহীন'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ==================================================
// ✅ EditPanel (with one-time doctor section)
// ==================================================
function EditPanel({
  panel, departments, footer, checkedIds, allChecked, onUpdateTitle, onUpdateFooter,
  onUpdatePhone, onAddPhone, onRemovePhone, onAddDept, onEditDept, onDeleteDept,
  onMoveDept, onAddDoctor, onEditDoctor, onDeleteDoctor, onMoveDoctor,
  onToggleDoctorChecked, onToggleDeptAllChecked, onToggleAll, clearConfirm,
  onClearAll, onGoPreview, onShowDoctorLink, offDoctorIds, oneTimeDoctors, onShowOverrideModal,
}) {
  const orderedDepartments = getOrderedDepartments(departments, panel?.departmentOrder);

  return (
    <div className="edit-panel">
      <section className="panel-section">
        <div className="section-header">
          <label>এই দিনের শিরোনাম</label>
          <button className="toggle-all-btn" onClick={onToggleAll}>
            {allChecked ? 'সব বাদ দিন' : 'সব বাছুন'}
          </button>
        </div>
        <p className="section-hint">
          {`প্রতিটি ডাক্তারের পাশের বক্সে টিক দিয়ে বেছে নিন কারা "${panel.name}"-এর পোস্টারে দেখাবে। 🔗 আইকনে ক্লিক করে বুকিং লিংক দেখুন। ⬆️⬇️ দিয়ে এই দিনের জন্য বিভাগের ক্রম ঠিক করুন — অন্য দিনের ক্রম অপরিবর্তিত থাকবে।`}
        </p>
        <input className="input" value={panel.title} onChange={(e) => onUpdateTitle(e.target.value)} placeholder="যেমনঃ শনিবারের ডক্টরস প্যানেল" />
      </section>

      <section className="panel-section">
        <div className="section-header">
          <label>বিভাগ ও ডাক্তার তালিকা — {panel.name}</label>
          <button className="btn btn-primary" onClick={onAddDept}>
            <Plus size={15} /> নতুন বিভাগ
          </button>
        </div>
        <p className="section-hint">
          প্রতিটি ডাক্তারের পাশের বক্সে টিক দিয়ে বেছে নিন কারা &quot;{panel.name}&quot;-এর পোস্টারে দেখাবে। 🔗 আইকনে ক্লিক করে বুকিং লিংক দেখুন। ⬆️⬇️ দিয়ে এই দিনের জন্য বিভাগের ক্রম ঠিক করুন — অন্য দিনের ক্রম অপরিবর্তিত থাকবে।
        </p>
        {departments.length === 0 ? (
          <div className="empty-state">এখনো কোনো বিভাগ যোগ করা হয়নি।</div>
        ) : null}
        {orderedDepartments.map((dept, i) => (
          <DepartmentCard
            key={dept.id}
            dept={dept}
            index={i}
            total={orderedDepartments.length}
            checkedIds={checkedIds}
            onEdit={() => onEditDept(dept)}
            onDelete={() => onDeleteDept(dept.id)}
            onMoveUp={() => onMoveDept(dept.id, -1)}
            onMoveDown={() => onMoveDept(dept.id, 1)}
            onAddDoctor={() => onAddDoctor(dept.id)}
            onEditDoctor={(doc) => onEditDoctor(dept.id, doc)}
            onDeleteDoctor={(docId) => onDeleteDoctor(dept.id, docId)}
            onMoveDoctorUp={(docId) => onMoveDoctor(dept.id, docId, -1)}
            onMoveDoctorDown={(docId) => onMoveDoctor(dept.id, docId, 1)}
            onToggleDoctorChecked={onToggleDoctorChecked}
            onToggleAllChecked={() => onToggleDeptAllChecked(dept.id)}
            onShowDoctorLink={onShowDoctorLink}
            allowDeptDelete={false}
            allowDoctorDelete={false}
            offDoctorIds={offDoctorIds}
          />
        ))}
      </section>

      {/* ✅ One-time doctors section */}
      {oneTimeDoctors.length > 0 && (
        <section className="panel-section" style={{ background: '#f0f9ff', borderColor: '#bae6fd' }}>
          <div className="section-header">
            <label style={{ color: '#0c4a6e' }}>
              ⚡ এই দিনের জন্য অতিরিক্ত ডাক্তার (One-time)
            </label>
            <button className="btn btn-secondary" onClick={onShowOverrideModal} style={{ fontSize: 12 }}>
              ম্যানেজ করুন →
            </button>
          </div>
          <p className="section-hint">
            এই ডাক্তাররা শুধুমাত্র আজকের জন্য যুক্ত হয়েছেন। পার্মানেন্ট শিডিউলে কোনো প্রভাব পড়বে না।
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {oneTimeDoctors.map((entry) => (
              <div
                key={entry.id}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 14px', background: '#fff',
                  border: '1px solid #bae6fd', borderRadius: 8,
                }}
              >
                <div className="doctor-thumb" style={{ width: 36, height: 36 }}>
                  {entry.doctorSnapshot?.imageUrl ? (
                    <img src={entry.doctorSnapshot.imageUrl} alt="" />
                  ) : (
                    <span className="placeholder"><User size={18} /></span>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#0c4a6e' }}>
                    {entry.doctorSnapshot?.name || 'Unknown'}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    {entry.doctorSnapshot?.deptName || entry.doctorSnapshot?.specialty || ''}
                  </div>
                </div>
                <span style={{
                  background: '#1e40af', color: '#fff',
                  padding: '2px 10px', borderRadius: 10,
                  fontSize: 10.5, fontWeight: 700,
                }}>
                  এই দিনে
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="panel-section">
        <label>ফুটার তথ্য</label>
        <div className="footer-form-grid">
          <div className="field">
            <label>হাসপাতালের নাম</label>
            <input className="input" value={footer.hospitalName} onChange={(e) => onUpdateFooter({ hospitalName: e.target.value })} />
          </div>
          <div className="field">
            <label>সাবটাইটেল</label>
            <input className="input" value={footer.hospitalSubtitle} onChange={(e) => onUpdateFooter({ hospitalSubtitle: e.target.value })} />
          </div>
          <div className="field">
            <label>ঠিকানা</label>
            <textarea className="textarea" rows={2} value={footer.address} onChange={(e) => onUpdateFooter({ address: e.target.value })} />
          </div>
          <div className="field">
            <label>ওয়েবসাইট</label>
            <input className="input" value={footer.website} onChange={(e) => onUpdateFooter({ website: e.target.value })} />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>যোগাযোগ লেবেল</label>
            <input className="input" value={footer.contactLabel} onChange={(e) => onUpdateFooter({ contactLabel: e.target.value })} />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>ফোন নম্বর</label>
            {footer.phones.map((p, i) => (
              <div key={i} style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
                <input className="input" value={p} onChange={(e) => onUpdatePhone(i, e.target.value)} placeholder="০১৮৮৬ ৭৭৬ ৫১২" />
                <button className="icon-btn" onClick={() => onRemovePhone(i)}><Trash2 size={15} /></button>
              </div>
            ))}
            <button className="btn btn-secondary" onClick={onAddPhone}>
              <Plus size={14} /> নম্বর যোগ করুন
            </button>
          </div>
        </div>
      </section>

      <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: '30px' }}>
        <button className="btn btn-primary" onClick={onGoPreview} style={{ padding: '12px 28px', fontSize: '14px' }}>
          প্রিভিউ দেখুন →
        </button>
      </div>
    </div>
  );
}

// ==================================================
// ✅ WCAG AA Contrast Helper for Department Ribbons
// ==================================================
function getAccessibleRibbonColor(hex) {
  if (!hex || typeof hex !== 'string' || !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex.trim())) {
    return '#1c5fa8';
  }
  let clean = hex.trim().slice(1);
  if (clean.length === 3) clean = clean.split('').map((c) => c + c).join('');
  let r = parseInt(clean.slice(0, 2), 16);
  let g = parseInt(clean.slice(2, 4), 16);
  let b = parseInt(clean.slice(4, 6), 16);

  const lum = (cr, cg, cb) => {
    const [lr, lg, lb] = [cr, cg, cb].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
  };

  // Ensure >= 4.6:1 contrast against white (#ffffff) text while preserving hue
  let factor = 1;
  while ((1.05 / (lum(r * factor, g * factor, b * factor) + 0.05)) < 4.6 && factor > 0.35) {
    factor -= 0.06;
  }
  if (factor === 1) return hex;
  const toHex = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${toHex(r * factor)}${toHex(g * factor)}${toHex(b * factor)}`;
}

// ==================================================
// ✅ DeptHeader (Design 12 Pro Group Card Header + Custom Faceless SVG Icons)
// ==================================================
function toBengaliCount(n) {
  return String(n ?? 0).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

function getProDeptGradient(baseColor = '#0D7C73') {
  const c = String(baseColor || '#0D7C73').toLowerCase();
  const map = {
    '#9c3a9c': 'linear-gradient(95deg, #581C3E 0%, #831843 100%)',
    '#7a2d5c': 'linear-gradient(95deg, #4C1D3D 0%, #701A45 100%)',
    '#1c5fa8': 'linear-gradient(95deg, #102F5C 0%, #1C5FA8 100%)',
    '#2b3f8f': 'linear-gradient(95deg, #172554 0%, #2B3F8F 100%)',
    '#4438ab': 'linear-gradient(95deg, #1E3A5F 0%, #2563EB 100%)',
    '#2f9e52': 'linear-gradient(95deg, #064E3B 0%, #0D7C73 100%)',
    '#159a72': 'linear-gradient(95deg, #064E3B 0%, #0F766E 100%)',
    '#0e8ca3': 'linear-gradient(95deg, #0C3B4E 0%, #0E7C90 100%)',
    '#d1392f': 'linear-gradient(95deg, #7F1D1D 0%, #B91C1C 100%)',
    '#e0653a': 'linear-gradient(95deg, #7C2D12 0%, #C2410C 100%)',
    '#8a6a2e': 'linear-gradient(95deg, #451A03 0%, #854D0E 100%)',
    '#475569': 'linear-gradient(95deg, #0F2942 0%, #334155 100%)',
  };
  return map[c] || `linear-gradient(95deg, #0F2942 0%, ${baseColor} 100%)`;
}

// ✅ CMYK-Safe Print Gamut Mapper (prevents dull/muddy color shift on CMYK laser/offset presses)
function toCmykSafePrintColor(hex = '#1c5fa8') {
  const c = String(hex || '#1c5fa8').trim().toLowerCase();
  const cmykMap = {
    '#1c5fa8': '#1B5A99', // C:86 M:48 Y:0  K:10
    '#2f9e52': '#1E7D46', // C:82 M:15 Y:86 K:10
    '#9c3a9c': '#8B2878', // C:38 M:92 Y:10 K:12
    '#d1392f': '#B92B27', // C:12 M:92 Y:88 K:8
    '#0e8ca3': '#0D7488', // C:88 M:24 Y:26 K:8
    '#e0653a': '#C84E28', // C:10 M:74 Y:88 K:6
    '#2b3f8f': '#263A82', // C:92 M:76 Y:8  K:12
    '#159a72': '#137D5E', // C:86 M:16 Y:66 K:8
    '#8a6a2e': '#7D5E24', // C:28 M:48 Y:92 K:24
    '#7a2d5c': '#732656', // C:38 M:90 Y:28 K:24
    '#4438ab': '#3D3496', // C:82 M:84 Y:0  K:6
    '#475569': '#3F4D5E', // C:48 M:32 Y:22 K:38
  };
  return cmykMap[c] || hex;
}

function DeptHeader({ dept, doctorCount, isPosterExport = false }) {
  const Icon = getDepartmentIcon(dept);
  const ribbonColor = getAccessibleRibbonColor(dept.color);
  const printColor = toCmykSafePrintColor(ribbonColor);
  const proGradient = getProDeptGradient(ribbonColor);
  const count = doctorCount ?? (dept.doctors?.length || 0);

  if (isPosterExport) {
    return (
      <div className="dept-header-wrap">
        <span className="dept-icon-box" style={{ borderColor: printColor, color: printColor }} aria-hidden="true">
          <Icon size={19} color={printColor} />
        </span>
        <h2 className="dept-ribbon" style={{ background: printColor }}>
          <span>{dept.name}</span>
        </h2>
      </div>
    );
  }

  const psyTheme = getDepartmentPsychologyTheme(dept);

  return (
    <div
      className="dept-header-wrap"
      style={{
        '--dept-bg': proGradient,
        '--dept-solid': printColor,
        '--dept-psy': psyTheme.primary,
        '--dept-psy-bg': psyTheme.gradient,
        '--dept-psy-soft': psyTheme.softBg,
        '--dept-psy-border': psyTheme.softBorder,
        '--dept-psy-shadow': psyTheme.shadow,
      }}
    >
      <div className="dept-header-left">
        <span className="dept-icon-box" aria-hidden="true">
          <Icon size={25} color="currentColor" />
        </span>
        <h2 className="dept-ribbon">
          <span>{dept.name}</span>
        </h2>
      </div>
      {count > 0 && (
        <span className="dept-count-badge no-print" data-html2canvas-ignore="true">
          {toBengaliCount(count)} জন
        </span>
      )}
    </div>
  );
}

// ==================================================
// ✅ PreviewPanel (with chamber OFF + one-time doctors)
// ==================================================
function PreviewPanel({ panel, panels = [], departments, checkedIds, footer, onBack, user, panelSwitcherSlot = null }) {
  const printRef = useRef(null);
  const canExportPoster = Boolean(
    user?.approved !== false &&
      ['admin', 'sub-admin', 'editor', 'moderator', 'super-admin', 'super_admin'].includes(user?.role)
  );
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || 'alafiyah_main';

  const [offDoctorIds, setOffDoctorIds] = useState(new Set());
  const [oneTimeDoctors, setOneTimeDoctors] = useState([]);
  const [todayOverridesByDoctor, setTodayOverridesByDoctor] = useState({});
  const today = getBDTodayString();

  // ✅ Fetch today's OFF, Custom Time/Cap/Note & one-time doctors:
  //    - Guests: lightweight Firestore REST runQuery (ZERO WebChannel Listen/channel stream → zero ERR_TIMED_OUT console errors!)
  //    - Logged-in staff: real-time Firestore SDK subscription
  useEffect(() => {
    if (!canExportPoster) {
      let cancelled = false;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);
      fetch(
        `https://firestore.googleapis.com/v1/projects/alafiyahdoctors/databases/(default)/documents/hospitals/${encodeURIComponent(hospitalId)}:runQuery`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            structuredQuery: {
              from: [{ collectionId: 'doctorOverrides' }],
              where: {
                fieldFilter: {
                  field: { fieldPath: 'date' },
                  op: 'EQUAL',
                  value: { stringValue: today },
                },
              },
            },
          }),
        }
      )
        .then((res) => (res.ok ? res.json() : []))
        .then((rows) => {
          if (cancelled || !Array.isArray(rows)) return;
          const offIds = new Set();
          const addEntries = [];
          const byDoc = {};
          for (const row of rows) {
            const parsed = parseFsRestDoc(row?.document);
            if (!parsed || !parsed.doctorId) continue;
            byDoc[parsed.doctorId] = parsed;
            if (parsed.type === 'off') offIds.add(parsed.doctorId);
            if (parsed.type === 'add') addEntries.push(parsed);
          }
          setOffDoctorIds(offIds);
          setOneTimeDoctors(addEntries);
          setTodayOverridesByDoctor(byDoc);
        })
        .catch(() => {
          // silent fallback on transient guest network errors
        })
        .finally(() => clearTimeout(timeoutId));
      return () => {
        cancelled = true;
        clearTimeout(timeoutId);
        controller.abort();
      };
    }

    const unsubAll = subscribeToDateOverrides(
      hospitalId,
      today,
      (parsed) => {
        setOffDoctorIds(parsed.offIds);
        setOneTimeDoctors(parsed.addEntries);
        setTodayOverridesByDoctor(parsed.byDoctorId);
      },
      () => {}
    );
    return () => {
      unsubAll();
    };
  }, [hospitalId, today, canExportPoster]);

  // ✅ Match Bengali weekday accurately for today's panel
  const panelDay = (panel?.name || '').trim();
  const todayBanglaDay = (() => {
    const now = new Date();
    const bd = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 6 * 3600000);
    return ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'][bd.getDay()];
  })();
  const isToday = panelDay === todayBanglaDay || panelDay === today;

  // ✅ Exact A4 Auto-Fit Engine: binary-searches exact --ps scale so ANY doctor count fills 100% of 1 A4 page with zero bottom gap
  const calibrateA4PrintScale = () => {
    const el = printRef.current;
    if (!el) return;

    const host = document.createElement('div');
    host.className = 'dpb dpb-print-measure-host';
    host.setAttribute('aria-hidden', 'true');
    const clone = el.cloneNode(true);
    clone.removeAttribute('id');
    host.appendChild(clone);
    document.body.appendChild(host);

    try {
      // Exact A4 printable height: 297mm - 10mm margins = 287mm (~1085px @ 96dpi).
      // Target 1058px (~280mm) so content fills the full page right down to the bottom blue line with zero page-2 spill.
      const targetHeightPx = 1058;
      let lo = 0.50;
      let hi = 2.10;

      for (let i = 0; i < 12; i++) {
        const mid = (lo + hi) / 2;
        clone.style.setProperty('--ps', mid.toFixed(4));
        if (clone.scrollHeight <= targetHeightPx) {
          lo = mid;
        } else {
          hi = mid;
        }
      }

      const finalScale = Math.max(0.50, Math.min(2.10, lo * 0.988));
      el.style.setProperty('--ps', finalScale.toFixed(4));
    } finally {
      if (host.parentNode) host.parentNode.removeChild(host);
    }
  };

  const [selectedDeptId, setSelectedDeptId] = useState('all');
  const [isExportingPoster, setIsExportingPoster] = useState(false);

  useEffect(() => {
    setSelectedDeptId('all');
  }, [panel?.id]);

  useEffect(() => {
    const onBeforePrint = () => {
      if (canExportPoster) {
        setIsExportingPoster(true);
        calibrateA4PrintScale();
      }
    };
    const onAfterPrint = () => setIsExportingPoster(false);
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', onAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
    };
  }, [canExportPoster]);

  const waitForPosterLayout = () =>
    new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );

  const handlePrint = async () => {
    if (!canExportPoster) {
      alert('❌ শুধুমাত্র অ্যাডমিন/স্টাফ প্রিন্ট করতে পারবেন।');
      return;
    }
    setIsExportingPoster(true);
    await waitForPosterLayout();
    calibrateA4PrintScale();
    window.print();
  };

  const downloadPNG = async () => {
    if (!canExportPoster) {
      alert('❌ শুধুমাত্র অ্যাডমিন/স্টাফ PNG ডাউনলোড করতে পারবেন।');
      return;
    }
    const element = printRef.current;
    if (!element) return;
    try {
      setIsExportingPoster(true);
      await waitForPosterLayout();
      calibrateA4PrintScale();
      document.body.classList.add('generating-poster');
      await waitForPosterLayout();
      const { default: html2canvas } = await import('html2canvas');
      const rawCanvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 1200,
        ignoreElements: html2canvasIgnoreElements,
      });

      // ✅ Exact A4 300 DPI Print Canvas (2480 × 3508 px, 210mm × 297mm with clean 5mm safe margin)
      const A4_W = 2480;
      const A4_H = 3508;
      const SAFE_MARGIN = 60; // ~5mm print margin at 300 DPI
      const outCanvas = document.createElement('canvas');
      outCanvas.width = A4_W;
      outCanvas.height = A4_H;
      const ctx = outCanvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, A4_W, A4_H);
      const maxW = A4_W - SAFE_MARGIN * 2;
      const maxH = A4_H - SAFE_MARGIN * 2;
      const fitScale = Math.min(maxW / rawCanvas.width, maxH / rawCanvas.height);
      const drawW = Math.round(rawCanvas.width * fitScale);
      const drawH = Math.round(rawCanvas.height * fitScale);
      const drawX = Math.round((A4_W - drawW) / 2);
      const drawY = SAFE_MARGIN;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(rawCanvas, drawX, drawY, drawW, drawH);

      const link = document.createElement('a');
      link.download = `${panel?.title || 'poster'}-A4-300DPI.png`;
      link.href = outCanvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('PNG download error:', error);
      alert('PNG ডাউনলোড করতে সমস্যা হয়েছে।');
    } finally {
      document.body.classList.remove('generating-poster');
      setIsExportingPoster(false);
    }
  };

  const downloadPDF = async () => {
    if (!canExportPoster) {
      alert('❌ শুধুমাত্র অ্যাডমিন/স্টাফ PDF ডাউনলোড করতে পারবেন।');
      return;
    }
    const element = printRef.current;
    if (!element) return;
    try {
      setIsExportingPoster(true);
      await waitForPosterLayout();
      calibrateA4PrintScale();
      document.body.classList.add('generating-poster');
      await waitForPosterLayout();
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);
      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 1200,
        ignoreElements: html2canvasIgnoreElements,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 5;
      const printableW = pageW - margin * 2;
      const printableH = pageH - margin * 2;

      const rawImgH = (canvas.height * printableW) / canvas.width;

      // ✅ যদি ১টি A4 পাতায় সুন্দরভাবে ফিট করা যায় (১.৩৫x পর্যন্ত), তবে ১ পাতায় A4 ফিট করে প্রিন্ট-রেডি PDF বানাবে
      if (rawImgH <= printableH * 1.35) {
        const scale = rawImgH > printableH ? printableH / rawImgH : 1;
        const drawW = printableW * scale;
        const drawH = rawImgH * scale;
        const x = (pageW - drawW) / 2;
        const y = margin;
        pdf.addImage(imgData, 'PNG', x, y, drawW, drawH);
      } else {
        let heightLeft = rawImgH;
        let position = margin;
        pdf.addImage(imgData, 'PNG', margin, position, printableW, rawImgH);
        heightLeft -= printableH;
        while (heightLeft > 0) {
          position = margin - (rawImgH - heightLeft);
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', margin, position, printableW, rawImgH);
          heightLeft -= printableH;
        }
      }
      pdf.save(`${panel?.title || 'poster'}.pdf`);
    } catch (error) {
      console.error('PDF download error:', error);
      alert('PDF ডাউনলোড করতে সমস্যা হয়েছে।');
    } finally {
      document.body.classList.remove('generating-poster');
      setIsExportingPoster(false);
    }
  };

  const hasChecked = checkedIds && checkedIds.size > 0;

  const orderedDepartments = getOrderedDepartments(departments, panel?.departmentOrder);

  // ✅ Merge regular + one-time doctors into departments for display
  const visibleDepartments = (() => {
    // Start with regular departments
    const merged = orderedDepartments
      .map((dept) => ({
        ...dept,
        doctors: (dept.doctors || []).filter((doc) =>
          hasChecked ? checkedIds.has(doc.id) : true
        ),
      }))
      .filter((dept) => dept.doctors.length > 0);

    // ✅ Add one-time doctors as a separate pseudo-department (only for today's panel)
    if (isToday && oneTimeDoctors.length > 0) {
      const oneTimeEntries = oneTimeDoctors
        .filter((entry) => entry.doctorSnapshot)
        .map((entry) => ({
          ...entry.doctorSnapshot,
          id: entry.doctorId,
          isOneTime: true,
        }))
        .filter((doc) => {
          // Skip if already in a regular department
          const inRegular = merged.some((dept) =>
            dept.doctors.some((d) => d.id === doc.id)
          );
          if (inRegular) return false;
          // Skip if not checked (when filter is active)
          if (hasChecked && !checkedIds.has(doc.id)) return false;
          return true;
        });

      if (oneTimeEntries.length > 0) {
        merged.push({
          id: '__one_time__',
          name: '⚡ এই দিনের অতিরিক্ত ডাক্তার',
          color: '#1e40af',
          icon: 'Stethoscope',
          doctors: oneTimeEntries,
        });
      }
    }

    return merged;
  })();

  const totalVisibleDoctors = visibleDepartments.reduce(
    (sum, d) => sum + (d.doctors?.length || 0),
    0
  );

  const activeDeptId =
    !isExportingPoster &&
    selectedDeptId !== 'all' &&
    visibleDepartments.some((d) => d.id === selectedDeptId)
      ? selectedDeptId
      : 'all';

  const displayedDepartments =
    activeDeptId === 'all'
      ? visibleDepartments
      : visibleDepartments.filter((d) => d.id === activeDeptId);

  const isSingleDeptFiltered =
    !isExportingPoster && activeDeptId !== 'all' && displayedDepartments.length === 1;

  return (
    <>
      <EmergencyQuickStrip
        doctorCount={totalVisibleDoctors}
        activeDayName={panel?.name || ''}
        searchSlot={
          <SmartSymptomSearch
            departments={departments}
            visibleDepartments={visibleDepartments}
            panels={panels}
            activeDayName={panel?.name || ''}
            offDoctorIds={offDoctorIds}
            embedded
          />
        }
      />

      <main className="preview-wrap">
        <div className="preview-controls-row no-print" data-html2canvas-ignore="true">
          {panelSwitcherSlot}

          {canExportPoster && (
            <div className="preview-toolbar no-print" data-html2canvas-ignore="true">
              {onBack && (
                <button type="button" className="toolbar-pill-btn" onClick={onBack} style={{ marginRight: 'auto' }}>
                  <ChevronLeft size={15} /> ব্যাক টু এডিট
                </button>
              )}
              <span className="preview-toolbar-label">ডাউনলোড ও শেয়ার:</span>
              <button type="button" className="toolbar-pill-btn" onClick={handlePrint}>
                <Printer size={14} /> প্রিন্ট
              </button>
              <button type="button" className="toolbar-pill-btn" onClick={downloadPNG}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                PNG
              </button>
              <button type="button" className="toolbar-pill-btn" onClick={downloadPDF}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
                PDF
              </button>
            </div>
          )}
        </div>

      <div
        id="dpb-print-area"
        className={`poster-page ${getPosterDensityClass(visibleDepartments)}`}
        ref={printRef}
      >
        <div className="poster-header">
          <div className="poster-header-copy">
            <h1>{panel?.title || panel?.name || 'ডক্টরস প্যানেল'}</h1>
            <p className="poster-header-sub no-print" data-html2canvas-ignore="true">
              আজকের উপস্থিত বিশেষজ্ঞ ডাক্তারদের তালিকা
            </p>
          </div>
          {totalVisibleDoctors > 0 && (
            <div className="poster-header-badge no-print" data-html2canvas-ignore="true">
              <span>{toBengaliCount(totalVisibleDoctors)} জন উপস্থিত</span>
            </div>
          )}
        </div>

        {/* ✅ Design 12: 1-Tap Department Filter Bar (Hidden in Print/PNG/PDF) */}
        {visibleDepartments.length > 1 && (
          <div
            className="dept-filter-bar no-print"
            data-html2canvas-ignore="true"
            role="tablist"
            aria-label="বিভাগ অনুযায়ী ফিল্টার"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeDeptId === 'all'}
              className={`dept-filter-pill ${activeDeptId === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedDeptId('all')}
            >
              সব বিভাগ ({toBengaliCount(totalVisibleDoctors)})
            </button>
            {visibleDepartments.map((dept) => {
              const FilterIcon = getDepartmentIcon(dept);
              const deptPsy = getDepartmentPsychologyTheme(dept);
              const isSelected = activeDeptId === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`dept-filter-pill ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedDeptId(dept.id)}
                >
                  <FilterIcon size={17} color={isSelected ? '#06202f' : deptPsy.primary} />
                  <span>{dept.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {displayedDepartments.length === 0 ? (
          <div className="poster-empty-note" style={{ padding: '30px', textAlign: 'center', color: '#6b7280' }}>
            {panel?.name || 'এই প্যানেলে'} এর জন্য কোনো ডাক্তার নির্বাচন করা হয়নি।
          </div>
        ) : isSingleDeptFiltered ? (
          (() => {
            const singleDept = displayedDepartments[0];
            const singlePsy = getDepartmentPsychologyTheme(singleDept);
            return (
              <div className="poster-body is-single-dept">
                <div
                  className="dept-block is-single-dept-card"
                  style={{
                    '--dept-psy': singlePsy.primary,
                    '--dept-psy-bg': singlePsy.gradient,
                    '--dept-psy-soft': singlePsy.softBg,
                    '--dept-psy-border': singlePsy.softBorder,
                    '--dept-psy-shadow': singlePsy.shadow,
                  }}
                >
                  <DeptHeader dept={singleDept} doctorCount={singleDept.doctors.length} />
                  <div className="dept-single-grid">
                    {singleDept.doctors.map((doc) => (
                      <DoctorEntry
                        key={doc.id}
                        doc={doc}
                        accentColor={singleDept.color}
                        isOffToday={offDoctorIds.has(doc.id)}
                        dayName={panel?.name}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })()
        ) : (
          (() => {
            const { cols, shortestColIdx, maxGap } = distributeDepartmentsWithMetrics(
              displayedDepartments,
              3,
              { includeWebButtons: !isExportingPoster }
            );
            const showHelpCardInCol =
              !isExportingPoster && displayedDepartments.length >= 3 && maxGap >= 0.75
                ? shortestColIdx
                : -1;

            return (
              <div className="poster-body">
                {cols.map((colDepts, colIdx) => (
                  <div className="poster-column" key={colIdx}>
                    {colDepts.map((dept) => {
                      const deptPrintColor = toCmykSafePrintColor(getAccessibleRibbonColor(dept.color));
                      const deptPsy = getDepartmentPsychologyTheme(dept);
                      return (
                        <div
                          className="dept-block"
                          key={dept.id}
                          style={{
                            '--dept-solid': deptPrintColor,
                            '--dept-psy': deptPsy.primary,
                            '--dept-psy-bg': deptPsy.gradient,
                            '--dept-psy-soft': deptPsy.softBg,
                            '--dept-psy-border': deptPsy.softBorder,
                            '--dept-psy-shadow': deptPsy.shadow,
                          }}
                        >
                          <DeptHeader
                            dept={dept}
                            doctorCount={dept.doctors.length}
                            isPosterExport={isExportingPoster}
                          />
                          {dept.doctors.map((doc) => (
                            <DoctorEntry
                              key={doc.id}
                              doc={doc}
                              accentColor={deptPrintColor}
                              isOffToday={isToday && offDoctorIds.has(doc.id)}
                              override={isToday ? todayOverridesByDoctor[doc.id] || null : null}
                              dayName={panel?.name}
                            />
                          ))}
                        </div>
                      );
                    })}

                    {/* ✅ Desktop: Auto-fills bottom gap in the shortest column (Hidden on mobile & Print/PNG/PDF) */}
                    {colIdx === showHelpCardInCol && (
                      <aside
                        className="panel-help-fill-card is-desktop-col no-print"
                        data-html2canvas-ignore="true"
                        aria-label="২৪/৭ হেল্প ও হোম স্যাম্পল সহায়তা"
                      >
                        <div className="panel-help-pill">
                          <span>২৪/৭ তাৎক্ষণিক সহায়তা</span>
                        </div>
                        <h3 className="panel-help-title">সঠিক ডাক্তার বুঝতে পারছেন না?</h3>
                        <p className="panel-help-desc">
                          সরাসরি কল করুন অথবা ঘরে বসে রক্ত পরীক্ষার হোম স্যাম্পল কালেকশন বুক করুন।
                        </p>
                        <div className="panel-help-actions">
                          <a href="tel:01886776512" className="panel-help-btn-main">
                            <span className="panel-help-btn-left">
                              <Phone size={15} aria-hidden="true" />
                              <span>সিরিয়াল হটলাইন</span>
                            </span>
                            <span className="panel-help-num">০১৮৮৬-৭৭৬৫১২</span>
                          </a>
                          <a href="tel:01898792305" className="panel-help-btn-sub">
                            <span className="panel-help-btn-left">
                              <MedicalKitIcon size={15} color="#99F6E4" />
                              <span>হোম স্যাম্পল ও ল্যাব</span>
                            </span>
                            <span className="panel-help-num">০১৮৯৮-৭৯২৩০৫</span>
                          </a>
                        </div>
                        <Link to="/home-sample-collection" className="panel-help-link">
                          <span>অনলাইনে হোম স্যাম্পল বুক করুন</span>
                          <ChevronRight size={14} aria-hidden="true" />
                        </Link>
                      </aside>
                    )}
                  </div>
                ))}
              </div>
            );
          })()
        )}

        {/* ✅ Mobile: Always shows cleanly at the bottom of the doctor panel (Hidden on desktop & Print/PNG/PDF) */}
        {!isExportingPoster && displayedDepartments.length > 0 && (
          <div className="panel-help-mobile-wrap no-print" data-html2canvas-ignore="true">
            <aside
              className="panel-help-fill-card is-mobile-bottom"
              aria-label="২৪/৭ হেল্প ও হোম স্যাম্পল সহায়তা"
            >
              <div className="panel-help-pill">
                <span>২৪/৭ তাৎক্ষণিক সহায়তা</span>
              </div>
              <h3 className="panel-help-title">সঠিক ডাক্তার বুঝতে পারছেন না?</h3>
              <p className="panel-help-desc">
                সরাসরি কল করুন অথবা ঘরে বসে রক্ত পরীক্ষার হোম স্যাম্পল কালেকশন বুক করুন।
              </p>
              <div className="panel-help-actions">
                <a href="tel:01886776512" className="panel-help-btn-main">
                  <span className="panel-help-btn-left">
                    <Phone size={15} aria-hidden="true" />
                    <span>সিরিয়াল হটলাইন</span>
                  </span>
                  <span className="panel-help-num">০১৮৮৬-৭৭৬৫১২</span>
                </a>
                <a href="tel:01898792305" className="panel-help-btn-sub">
                  <span className="panel-help-btn-left">
                    <MedicalKitIcon size={15} color="#99F6E4" />
                    <span>হোম স্যাম্পল ও ল্যাব</span>
                  </span>
                  <span className="panel-help-num">০১৮৯৮-৭৯২৩০৫</span>
                </a>
              </div>
              <Link to="/home-sample-collection" className="panel-help-link">
                <span>অনলাইনে হোম স্যাম্পল বুক করুন</span>
                <ChevronRight size={14} aria-hidden="true" />
              </Link>
            </aside>
          </div>
        )}

        {/* ✅ প্রিন্ট, PNG ও PDF-এর নিচে পরিচ্ছন্ন এন্ডিং দাগ */}
        <div className="poster-end-line" aria-hidden="true" />
      </div>
      </main>
    </>
  );
}

// ==================================================
// ✅ ManageDoctorsView
// ==================================================
function ManageDoctorsView({
  departments, onAddDept, onEditDept, onDeleteDept, onMoveDept,
  onAddDoctor, onEditDoctor, onDeleteDoctor, onMoveDoctor,
  isAdmin, onRefreshData, onShowDoctorLink,
}) {
  return (
    <div className="edit-panel">
      <section className="panel-section">
        <div className="section-header">
          <label>মাস্টার ডাক্তার তালিকা (শুধুমাত্র অ্যাডমিনের জন্য)</label>
          <button className="btn btn-secondary" onClick={onRefreshData}>
            <RefreshCw size={14} /> ডেটা রিফ্রেশ করুন
          </button>
          {isAdmin && (
            <button className="btn btn-primary" onClick={onAddDept}>
              <Plus size={15} /> নতুন বিভাগ
            </button>
          )}
        </div>
        <p className="section-hint">
          ডেটা না দেখালে &quot;ডেটা রিফ্রেশ করুন&quot; বাটনে ক্লিক করুন। 🔗 আইকনে ক্লিক করে ডাক্তারের বুকিং লিংক কপি করুন। 📷 এডিট থেকে ডাক্তারের ছবি যোগ করুন।
        </p>
        {departments.length === 0 ? (
          <div className="empty-state">এখনো কোনো বিভাগ যোগ করা হয়নি বা ডেটা লোড করা যায়নি।</div>
        ) : null}
        {departments.map((dept, i) => (
          <DepartmentCard
            key={dept.id}
            dept={dept}
            index={i}
            total={departments.length}
            checkedIds={new Set()}
            onEdit={() => onEditDept(dept)}
            onDelete={() => onDeleteDept(dept.id)}
            onMoveUp={() => onMoveDept(dept.id, -1)}
            onMoveDown={() => onMoveDept(dept.id, 1)}
            onAddDoctor={() => onAddDoctor(dept.id)}
            onEditDoctor={(doc) => onEditDoctor(dept.id, doc)}
            onDeleteDoctor={(docId) => onDeleteDoctor(dept.id, docId)}
            onMoveDoctorUp={(docId) => onMoveDoctor(dept.id, docId, -1)}
            onMoveDoctorDown={(docId) => onMoveDoctor(dept.id, docId, 1)}
            onToggleDoctorChecked={() => {}}
            onToggleAllChecked={() => {}}
            onShowDoctorLink={onShowDoctorLink}
            allowDeptDelete={isAdmin}
            allowDoctorDelete={isAdmin}
            showCheckbox={false}
            showSelectAll={false}
          />
        ))}
      </section>
    </div>
  );
}

// ==================================================
// ✅ MAIN COMPONENT — DoctorPanelBuilder
// ==================================================
export default function DoctorPanelBuilder() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || 'alafiyah_main';
  const { user, logout, loading: authLoading } = useAuth();

  const { can } = usePermission(); 

  const isSuperAdmin = user?.role === 'super-admin' || user?.role === 'super_admin';
  const isAdmin = user?.role === 'admin' || isSuperAdmin;
  const isSubAdmin = user?.role === 'sub-admin';
  const isEditor = user?.role === 'editor';
  const isModerator = user?.role === 'moderator';
  const isViewer = user?.role === 'viewer';
  const isGuest = !user;

  const isRestrictedRole = !!user && RESTRICTED_ROLES.includes(user.role);
  const canManagePanels = !isGuest && !isRestrictedRole;
  const isDoctorLoggedIn = !!user && user.designation === 'Doctor' && !!user.doctorId;

  const path = location.pathname;
  const bookingDoctorMatch = path.match(/^\/booking\/(.+)$/);
  const bookingDoctorId = bookingDoctorMatch ? bookingDoctorMatch[1] : null;
  const isDashboardRoute = path === '/dashboard' || path.startsWith('/dashboard/');
  const isMouRoute = path === '/mou' || path.startsWith('/mou/');

  let activeView;
  if (path === '/') activeView = 'preview';
  else if (bookingDoctorId) activeView = 'booking';
  else if (isDashboardRoute) activeView = 'dashboard';
  else if (isMouRoute) activeView = 'mou';
  else activeView = path.substring(1);

  const setActiveView = (view) => {
    if (view === 'preview') navigate('/');
    else navigate(`/${view}`);
  };

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [branding, setBranding] = useState(DEFAULT_BRANDING);
  const [showAuth, setShowAuth] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [panels, setPanels] = useState([]);
  const [activePanelId, setActivePanelId] = useState(null);
  const [footer, setFooter] = useState(DEFAULT_FOOTER);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState('idle');
  const [checkedIds, setCheckedIds] = useState(new Set());
  const [deptModal, setDeptModal] = useState(null);
  const [doctorModal, setDoctorModal] = useState(null);
  const [panelModal, setPanelModal] = useState(null);
  const [linkModalDoctor, setLinkModalDoctor] = useState(null);
  const [clearConfirm, setClearConfirm] = useState(false);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const debounceRef = useRef(null);
  const [reloadKey, setReloadKey] = useState(0);

  // ✅ One-time doctors state for EditPanel
  const [oneTimeDoctors, setOneTimeDoctors] = useState([]);

  const handleLogout = () => {
    logout();
    setTimeout(() => window.location.reload(), 100);
  };

  // ==================================================
  // ✅ Fast Parallel Data Load + Instant Local Cache (Stale-While-Revalidate)
  // ==================================================
  useEffect(() => {
    let cancelled = false;
    const hid = hospitalId || 'alafiyah_main';
    const CACHE_KEY = `alafiyah_panel_cache_${hid}`;

    const applyTargetPanel = (panelList) => {
      const params = new URLSearchParams(window.location.search);
      let targetDay = params.get('day');
      if (!targetDay) {
        const weekDays = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
        const now = new Date();
        const bd = new Date(now.getTime() + (now.getTimezoneOffset() + 360) * 60000);
        targetDay = weekDays[bd.getDay()];
      }
      const activePanel = panelList.find((p) => p.name === targetDay) || panelList[0];
      if (activePanel) {
        setActivePanelId(activePanel.id);
        setCheckedIds(new Set(activePanel.activeDoctorIds || []));
      }
    };

    // ✅ ১. ক্যাশ থাকলে সাথে সাথে UI দেখান (মোবাইলে <100ms লোড!)
    let hydratedFromCache = false;
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (Array.isArray(cached.depts) && Array.isArray(cached.panels) && cached.panels.length > 0) {
          setDepartments(cached.depts);
          setPanels(cached.panels);
          if (cached.footer) {
            setFooter(cached.footer);
            setBranding({
              name: cached.footer.hospitalName || 'আল আফিয়াহ হাসপাতাল',
              logo: cached.footer.logo || '/logo.png',
            });
          }
          applyTargetPanel(cached.panels);
          setLoading(false);
          hydratedFromCache = true;
        }
      }
    } catch {
      // ignore cache parse errors
    }

    const loadData = async () => {
      if (!hydratedFromCache) setLoading(true);
      try {
        let depts = [];
        let panelList = [];
        let footerData = null;

        // ✅ ২ক. index.html থেকে parallel REST prefetch থাকলে সাথে সাথে ব্যবহার (0ms SDK handshake wait!)
        let usedPrefetch = false;
        if (reloadKey === 0 && hid === 'alafiyah_main' && typeof window !== 'undefined' && window.__AF_PREFETCH__) {
          try {
            const prefetched = await window.__AF_PREFETCH__;
            window.__AF_PREFETCH__ = null;
            if (Array.isArray(prefetched) && prefetched[0]?.documents && prefetched[1]?.documents) {
              depts = prefetched[0].documents
                .map(parseFsRestDoc)
                .filter(Boolean)
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
              panelList = prefetched[1].documents.map(parseFsRestDoc).filter(Boolean);
              if (prefetched[2]?.fields) {
                footerData = parseFsRestDoc(prefetched[2]);
              }
              usedPrefetch = depts.length > 0 && panelList.length > 0;
            }
          } catch {
            usedPrefetch = false;
          }
        }

        // ✅ ২খ. Prefetch না থাকলে বা reload করলে Firestore SDK দিয়ে ৩টি রিকোয়েস্ট একসাথে প্যারালালে লোড
        if (!usedPrefetch) {
          const [deptSnapshot, panelSnapshot, footerSnap] = await Promise.all([
            getDocs(collection(db, 'hospitals', hid, 'departments')),
            getDocs(collection(db, 'hospitals', hid, 'panels')),
            getDoc(doc(db, 'hospitals', hid, 'footer', 'data')),
          ]);
          if (cancelled) return;

          depts = deptSnapshot.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
          panelList = panelSnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          if (footerSnap.exists()) {
            footerData = footerSnap.data();
          }
        }
        if (cancelled) return;

        setDepartments(depts);

        panelList.sort((a, b) => {
          const ai = DAY_NAMES.indexOf(a.name);
          const bi = DAY_NAMES.indexOf(b.name);
          return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
        });

        const defaultDeptOrder = depts.map((d) => d.id);
        panelList = panelList.map((p) => ({
          ...p,
          departmentOrder:
            p.departmentOrder && p.departmentOrder.length > 0
              ? p.departmentOrder
              : defaultDeptOrder,
        }));

        setPanels(panelList);

        if (footerData) {
          setFooter(footerData);
          setBranding({
            name: footerData.hospitalName || 'আল আফিয়াহ হাসপাতাল',
            logo: footerData.logo || '/logo.png',
          });
        }

        applyTargetPanel(panelList);

        // ✅ পরের ভিজিটের জন্য হালকা ক্যাশ আপডেট (base64 ছবি বাদ দিয়ে সর্বোচ্চ 300KB)
        try {
          const stripDataUri = (url) =>
            typeof url === 'string' && url.startsWith('data:') ? '' : url;
          const lightDepts = depts.map((dept) => ({
            ...dept,
            doctors: Array.isArray(dept.doctors)
              ? dept.doctors.map((d) => ({
                  ...d,
                  imageUrl: stripDataUri(d.imageUrl),
                  photo: stripDataUri(d.photo),
                }))
              : [],
          }));
          const lightFooter = footerData
            ? { ...footerData, logo: stripDataUri(footerData.logo) }
            : null;
          const payload = JSON.stringify({
            depts: lightDepts,
            panels: panelList,
            footer: lightFooter,
            ts: Date.now(),
          });
          if (payload.length <= 300000) {
            localStorage.setItem(CACHE_KEY, payload);
          } else {
            localStorage.removeItem(CACHE_KEY);
          }
        } catch {
          try {
            localStorage.removeItem(CACHE_KEY);
          } catch {
            // ignore
          }
        }
      } catch (error) {
        console.error('❌ ডেটা লোড ত্রুটি:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadData();
    return () => {
      cancelled = true;
    };
  }, [hospitalId, reloadKey]);

  // ==================================================
  // ✅ Subscribe to today's one-time doctors (ONLY for EditPanel when staff is editing)
  // ==================================================
  useEffect(() => {
    if (!hospitalId || !canManagePanels || activeView !== 'edit') return;
    const today = getBDTodayString();
    const unsub = subscribeToOneTimeDoctors(
      hospitalId,
      today,
      (list) => setOneTimeDoctors(list),
      (err) => console.warn('One-time doctors subscription error:', err)
    );
    return () => unsub();
  }, [hospitalId, canManagePanels, activeView]);

  // ✅ Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [path]);

  // ✅ ESC + body scroll lock
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  // ✅ শুধু '/admin' ট্যাবে গেলেই users লিস্ট লোড হবে (হোমপেজে অপ্রয়োজনীয় রিড বন্ধ)
  useEffect(() => {
    if (!isAdmin || !hospitalId || activeView !== 'admin') {
      return;
    }
    const loadUsers = async () => {
      try {
        const usersRef = collection(db, 'hospitals', hospitalId, 'users');
        const usersSnapshot = await getDocs(usersRef);
        const usersList = usersSnapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id, ...data,
            name: data.name || data.displayName || 'নাম নেই',
            designation: data.designation || data.role || '',
          };
        });
        setAllUsers(usersList);
      } catch (error) {
        console.error('❌ ইউজার লোড error:', error);
        setAllUsers([]);
      }
    };
    loadUsers();
  }, [isAdmin, hospitalId, activeView]);

  const saveDepartments = async (newDepts) => {
    if (!hospitalId) return;
    try {
      const oldSnapshot = await getDocs(collection(db, 'hospitals', hospitalId, 'departments'));
      const batch = writeBatch(db);
      oldSnapshot.forEach((doc) => batch.delete(doc.ref));
      newDepts.forEach((dept, index) => {
        const { id, ...deptData } = dept;
        const ref = doc(db, 'hospitals', hospitalId, 'departments', id || uid());
        batch.set(ref, { ...deptData, order: index });
      });
      await batch.commit();
    } catch (error) {
      console.error('saveDepartments error:', error);
    }
  };

  const savePanelToFirebase = async (panel) => {
    if (!hospitalId) return;
    try {
      await setDoc(doc(db, 'hospitals', hospitalId, 'panels', panel.id), panel);
    } catch (error) {
      console.error('savePanel error:', error);
    }
  };

  const deletePanelFromFirebase = async (panelId) => {
    if (!hospitalId) return;
    try {
      await deleteDoc(doc(db, 'hospitals', hospitalId, 'panels', panelId));
    } catch (error) {
      console.error('deletePanel error:', error);
    }
  };

  const saveFooter = async (newFooter) => {
    if (!hospitalId) return;
    try {
      await setDoc(doc(db, 'hospitals', hospitalId, 'footer', 'data'), newFooter);
    } catch (error) {
      console.error('saveFooter error:', error);
    }
  };

  const activePanel =
    panels.find((p) => p.id === activePanelId) ||
    (panels.length > 0 ? panels[0] : {
      id: 'empty', name: 'কোনো প্যানেল নেই', title: 'প্যানেল তৈরি করুন',
      activeDoctorIds: [], departmentOrder: [],
    });

  const allDoctorIds = departments.flatMap((d) => d.doctors?.map((doc) => doc.id) || []);
  const allChecked = allDoctorIds.length > 0 && allDoctorIds.every((id) => checkedIds.has(id));

  const handleApprove = async (userId) => {
    if (!hospitalId) return;
    try {
      await updateDoc(doc(db, 'hospitals', hospitalId, 'users', userId), { approved: true });
      setAllUsers((users) => users.map((u) => (u.id === userId ? { ...u, approved: true } : u)));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSetRole = async (userId, role) => {
    if (!hospitalId) return;
    try {
      await updateDoc(doc(db, 'hospitals', hospitalId, 'users', userId), { role });
      setAllUsers((users) => users.map((u) => (u.id === userId ? { ...u, role } : u)));
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!hospitalId) return;
    try {
      await deleteDoc(doc(db, 'hospitals', hospitalId, 'users', userId));
      setAllUsers((users) => users.filter((u) => u.id !== userId));
    } catch (e) {
      console.error(e);
    }
  };

  const updatePanel = (updater, immediate) => {
    const updated = updater(activePanel);
    const newPanels = panels.map((p) => (p.id === activePanelId ? updated : p));
    setPanels(newPanels);

    if (immediate) {
      setSaveStatus('saving');
      savePanelToFirebase(updated).then(() => setSaveStatus('saved')).catch(() => setSaveStatus('error'));
      setTimeout(() => setSaveStatus('idle'), 1500);
    } else {
      setSaveStatus('saving');
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        savePanelToFirebase(updated).then(() => setSaveStatus('saved')).catch(() => setSaveStatus('error'));
        setTimeout(() => setSaveStatus('idle'), 1500);
      }, 700);
    }
  };

  const updateDepartments = (updater, immediate) => {
    const newDepts = updater(departments);
    setDepartments(newDepts);

    if (immediate) {
      saveDepartments(newDepts);
    } else {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => saveDepartments(newDepts), 700);
    }
  };

  const handleUpdateTitle = (title) => updatePanel((p) => ({ ...p, title }), true);

  const handleUpdateFooter = (changes) => {
    const newFooter = { ...footer, ...changes };
    setFooter(newFooter);
    saveFooter(newFooter);
  };

  const handleUpdatePhone = (idx, value) => {
    const phones = [...footer.phones];
    phones[idx] = value;
    handleUpdateFooter({ phones });
  };

  const handleAddPhone = () => handleUpdateFooter({ phones: [...footer.phones, ''] });

  const handleRemovePhone = (idx) =>
    handleUpdateFooter({ phones: footer.phones.filter((_, i) => i !== idx) });

  const handleAddDept = () => setDeptModal({ mode: 'add' });
  const handleEditDept = (dept) => setDeptModal({ mode: 'edit', dept });

  const handleSaveDept = (fields) => {
    if (deptModal.mode === 'add') {
      const newDept = makeDepartment(fields);
      updateDepartments((d) => [...d, newDept], true);

      const newPanels = panels.map((p) => ({
        ...p,
        departmentOrder: [...(p.departmentOrder || []), newDept.id],
      }));
      setPanels(newPanels);
      newPanels.forEach((p) => savePanelToFirebase(p));
    } else {
      const deptId = deptModal.dept.id;
      updateDepartments(
        (d) => d.map((dept) => (dept.id === deptId ? { ...dept, ...fields } : dept)),
        true
      );
    }
    setDeptModal(null);
  };

  const handleDeleteDept = (deptId) => {
    const removedIds = departments.find((d) => d.id === deptId)?.doctors?.map((doc) => doc.id) || [];
    updateDepartments((d) => d.filter((dept) => dept.id !== deptId), true);

    const newPanels = panels.map((p) => ({
      ...p,
      activeDoctorIds: (p.activeDoctorIds || []).filter((id) => !removedIds.includes(id)),
      departmentOrder: (p.departmentOrder || []).filter((id) => id !== deptId),
    }));
    setPanels(newPanels);
    newPanels.forEach((p) => savePanelToFirebase(p));
  };

  // ✅ FIXED: Robust Department move logic
  const handleMoveDept = (deptId, dir) => {
    // বর্তমান প্যানেলের অর্ডার নিন, যদি খালি থাকে তবে ডিফল্ট অর্ডার নিন
    let currentOrder =
      activePanel.departmentOrder && activePanel.departmentOrder.length > 0
        ? [...activePanel.departmentOrder]
        : departments.map((d) => d.id);

    // যদি কোনো কারণে ডিপার্টমেন্ট লিস্টে নতুন ডিপার্টমেন্ট যুক্ত হয়ে departmentOrder-এ না থাকে, তবে সেগুলো অ্যাড করুন
    departments.forEach((d) => {
      if (!currentOrder.includes(d.id)) {
        currentOrder.push(d.id);
      }
    });

    const idx = currentOrder.indexOf(deptId);
    if (idx === -1) return;
    
    const ni = idx + dir;
    if (ni < 0 || ni >= currentOrder.length) return;

    // Swap positions
    [currentOrder[idx], currentOrder[ni]] = [currentOrder[ni], currentOrder[idx]];
    
    // Update panel immediately
    updatePanel((p) => ({ ...p, departmentOrder: currentOrder }), true);
  };

  const handleAddDoctor = (deptId) => setDoctorModal({ deptId, mode: 'add' });
  const handleEditDoctor = (deptId, doctor) => setDoctorModal({ deptId, mode: 'edit', doctor });

  const handleSaveDoctor = (fields) => {
    const deptId = doctorModal.deptId;

    if (doctorModal.mode === 'add') {
      const newDoctor = makeDoctor(fields);
      const updatedDepts = departments.map((dept) =>
        dept.id === deptId ? { ...dept, doctors: [...(dept.doctors || []), newDoctor] } : dept
      );
      setDepartments(updatedDepts);
      saveDepartments(updatedDepts);

      const newPanels = panels.map((p) =>
        p.id === activePanelId
          ? { ...p, activeDoctorIds: [...(p.activeDoctorIds || []), newDoctor.id] }
          : p
      );
      setPanels(newPanels);
      newPanels.forEach((p) => savePanelToFirebase(p));
      setCheckedIds((prev) => new Set([...prev, newDoctor.id]));
    } else {
      const doctorId = doctorModal.doctor.id;
      const updatedDepts = departments.map((dept) =>
        dept.id === deptId
          ? {
              ...dept,
              doctors: dept.doctors.map((doc) =>
                doc.id === doctorId ? { ...doc, ...fields } : doc
              ),
            }
          : dept
      );
      setDepartments(updatedDepts);
      saveDepartments(updatedDepts);
    }
    setDoctorModal(null);
  };

  const handleDeleteDoctor = (deptId, doctorId) => {
    const updatedDepts = departments.map((dept) =>
      dept.id === deptId
        ? { ...dept, doctors: dept.doctors.filter((doc) => doc.id !== doctorId) }
        : dept
    );
    setDepartments(updatedDepts);
    saveDepartments(updatedDepts);

    const newPanels = panels.map((p) => ({
      ...p,
      activeDoctorIds: (p.activeDoctorIds || []).filter((id) => id !== doctorId),
    }));
    setPanels(newPanels);
    newPanels.forEach((p) => savePanelToFirebase(p));

    setCheckedIds((prev) => {
      const newSet = new Set(prev);
      newSet.delete(doctorId);
      return newSet;
    });
  };

  const handleMoveDoctor = (deptId, doctorId, dir) => {
    const dept = departments.find((d) => d.id === deptId);
    if (!dept) return;
    const idx = dept.doctors.findIndex((doc) => doc.id === doctorId);
    const ni = idx + dir;
    if (ni < 0 || ni >= dept.doctors.length) return;

    const newDepts = departments.map((d) => {
      if (d.id !== deptId) return d;
      const newDoctors = [...d.doctors];
      [newDoctors[idx], newDoctors[ni]] = [newDoctors[ni], newDoctors[idx]];
      return { ...d, doctors: newDoctors };
    });
    updateDepartments(() => newDepts, true);
  };

  const handleToggleDoctorChecked = (doctorId) => {
    const newIds = checkedIds.has(doctorId)
      ? [...checkedIds].filter((id) => id !== doctorId)
      : [...checkedIds, doctorId];
    setCheckedIds(new Set(newIds));
    updatePanel((p) => ({ ...p, activeDoctorIds: newIds }), true);
  };

  const handleToggleDeptAllChecked = (deptId) => {
    const dept = departments.find((d) => d.id === deptId);
    if (!dept) return;

    const deptIds = dept.doctors.map((doc) => doc.id);
    const allCheckedDept = deptIds.every((id) => checkedIds.has(id));

    let newIds;
    if (allCheckedDept) newIds = [...checkedIds].filter((id) => !deptIds.includes(id));
    else newIds = [...checkedIds].filter((id) => !deptIds.includes(id)).concat(deptIds);

    setCheckedIds(new Set(newIds));
    updatePanel((p) => ({ ...p, activeDoctorIds: newIds }), true);
  };

  const handleToggleAll = () => {
    let newIds;
    if (allChecked) newIds = [];
    else newIds = allDoctorIds;
    setCheckedIds(new Set(newIds));
    updatePanel((p) => ({ ...p, activeDoctorIds: newIds }), true);
  };

  const handleSwitchPanel = (panelId) => {
    const panel = panels.find((p) => p.id === panelId);
    if (panel) {
      setActivePanelId(panelId);
      setCheckedIds(new Set(panel.activeDoctorIds || []));
    }
  };

  const handleAddPanel = async (fields) => {
    const defaultDeptOrder = departments.map((d) => d.id);
    const newPanel = {
      id: fields.name,
      name: fields.name,
      title: fields.title,
      activeDoctorIds: fields.duplicate
        ? [...(activePanel.activeDoctorIds || [])]
        : fields.selectedIds || [],
      departmentOrder: fields.duplicate
        ? [...(activePanel.departmentOrder || defaultDeptOrder)]
        : defaultDeptOrder,
    };

    await savePanelToFirebase(newPanel);
    setPanels([...panels, newPanel]);
    setActivePanelId(newPanel.id);
    setCheckedIds(new Set(newPanel.activeDoctorIds));
    setPanelModal(null);
  };

  const handleRenamePanel = (fields) => {
    const panelId = panelModal.panel.id;
    const updated = panels.map((p) => (p.id === panelId ? { ...p, name: fields.name } : p));
    setPanels(updated);
    savePanelToFirebase(updated.find((p) => p.id === panelId));
    setPanelModal(null);
  };

  const handleDeletePanel = async (panelId) => {
    if (panels.length <= 1) return;
    await deletePanelFromFirebase(panelId);
    const remaining = panels.filter((p) => p.id !== panelId);
    setPanels(remaining);
    if (activePanelId === panelId) {
      setActivePanelId(remaining[0].id);
      setCheckedIds(new Set(remaining[0].activeDoctorIds || []));
    }
  };

  const handleSavePanel = (fields) => {
    if (panelModal.mode === 'add') handleAddPanel(fields);
    else handleRenamePanel(fields);
  };

  const handleRefreshData = () => setReloadKey((prev) => prev + 1);

  const handleShowDoctorLink = (doctor) => {
    setLinkModalDoctor(doctor);
  };

  // ==================================================
  // ✅ NEW: Dynamic Authorization based on Permission Matrix
  // ==================================================
  const getIsAuthorized = () => {
    // সব পাবলিক রুট
    if (path === '/' || path === '/booking' || path === '/preview' || path === '/login') {
      return true;
    }
    if (path === '/mou' || path.startsWith('/mou/')) {
      return !!user;
    }
    if (bookingDoctorId) {
      return true;
    }

    // ✅ Permission Matrix-এ দেওয়া পারমিশনের উপর ভিত্তি করে রুট প্রোটেকশন
    if (path === '/edit') {
      return can('booking.edit') || can('doctor.edit') || can('user.permission_manage');
    }
    
    if (path === '/doctors') {
      return can('doctor.view') || can('user.view');
    }
    
    if (isDashboardRoute) {
      return can('dashboard.view') || can('statistics.view') || can('booking.view');
    }
    
    if (path === '/admin') {
      return can('user.view') || can('user.permission_manage');
    }

    return false;
  };

  const isPublicFastRoute =
    path === '/' || path === '/booking' || path === '/preview' || Boolean(bookingDoctorId);

  // ✅ পাবলিক হোম/বুকিং পেজ authLoading-এর জন্য আটকে থাকবে না (মোবাইলে ইনস্ট্যান্ট ওপেন!)
  if (authLoading && !isPublicFastRoute) {
    return (<><style>{CSS}</style><AppShellSkeleton /></>);
  }

  if (loading) {
    return (<><style>{CSS}</style><AppShellSkeleton /></>);
  }

  if (path === '/login') {
    if (user) return <Navigate to="/my-bookings" replace />;
    return (
      <div className="dpb">
        <style>{CSS}</style>
        <Suspense fallback={<AppShellSkeleton />}>
          <AuthPage onClose={() => navigate('/')} />
        </Suspense>
      </div>
    );
  }

  if (!getIsAuthorized()) {
    return (
      <Suspense fallback={<AppShellSkeleton />}>
        <NotFoundPage />
      </Suspense>
    );
  }

  const isDirectBookingView = !!bookingDoctorId;

  return (
    <div className="dpb">
      <style>{CSS}</style>

      {!isDirectBookingView && (
        <Header
          branding={branding}
          user={user}
          isGuest={isGuest}
          isAdmin={isAdmin}
          isSubAdmin={isSubAdmin}
          isEditor={isEditor}
          isModerator={isModerator}
          isDoctorLoggedIn={isDoctorLoggedIn}
          activeView={activeView}
          onSetView={setActiveView}
          onGoLogin={() => navigate('/login')}
          onLogout={handleLogout}
          onGoHome={() => navigate('/')}
          onGoDoctorDashboard={() => navigate('/doctor')}
          onGoMyBookings={() => navigate('/my-bookings')}
          onGoMou={() => navigate('/mou')}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          onShowOverrideModal={() => setShowOverrideModal(true)}
        />
      )}

      {!isDirectBookingView && activeView === 'edit' && (
        <PanelSwitcher
          panels={panels}
          activePanelId={activePanelId}
          onSwitch={handleSwitchPanel}
          onAdd={canManagePanels ? () => setPanelModal({ mode: 'add', departments }) : () => {}}
          onRename={canManagePanels ? (panel) => setPanelModal({ mode: 'rename', panel }) : () => {}}
          onDelete={isAdmin ? handleDeletePanel : () => {}}
          isReadOnly={isGuest}
          canManagePanels={canManagePanels}
        />
      )}

      {activeView === 'booking' && (
        <Suspense
          fallback={
            <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
              <Loader2 size={32} className="spin" />
              <p style={{ marginTop: 12, fontSize: 14 }}>বুকিং পেজ লোড হচ্ছে...</p>
            </div>
          }
        >
          <BookingSystem
            departments={departments}
            panels={panels}
            preselectedDoctorId={bookingDoctorId}
            onBack={() => {
              if (bookingDoctorId) navigate('/');
              else setActiveView('preview');
            }}
          />
        </Suspense>
      )}

      {activeView === 'preview' && (
        <>
          <PreviewPanel
            panel={activePanel}
            panels={panels}
            departments={departments}
            checkedIds={checkedIds}
            footer={footer}
            user={user}
            panelSwitcherSlot={
              !isDirectBookingView ? (
                <PanelSwitcher
                  panels={panels}
                  activePanelId={activePanelId}
                  onSwitch={handleSwitchPanel}
                  onAdd={canManagePanels ? () => setPanelModal({ mode: 'add', departments }) : () => {}}
                  onRename={canManagePanels ? (panel) => setPanelModal({ mode: 'rename', panel }) : () => {}}
                  onDelete={isAdmin ? handleDeletePanel : () => {}}
                  isReadOnly={isGuest}
                  canManagePanels={canManagePanels}
                />
              ) : null
            }
          />
          <Suspense fallback={null}>
            <HomeLatestBlogSection />
          </Suspense>
        </>
      )}

            {activeView === 'edit' && !isGuest && can('booking.edit') && (
        <EditPanel
          panel={activePanel}
          departments={departments}
          footer={footer}
          checkedIds={checkedIds}
          allChecked={allChecked}
          onUpdateTitle={handleUpdateTitle}
          onUpdateFooter={handleUpdateFooter}
          onUpdatePhone={handleUpdatePhone}
          onAddPhone={handleAddPhone}
          onRemovePhone={handleRemovePhone}
          onAddDept={handleAddDept}
          onEditDept={handleEditDept}
          onDeleteDept={can('doctor.delete') ? handleDeleteDept : () => {}}
          onMoveDept={handleMoveDept}
          onAddDoctor={handleAddDoctor}
          onEditDoctor={handleEditDoctor}
          onDeleteDoctor={() => {}}
          onMoveDoctor={handleMoveDoctor}
          onToggleDoctorChecked={handleToggleDoctorChecked}
          onToggleDeptAllChecked={handleToggleDeptAllChecked}
          onToggleAll={handleToggleAll}
          clearConfirm={clearConfirm}
          onClearAll={() => {}}
          onGoPreview={() => setActiveView('preview')}
          onShowDoctorLink={handleShowDoctorLink}
          oneTimeDoctors={oneTimeDoctors}
          onShowOverrideModal={() => setShowOverrideModal(true)}
        />
      )}

        {activeView === 'doctors' && can('doctor.view') && (
        <ManageDoctorsView
          departments={departments}
          onAddDept={handleAddDept}
          onEditDept={handleEditDept}
          onDeleteDept={handleDeleteDept}
          onMoveDept={handleMoveDept}
          onAddDoctor={handleAddDoctor}
          onEditDoctor={handleEditDoctor}
          onDeleteDoctor={handleDeleteDoctor}
          onMoveDoctor={handleMoveDoctor}
          isAdmin={can('doctor.delete')} 
          onRefreshData={handleRefreshData}
          onShowDoctorLink={handleShowDoctorLink}
        />
      )}

      {activeView === 'admin' && can('user.view') && (
        <AdminPanel
          users={allUsers}
          onApprove={handleApprove}
          onSetRole={handleSetRole}
          onDeleteUser={handleDeleteUser}
          viewerIsSuperAdmin={isSuperAdmin}
        />
      )}

      {activeView === 'dashboard' && (can('dashboard.view') || can('statistics.view') || can('booking.view')) && (
        <Suspense
          fallback={
            <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
              <Loader2 size={32} className="spin" />
              <p style={{ marginTop: 12, fontSize: 14 }}>ড্যাশবোর্ড লোড হচ্ছে...</p>
            </div>
          }
        >
          <AdminDashboard user={user} />
        </Suspense>
      )}

      {activeView === 'mou' && (
        <Suspense
          fallback={
            <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
              <Loader2 size={32} className="spin" />
              <p style={{ marginTop: 12, fontSize: 14 }}>MOU লোড হচ্ছে...</p>
            </div>
          }
        >
          <MoUClientManager user={user} />
        </Suspense>
      )}

      {showAuth && (
        <Suspense fallback={null}>
          <AuthPage onClose={() => setShowAuth(false)} />
        </Suspense>
      )}

      {deptModal && (
        <DepartmentModal
          initial={deptModal.mode === 'edit' ? deptModal.dept : null}
          onSave={handleSaveDept}
          onClose={() => setDeptModal(null)}
        />
      )}

      {doctorModal && (
        <DoctorModal
          initial={doctorModal.mode === 'edit' ? doctorModal.doctor : null}
          onSave={handleSaveDoctor}
          onClose={() => setDoctorModal(null)}
        />
      )}

      {panelModal && (
        <PanelModal
          mode={panelModal.mode}
          initial={panelModal.mode === 'rename' ? panelModal.panel : null}
          activeDeptCount={activePanel.activeDoctorIds?.length || 0}
          departments={departments}
          onSave={handleSavePanel}
          onClose={() => setPanelModal(null)}
        />
      )}

      {linkModalDoctor && (
        <DoctorLinkModal
          doctor={linkModalDoctor}
          onClose={() => setLinkModalDoctor(null)}
        />
      )}

      {showOverrideModal && (
        <Suspense fallback={null}>
          <DoctorOverrideModal
            departments={departments}
            onClose={() => setShowOverrideModal(false)}
          />
        </Suspense>
      )}

      {/* ✅ Unified Desktop & Site-Wide 4-Column Slate Footer (hidden on Admin Dashboard for clean SaaS shell) */}
      {activeView !== 'dashboard' && <SiteFooter />}
    </div>
  );
}
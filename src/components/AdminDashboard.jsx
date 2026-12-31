// src/components/AdminDashboard.jsx
import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { OverviewSkeleton } from './ui/SkeletonScreens';
import { useHospital } from '../context/HospitalContext';
import { useAuth } from '../context/AuthContext';
import { usePermission } from '../context/PermissionContext';
import { isSuperAdminRole } from '../utils/permissions';
import { getUserPresence, toBnNumber } from '../utils/userPresence';
import UserPresenceBadge from './admin/UserPresenceBadge';
import { db, updateDoc, doc, collection, getDocs, getDoc, onSnapshot, query, where } from '../firebase';
import {
  Shield,
  Search,
  UserCheck,
  BarChart3,
  Bot,
  Star,
  FlaskConical,
  Megaphone,
  MessageSquare,
  Mail,
  Droplets,
  LayoutDashboard,
  ClipboardList,
  TrendingUp,
  MapPin,
  Activity,
  Archive,
  Sun,
  Moon,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  CalendarPlus,
  Baby,
  FileScan,
  Tags,
} from 'lucide-react';
import './admin/adminShell.css';
import {
  updateAppointmentStatus,
  archiveAppointment,
  restoreAppointment,
  permanentlyDeleteArchived,
} from '../services/appointmentService';
import {
  subscribeToActivityLogs,
  logActivity,
  LOG_MODULES,
  LOG_ACTIONS,
} from '../services/activityLogService';
import LogEntry from './admin/LogEntry';
import {
  formatBDDateString,
  getBDTodayString,
  getBDOffsetDateString,
  normalizeBookingDate,
  normalizeAppointmentStatus,
} from '../utils/bdDate';

// ==================================================
// ✅ Lazy Load Components
// ==================================================
const AppointmentsTable = lazy(() => import('./admin/AppointmentsTable'));
const Overview = lazy(() => import('./admin/Overview'));
const MarketingTeamManager = lazy(() => import('./admin/MarketingTeamManager'));
const MarketingReport = lazy(() => import('./admin/MarketingReport'));
const LocationManager = lazy(() => import('./admin/LocationManager'));
const UserAccessManager = lazy(() => import('./admin/UserAccessManager'));
const ProfileEditRequests = lazy(() => import('./admin/ProfileEditRequests'));
const AnalyticsDashboard = lazy(() => import('./admin/AnalyticsDashboard'));
const ReviewManager = lazy(() => import('./admin/ReviewManager'));
const DiagnosticManager = lazy(() => import('./admin/DiagnosticManager'));
const BlogManager = lazy(() => import('./admin/BlogManager'));
const ChatbotAnalytics = lazy(() => import('./admin/ChatbotAnalytics'));
const SmsCampaignManager = lazy(() => import('./admin/SmsCampaignManager'));
const EmailMarketingManager = lazy(() => import('./admin/EmailMarketingManager'));
const BloodCampManager = lazy(() => import('./admin/BloodCampManager'));
const PregnancyCareManager = lazy(() => import('./admin/PregnancyCareManager'));
const PrescriptionQuoteManager = lazy(() => import('./admin/PrescriptionQuoteManager'));

// ==================================================
// ✅ Tab Loader
// ==================================================
const TabLoader = () => (
  <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b', background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
    <div style={{ display: 'inline-block', width: '32px', height: '32px', border: '3px solid #e2e8f0', borderTopColor: '#1c5fa8', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    <p style={{ marginTop: '12px', fontSize: '14px' }}>লোড হচ্ছে...</p>
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

class SafeArea extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', color: '#dc2626' }}>
          ⚠️ এই অংশ লোড করতে সমস্যা হয়েছে
        </div>
      );
    }
    return this.props.children;
  }
}

// ==================================================
// ✅ AdminPanel — User Management (Email visible)
// ==================================================
function AdminPanel({
  users = [],
  departments = [],
  onApprove,
  onSetRole,
  onAssignDoctor,
  onDeleteUser,
  viewerIsSuperAdmin = false,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [assigningUid, setAssigningUid] = useState('');
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [presenceNowMs, setPresenceNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!viewerIsSuperAdmin) return undefined;
    const id = window.setInterval(() => setPresenceNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, [viewerIsSuperAdmin]);

  const allDoctors = useMemo(() => {
    const out = [];
    (departments || []).forEach((dept) => {
      (dept.doctors || []).forEach((docItem) => {
        if (docItem?.id) {
          out.push({
            id: docItem.id,
            name: docItem.name || docItem.nameEn || 'ডাক্তার',
            deptName: dept.name || '',
            specialty: docItem.specialty || '',
          });
        }
      });
    });
    return out;
  }, [departments]);

  const doctorById = useMemo(() => {
    const map = {};
    allDoctors.forEach((d) => { map[d.id] = d; });
    return map;
  }, [allDoctors]);

  const openDoctorWhatsAppInvite = (u, assignedDoc) => {
    const docName = assignedDoc?.name || u.doctorName || u.name || 'ডাক্তার';
    const rawPhone = String(u.mobile || '').replace(/\D/g, '');
    const waPhone = rawPhone.length >= 10
      ? (rawPhone.startsWith('880') ? rawPhone : rawPhone.startsWith('0') ? `88${rawPhone}` : `880${rawPhone}`)
      : '';
    const msg = encodeURIComponent(
      `আসসালামু আলাইকুম ${docName} স্যার/ম্যাডাম,\n\n` +
      `আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারের অনলাইন ডক্টর পোর্টালে আপনার অ্যাকাউন্টটি সক্রিয় করা হয়েছে।\n` +
      `লগইন লিংক: https://doctors.alafiyahhospital.com/doctor\n` +
      `লগইন ইমেইল/মোবাইল: ${u.email || u.mobile || 'আপনার রেজিস্টার্ড অ্যাকাউন্ট'}\n\n` +
      `এখান থেকে প্রতিদিন লাইভ রোগীর সিরিয়াল, ফলো-আপ নোট, চেম্বার শিডিউল ও আপনার ডিজিটাল ভিজিটিং কার্ড (QR সহ) দেখতে পারবেন।\n— আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম`
    );
    const url = waPhone ? `https://wa.me/${waPhone}?text=${msg}` : `https://wa.me/?text=${msg}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const visibleUsers = useMemo(
    () => (viewerIsSuperAdmin ? users : users.filter((u) => !isSuperAdminRole(u.role))),
    [users, viewerIsSuperAdmin]
  );

  const onlineUsersCount = useMemo(() => {
    if (!viewerIsSuperAdmin) return 0;
    return visibleUsers.filter(
      (u) => !isSuperAdminRole(u.role) && getUserPresence(u, presenceNowMs).isOnline
    ).length;
  }, [visibleUsers, viewerIsSuperAdmin, presenceNowMs]);

  const filteredUsers = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    const list = visibleUsers.filter((u) => {
      if (viewerIsSuperAdmin && onlyOnline) {
        if (isSuperAdminRole(u.role) || !getUserPresence(u, presenceNowMs).isOnline) {
          return false;
        }
      }
      if (!term) return true;
      return (
        (u.name || '').toLowerCase().includes(term) ||
        (u.email || '').toLowerCase().includes(term) ||
        (u.designation || '').toLowerCase().includes(term) ||
        (u.doctorName || '').toLowerCase().includes(term) ||
        (u.role || '').toLowerCase().includes(term) ||
        (u.id || '').toLowerCase().includes(term)
      );
    });
    if (viewerIsSuperAdmin) {
      return [...list].sort((a, b) => {
        const pa = getUserPresence(a, presenceNowMs);
        const pb = getUserPresence(b, presenceNowMs);
        if (pa.isOnline !== pb.isOnline) return pa.isOnline ? -1 : 1;
        return pb.sortTs - pa.sortTs;
      });
    }
    return list;
  }, [visibleUsers, searchTerm, viewerIsSuperAdmin, onlyOnline, presenceNowMs]);

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h3 style={{ margin: 0, color: '#1e293b', fontSize: '17px' }}>ইউজার ম্যানেজমেন্ট</h3>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748b' }}>
            রেজিস্ট্রেশন করা ইউজারদের এপ্রুভ, রোল সেট ও ডিলিট করুন।
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {viewerIsSuperAdmin && (
            <button
              type="button"
              onClick={() => setOnlyOnline((prev) => !prev)}
              title="শুধু এখন অনলাইন থাকা ইউজার দেখুন (শুধুমাত্র সুপার অ্যাডমিনের জন্য)"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: onlyOnline ? '#166534' : '#dcfce7',
                color: onlyOnline ? '#ffffff' : '#166534',
                border: '1px solid #86efac',
                padding: '5px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: onlyOnline ? '#86efac' : '#16a34a',
                }}
              />
              <span>
                {onlyOnline
                  ? `শুধু অনলাইন (${toBnNumber(onlineUsersCount)})`
                  : `এখন অনলাইন: ${toBnNumber(onlineUsersCount)} জন`}
              </span>
            </button>
          )}
          <span style={{ background: '#eff6ff', color: '#1c5fa8', padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700' }}>
            মোট: {visibleUsers.length} জন
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', borderRadius: '8px', padding: '4px 12px', marginBottom: '16px', maxWidth: '420px' }}>
        <Search size={16} color="#64748b" />
        <input
          type="text"
          placeholder="নাম / ইমেইল / রোল / ডেসিগনেশন সার্চ..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ border: 'none', background: 'transparent', color: '#0f172a', outline: 'none', padding: '8px 10px', fontSize: '13.5px', width: '100%', fontFamily: 'inherit' }}
        />
      </div>

      {users.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>এখনো কোনো ইউজার রেজিস্ট্রেশন করে নি।</div>
      ) : filteredUsers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>"{searchTerm}" এর সাথে মিলে এমন কোনো ইউজার নেই।</div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '900px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e6ee', textAlign: 'left', background: '#f8fafc', color: '#475569', fontSize: '12.5px' }}>
                <th style={{ padding: '12px 10px' }}>নাম</th>
                <th style={{ padding: '12px 10px' }}>ইমেইল</th>
                <th style={{ padding: '12px 10px' }}>ডেসিগনেশন / ডাক্তার অ্যাসাইন</th>
                <th style={{ padding: '12px 10px' }}>রোল</th>
                {viewerIsSuperAdmin && (
                  <th style={{ padding: '12px 10px' }}>এক্টিভ স্ট্যাটাস</th>
                )}
                <th style={{ padding: '12px 10px' }}>স্ট্যাটাস</th>
                <th style={{ padding: '12px 10px' }}>অ্যাকশন</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => {
                const isDocRole = u.role === 'doctor' || u.designation === 'Doctor' || Boolean(u.doctorId);
                const assignedDoc = u.doctorId ? doctorById[u.doctorId] : null;
                return (
                <tr key={u.id} style={{ borderBottom: '1px solid #eef1f7', fontSize: '13.5px' }}>
                  <td style={{ padding: '12px 10px', fontWeight: '600', color: '#1e293b' }}>
                    {u.name || u.displayName || 'নাম নেই'}
                    {u.mobile && (
                      <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: '500', marginTop: '2px' }}>
                        {u.mobile}
                      </div>
                    )}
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
                  <td style={{ padding: '12px 10px', color: '#64748b', fontSize: '12.5px', minWidth: '220px' }}>
                    {isDocRole ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <select
                          value={u.doctorId || ''}
                          disabled={assigningUid === u.id}
                          onChange={async (e) => {
                            const selectedId = e.target.value;
                            const docObj = selectedId ? doctorById[selectedId] || null : null;
                            if (!onAssignDoctor) return;
                            setAssigningUid(u.id);
                            try {
                              await onAssignDoctor(u.id, docObj);
                            } finally {
                              setAssigningUid('');
                            }
                          }}
                          style={{
                            padding: '6px 9px',
                            borderRadius: '8px',
                            border: u.doctorId ? '1.5px solid #0d9488' : '1.5px solid #f59e0b',
                            fontSize: '12.5px',
                            background: u.doctorId ? '#f0fdfa' : '#fffbeb',
                            color: '#06202f',
                            fontWeight: '600',
                            fontFamily: 'inherit',
                            cursor: 'pointer',
                            maxWidth: '260px',
                          }}
                        >
                          <option value="">-- ডাক্তার প্রোফাইল সিলেক্ট করুন --</option>
                          {allDoctors.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} ({d.deptName})
                            </option>
                          ))}
                        </select>
                        {u.doctorId ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#0f766e' }}>
                              ✓ লিংকড: {assignedDoc?.name || u.doctorName || u.doctorId}
                            </span>
                            <button
                              type="button"
                              onClick={() => openDoctorWhatsAppInvite(u, assignedDoc)}
                              style={{
                                padding: '3px 9px',
                                borderRadius: '999px',
                                border: '1px solid #bbf7d0',
                                background: '#dcfce7',
                                color: '#166534',
                                fontSize: '11.5px',
                                fontWeight: '700',
                                cursor: 'pointer',
                                fontFamily: 'inherit',
                              }}
                              title="ডাক্তারকে WhatsApp-এ লগইন ইনভাইট পাঠান"
                            >
                              📲 WhatsApp ইনভাইট
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '11.5px', color: '#b45309', fontWeight: '600' }}>
                            ⚠️ এখনো কোনো ডাক্তার প্রোফাইল লিংক করা হয়নি
                          </span>
                        )}
                      </div>
                    ) : (
                      u.designation || <span style={{ color: '#cbd5e1' }}>—</span>
                    )}
                  </td>
                  <td style={{ padding: '12px 10px' }}>
                    <select
                      value={u.role || 'pending'}
                      onChange={(e) => onSetRole(u.id, e.target.value)}
                      style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #e2e6ee', fontSize: '13px', background: '#fff', color: '#0f172a', fontFamily: 'inherit', cursor: 'pointer' }}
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
                  {viewerIsSuperAdmin && (
                    <td style={{ padding: '12px 10px' }}>
                      <UserPresenceBadge user={u} nowMs={presenceNowMs} />
                    </td>
                  )}
                  <td style={{ padding: '12px 10px' }}>
                    {u.approved ? (
                      <span style={{ color: '#166534', fontWeight: '700', background: '#dcfce7', padding: '3px 10px', borderRadius: '20px', fontSize: '11.5px' }}>এপ্রুভড</span>
                    ) : (
                      <span style={{ color: '#991b1b', fontWeight: '700', background: '#fee2e2', padding: '3px 10px', borderRadius: '20px', fontSize: '11.5px' }}>পেন্ডিং</span>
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
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ==================================================
// ✅ Dashboard Tab ↔ Clean URL Slug Mapping
// ==================================================
const TAB_TO_SLUG = {
  overview: 'overview',
  appointments: 'appointments',
  diagnostics: 'diagnostics',
  prescription_quote: 'prescription-quote',
  test_prices: 'test-prices',
  sms_marketing: 'sms-marketing',
  email_marketing: 'email-marketing',
  blood_camp: 'blood-camp',
  marketing: 'marketing',
  blog: 'blog',
  pregnancy_care: 'pregnancy-care',
  reviews: 'reviews',
  profile_requests: 'profile-requests',
  analytics: 'analytics',
  chatbot_analytics: 'chatbot-analytics',
  locations: 'locations',
  user_access: 'user-access',
  logs: 'activity-log',
  archived: 'archived',
};

const SLUG_TO_TAB = {
  '': 'overview',
  overview: 'overview',
  appointments: 'appointments',
  bookings: 'appointments',
  diagnostics: 'diagnostics',
  'prescription-quote': 'prescription_quote',
  prescription_quote: 'prescription_quote',
  'test-prices': 'test_prices',
  test_prices: 'test_prices',
  'sms-marketing': 'sms_marketing',
  sms_marketing: 'sms_marketing',
  'email-marketing': 'email_marketing',
  email_marketing: 'email_marketing',
  'blood-camp': 'blood_camp',
  blood_camp: 'blood_camp',
  marketing: 'marketing',
  'marketing-report': 'marketing',
  blog: 'blog',
  'pregnancy-care': 'pregnancy_care',
  pregnancy_care: 'pregnancy_care',
  reviews: 'reviews',
  'profile-requests': 'profile_requests',
  profile_requests: 'profile_requests',
  analytics: 'analytics',
  'chatbot-analytics': 'chatbot_analytics',
  chatbot_analytics: 'chatbot_analytics',
  locations: 'locations',
  'user-access': 'user_access',
  user_access: 'user_access',
  'activity-log': 'logs',
  logs: 'logs',
  archived: 'archived',
};

function resolveDashboardRoute(pathname = '') {
  const cleanPath = String(pathname || '').replace(/\/+$/, '');
  if (!cleanPath.startsWith('/dashboard/')) {
    return { tab: 'overview', showArchived: false };
  }
  const slug = cleanPath.slice('/dashboard/'.length).split('/')[0].toLowerCase();
  const mapped = SLUG_TO_TAB[slug] || 'overview';
  if (mapped === 'archived') {
    return { tab: 'appointments', showArchived: true };
  }
  return { tab: mapped, showArchived: false };
}

function getDashboardRoutePath(itemId) {
  const slug = TAB_TO_SLUG[itemId] || 'overview';
  return `/dashboard/${slug}`;
}

// ==================================================
// ✅ MAIN COMPONENT
// ==================================================
export default function AdminDashboard({ user: propUser }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || 'alafiyah_main';
  const { user: authUser } = useAuth();
  const user = propUser || authUser;

  const { can } = usePermission();

  const initialRoute = resolveDashboardRoute(location.pathname);

  const [appointments, setAppointments] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState(initialRoute.tab);
  const [showArchived, setShowArchived] = useState(initialRoute.showArchived);

  // ✅ Keep active dashboard tab in sync with browser URL (/dashboard/:slug)
  useEffect(() => {
    const resolved = resolveDashboardRoute(location.pathname);
    setTab(resolved.tab);
    setShowArchived(resolved.showArchived);
  }, [location.pathname]);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('alafiyah_admin_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('alafiyah_admin_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [quickJumpTerm, setQuickJumpTerm] = useState('');
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);
  const [bookingDrillFilter, setBookingDrillFilter] = useState(null);
  const [marketingTeam, setMarketingTeam] = useState([]);
  const [startDate, setStartDate] = useState('2020-01-01');
  const [endDate, setEndDate] = useState('2030-12-31');
  const [filterPreset, setFilterPreset] = useState('all');
  const [departments, setDepartments] = useState([]);
  const [panels, setPanels] = useState([]);
  const [pendingProfileRequests, setPendingProfileRequests] = useState(0);
  const [pendingReviews, setPendingReviews] = useState(0);
  const [pendingDiagnosticRequests, setPendingDiagnosticRequests] = useState(0);

  const [logUserFilter, setLogUserFilter] = useState('all');
  const [logModuleFilter, setLogModuleFilter] = useState('all');
  const [logActionFilter, setLogActionFilter] = useState('all');

  useEffect(() => {
    if (!hospitalId) return;
    let mounted = true;
    setLoading(true);

    const loadAll = async () => {
      try {
        const teamRef = doc(db, 'hospitals', hospitalId, 'settings', 'marketingTeam');
        const teamSnap = await getDoc(teamRef);
        if (mounted && teamSnap.exists()) {
          setMarketingTeam(teamSnap.data().members || []);
        }
      } catch (err) {
        console.error('❌ Load error:', err);
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadAll();
    return () => {
      mounted = false;
    };
  }, [hospitalId]);

  useEffect(() => {
    if (!hospitalId) return;
    const ref = collection(db, 'hospitals', hospitalId, 'appointments');
    const unsub = onSnapshot(
      ref,
      (snapshot) => {
        const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setAppointments(data);
      },
      (err) => {
        console.error('Appointments listener error:', err);
      }
    );
    return () => unsub();
  }, [hospitalId]);

  // ✅ One-time parallel fetch for departments & panels (avoids constant realtime reads)
  useEffect(() => {
    if (!hospitalId) return;
    let mounted = true;
    Promise.all([
      getDocs(collection(db, 'hospitals', hospitalId, 'departments')),
      getDocs(collection(db, 'hospitals', hospitalId, 'panels')),
      getDocs(
        query(
          collection(db, 'hospitals', hospitalId, 'doctorReviews'),
          where('status', '==', 'pending')
        )
      ).catch(() => null),
      getDocs(
        query(
          collection(db, 'hospitals', hospitalId, 'diagnosticBookings'),
          where('status', '==', 'pending')
        )
      ).catch(() => null),
    ])
      .then(([deptSnap, panelSnap, pendingRevSnap, pendingDiagSnap]) => {
        if (!mounted) return;
        const depts = deptSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setDepartments(depts);
        setPanels(panelSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        if (pendingRevSnap) {
          setPendingReviews(pendingRevSnap.size);
        }
        if (pendingDiagSnap) {
          const realDiagnosticPending = pendingDiagSnap.docs.filter((d) => {
            const data = d.data() || {};
            return (
              data.source !== 'pregnancy_care_app' &&
              !String(d.id || '').startsWith('preg_') &&
              data.serviceName !== 'আল-আফিয়াহ প্রেগন্যান্সি কেয়ার'
            );
          }).length;
          setPendingDiagnosticRequests(realDiagnosticPending);
        }
      })
      .catch((err) => console.error('❌ Departments/Panels load error:', err));

    return () => {
      mounted = false;
    };
  }, [hospitalId]);

  const canViewUsers = can('user.view');
  const isViewerSuperAdmin = isSuperAdminRole(user?.role);
  useEffect(() => {
    if (!hospitalId || !canViewUsers) {
      setAllUsers([]);
      return undefined;
    }

    const mapUsersSnapshot = (snapshot) => {
      const list = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          name: data.name || data.displayName || 'নাম নেই',
          designation: data.designation || '',
          email: data.email || '',
        };
      });
      list.sort((a, b) => {
        const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tb - ta;
      });
      setAllUsers(list);
    };

    // Real-time presence updates ONLY for Super Admin while viewing the Users tab
    if (isViewerSuperAdmin && activeTab === 'users') {
      const unsub = onSnapshot(
        collection(db, 'hospitals', hospitalId, 'users'),
        mapUsersSnapshot,
        (err) => {
          console.error('❌ Users live listener error:', err);
        }
      );
      return () => unsub();
    }

    let mounted = true;
    getDocs(collection(db, 'hospitals', hospitalId, 'users'))
      .then((snapshot) => {
        if (!mounted) return;
        mapUsersSnapshot(snapshot);
      })
      .catch((err) => {
        console.error('❌ Users load error:', err);
        if (mounted) setAllUsers([]);
      });
    return () => {
      mounted = false;
    };
  }, [hospitalId, canViewUsers, isViewerSuperAdmin, activeTab]);

  // ✅ Only listen to PENDING profile edit requests (not all historical docs)
  useEffect(() => {
    if (!hospitalId) return;
    if (!(isSuperAdminRole(user?.role) || user?.role === 'admin' || user?.role === 'sub-admin')) return;

    const reqQuery = query(
      collection(db, 'hospitals', hospitalId, 'profileEditRequests'),
      where('status', '==', 'pending')
    );
    const unsub = onSnapshot(
      reqQuery,
      (snap) => {
        setPendingProfileRequests(snap.size);
      },
      (err) => console.warn('profile requests count listener error:', err.message)
    );
    return () => unsub();
  }, [hospitalId, user?.role]);

  const refreshData = async () => {
    if (!hospitalId) return;
    try {
      const ref = collection(db, 'hospitals', hospitalId, 'appointments');
      const snapshot = await getDocs(ref);
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setAppointments(data);
    } catch (err) {
      console.error('❌ Silent refresh error:', err);
    }
  };

  useEffect(() => {
    if (!hospitalId || tab !== 'logs' || !can('activity_log.view')) return;
    setLogsLoading(true);
    const unsub = subscribeToActivityLogs(
      hospitalId,
      (logs) => {
        setActivityLogs(logs || []);
        setLogsLoading(false);
      },
      (err) => {
        console.error('❌ Activity logs error:', err);
        setLogsLoading(false);
      },
      200
    );
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [hospitalId, tab, can]);

  const handleStatusChange = async (id, newStatus) => {
    if (!hospitalId) return;
    if (!can('booking.status_change')) {
      alert('❌ আপনার status পরিবর্তন করার permission নেই।');
      return;
    }
    const currentAppt = appointments.find((a) => a.id === id);
    if (!currentAppt) return;

    const updatedAppointments = appointments.map((app) =>
      app.id === id ? { ...app, status: newStatus } : app
    );
    setAppointments(updatedAppointments);

    try {
      await updateAppointmentStatus(hospitalId, id, newStatus);
      await logActivity({
        hospitalId,
        module: LOG_MODULES.BOOKING,
        action: LOG_ACTIONS.STATUS_CHANGE,
        recordId: id,
        description: `${currentAppt.name || 'Unknown'} এর status পরিবর্তন: ${currentAppt.status || 'pending'} → ${newStatus}`,
        oldValue: currentAppt.status || 'pending',
        newValue: newStatus,
        user,
      });
    } catch (error) {
      console.error('Status change error:', error);
      setAppointments(appointments);
      alert('স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।');
    }
  };

  const handleArchive = async (appointmentId) => {
    if (!can('booking.archive')) {
      alert('❌ আপনার আর্কাইভ করার permission নেই।');
      return;
    }
    if (!window.confirm('আপনি কি এই booking-টি archive করতে চান?')) return;

    const appt = appointments.find((a) => a.id === appointmentId);
    if (!appt) return;

    try {
      await archiveAppointment(hospitalId, appointmentId, user);
      await logActivity({
        hospitalId,
        module: LOG_MODULES.BOOKING,
        action: 'BOOKING_ARCHIVED',
        recordId: appointmentId,
        description: `বুকিং আর্কাইভ করা হয়েছে: ${appt.name || 'Unknown'} (সিরিয়াল ${appt.serialNo || '-'})`,
        oldValue: { isArchived: false },
        newValue: { isArchived: true },
        user,
      });
    } catch (err) {
      console.error('Archive error:', err);
      alert('আর্কাইভ করতে সমস্যা হয়েছে।');
    }
  };

  const handleRestore = async (appointmentId) => {
    if (!can('archive.restore')) {
      alert('❌ আপনার restore permission নেই।');
      return;
    }
    if (!window.confirm('এই booking-টি আবার Booking List-এ ফিরিয়ে আনতে চান?')) return;

    const appt = appointments.find((a) => a.id === appointmentId);
    if (!appt) return;

    try {
      await restoreAppointment(hospitalId, appointmentId, user);
      await logActivity({
        hospitalId,
        module: LOG_MODULES.BOOKING,
        action: 'BOOKING_RESTORED',
        recordId: appointmentId,
        description: `বুকিং restore করা হয়েছে: ${appt.name || 'Unknown'} (সিরিয়াল ${appt.serialNo || '-'})`,
        oldValue: { isArchived: true },
        newValue: { isArchived: false },
        user,
      });
      alert('✅ Booking successfully restored');
    } catch (err) {
      console.error('Restore error:', err);
      alert('Restore করতে সমস্যা হয়েছে।');
    }
  };

  const handlePermanentDelete = async (appointmentId) => {
    if (!can('archive.delete')) {
      alert('❌ আপনার permanent delete permission নেই।');
      return;
    }

    const appt = appointments.find((a) => a.id === appointmentId);
    if (!appt) return;

    if (!window.confirm('এই booking-টি স্থায়ীভাবে মুছে ফেলতে চান?')) return;
    if (!window.confirm('⚠️ এই action-এর পরে booking আর restore করা যাবে না। আপনি কি নিশ্চিত?')) return;

    try {
      await permanentlyDeleteArchived(hospitalId, appointmentId);
      await logActivity({
        hospitalId,
        module: LOG_MODULES.BOOKING,
        action: 'BOOKING_PERMANENTLY_DELETED',
        recordId: appointmentId,
        description: `বুকিং স্থায়ীভাবে মুছে ফেলা হয়েছে: ${appt.name || 'Unknown'} (সিরিয়াল ${appt.serialNo || '-'})`,
        oldValue: { name: appt.name, serialNo: appt.serialNo, isArchived: true },
        newValue: null,
        user,
      });
      alert('✅ Booking permanently deleted');
    } catch (err) {
      console.error('Permanent delete error:', err);
      alert(err.message || 'Delete করতে সমস্যা হয়েছে।');
    }
  };

  const handleApprove = async (userId) => {
    if (!hospitalId) return;
    try {
      await updateDoc(doc(db, 'hospitals', hospitalId, 'users', userId), {
        approved: true,
        approvedAt: new Date().toISOString(),
      });
      setAllUsers((users) =>
        users.map((u) => (u.id === userId ? { ...u, approved: true } : u))
      );
    } catch (e) {
      console.error(e);
      alert('এপ্রুভ করা যায়নি।');
    }
  };

  const handleSetRole = async (userId, role) => {
    if (!hospitalId) return;
    try {
      const updates = {
        role,
        permissionOverrides: {},
        roleUpdatedAt: new Date().toISOString(),
      };
      if (role === 'doctor') {
        updates.designation = 'Doctor';
      }
      await updateDoc(doc(db, 'hospitals', hospitalId, 'users', userId), updates);
      setAllUsers((users) =>
        users.map((u) =>
          u.id === userId ? { ...u, ...updates } : u
        )
      );
    } catch (e) {
      console.error(e);
      alert('রোল পরিবর্তন করা যায়নি।');
    }
  };

  const handleAssignDoctor = async (userId, doctorObj) => {
    if (!hospitalId || !userId) return;
    try {
      const updates = doctorObj
        ? {
            role: 'doctor',
            designation: 'Doctor',
            doctorId: doctorObj.id,
            doctorName: doctorObj.name || '',
            doctorDepartment: doctorObj.deptName || '',
            approved: true,
            isActive: true,
            roleUpdatedAt: new Date().toISOString(),
          }
        : {
            doctorId: null,
            doctorName: '',
            doctorDepartment: '',
            designation: '',
            roleUpdatedAt: new Date().toISOString(),
          };
      await updateDoc(doc(db, 'hospitals', hospitalId, 'users', userId), updates);
      setAllUsers((users) =>
        users.map((u) => (u.id === userId ? { ...u, ...updates } : u))
      );
    } catch (e) {
      console.error(e);
      alert('ডাক্তার প্রোফাইল অ্যাসাইন করা যায়নি।');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!hospitalId) return;
    try {
      await updateDoc(doc(db, 'hospitals', hospitalId, 'users', userId), {
        isActive: false,
        deletedAt: new Date().toISOString(),
      });
      setAllUsers((users) => users.filter((u) => u.id !== userId));
      alert('ইউজার নিষ্ক্রিয় করা হয়েছে।');
    } catch (e) {
      console.error(e);
      alert('ডিলিট করা যায়নি।');
    }
  };

  const applyPreset = (preset) => {
    setFilterPreset(preset);
    const todayStr = getBDTodayString();
    switch (preset) {
      case 'all':
        setStartDate('2020-01-01');
        setEndDate('2030-12-31');
        break;
      case 'today':
        setStartDate(todayStr);
        setEndDate(todayStr);
        break;
      case 'week':
        setStartDate(getBDOffsetDateString(-7));
        setEndDate(todayStr);
        break;
      case 'month':
        setStartDate(getBDOffsetDateString(-30));
        setEndDate(todayStr);
        break;
      case 'year':
        setStartDate(getBDOffsetDateString(-365));
        setEndDate(todayStr);
        break;
      case 'custom':
        return;
      default:
        setStartDate('2020-01-01');
        setEndDate('2030-12-31');
    }
  };

  const filteredAppointments = useMemo(() => {
    if (!appointments || !Array.isArray(appointments)) return [];
    const isFullRange = startDate === '2020-01-01' && endDate === '2030-12-31';
    if (isFullRange) return appointments;
    return appointments.filter((item) => {
      const normalized = normalizeBookingDate(item.bookingDate);
      if (!normalized) return false;
      return normalized >= startDate && normalized <= endDate;
    });
  }, [appointments, startDate, endDate]);

  const activeAppointments = useMemo(
    () => filteredAppointments.filter((a) => a.isArchived !== true),
    [filteredAppointments]
  );

  const archivedAppointments = useMemo(
    () =>
      filteredAppointments
        .filter((a) => a.isArchived === true)
        .sort((a, b) => {
          const timeA =
            a.archivedAt?.toDate?.().getTime?.() ||
            (a.archivedAt ? new Date(a.archivedAt).getTime() : 0) ||
            (a.bookingDate ? new Date(a.bookingDate).getTime() : 0);
          const timeB =
            b.archivedAt?.toDate?.().getTime?.() ||
            (b.archivedAt ? new Date(b.archivedAt).getTime() : 0) ||
            (b.bookingDate ? new Date(b.bookingDate).getTime() : 0);
          return timeB - timeA;
        }),
    [filteredAppointments]
  );

  const uniqueLogUsers = useMemo(() => {
    const map = new Map();
    (activityLogs || []).forEach((log) => {
      if (isSuperAdminRole(log.userRole)) return;
      if (log.userId && !map.has(log.userId)) {
        map.set(log.userId, {
          id: log.userId,
          name: log.userName || 'Unknown',
        });
      }
    });
    return Array.from(map.values());
  }, [activityLogs]);

  const filteredAuditLogs = useMemo(() => {
    if (!activityLogs || !Array.isArray(activityLogs)) return [];
    return activityLogs.filter((item) => {
      if (isSuperAdminRole(item.userRole) || item.isHiddenSuperAdmin) return false;
      if (item.timestamp) {
        let logDate;
        if (item.timestamp?.seconds) logDate = new Date(item.timestamp.seconds * 1000);
        else if (typeof item.timestamp === 'string') logDate = new Date(item.timestamp);
        else logDate = new Date(item.timestamp);
        if (!isNaN(logDate.getTime())) {
          const logDateStr = formatBDDateString(logDate);
          if (logDateStr < startDate || logDateStr > endDate) return false;
        }
      }
      if (logUserFilter !== 'all' && item.userId !== logUserFilter) return false;
      if (logModuleFilter !== 'all' && item.module !== logModuleFilter) return false;
      if (logActionFilter !== 'all' && item.action !== logActionFilter) return false;
      return true;
    });
  }, [activityLogs, startDate, endDate, logUserFilter, logModuleFilter, logActionFilter]);

  const pendingBookingsCount = useMemo(
    () => activeAppointments.filter((a) => normalizeAppointmentStatus(a.status) === 'pending').length,
    [activeAppointments]
  );

  const handleNavigateToBookings = (filterPayload = {}) => {
    setShowArchived(false);
    setBookingDrillFilter({ ...filterPayload, nonce: Date.now() });
    setTab('appointments');
    navigate(getDashboardRoutePath('appointments'));
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('alafiyah_admin_theme', next ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const toggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('alafiyah_admin_sidebar_collapsed', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const navGroups = useMemo(() => {
    const groups = [
      {
        id: 'ops',
        title: 'দৈনন্দিন অপারেশন',
        items: [
          can('statistics.view') && { id: 'overview', label: 'পরিসংখ্যান', icon: LayoutDashboard },
          can('booking.view') && {
            id: 'appointments',
            label: 'বুকিং লিস্ট',
            icon: ClipboardList,
            badge: pendingBookingsCount > 0 ? pendingBookingsCount : null,
            badgeTone: 'amber',
          },
          can('diagnostics.view') && {
            id: 'diagnostics',
            label: 'ডায়াগনস্টিক',
            icon: FlaskConical,
            badge: pendingDiagnosticRequests > 0 ? pendingDiagnosticRequests : null,
            badgeTone: 'danger',
          },
          can('prescription_quote.view') && {
            id: 'prescription_quote',
            label: 'প্রেসক্রিপশন কোটেশন',
            icon: FileScan,
          },
          can('test_prices.manage') && {
            id: 'test_prices',
            label: 'টেস্ট প্রাইস তালিকা',
            icon: Tags,
          },
        ].filter(Boolean),
      },
      {
        id: 'growth',
        title: 'ক্যাম্পেইন ও গ্রোথ',
        items: [
          can('sms_marketing.view') && { id: 'sms_marketing', label: 'SMS মার্কেটিং', icon: MessageSquare },
          can('email_marketing.view') && { id: 'email_marketing', label: 'ইমেইল মার্কেটিং', icon: Mail },
          can('blood_camp.view') && { id: 'blood_camp', label: 'ব্লাড ক্যাম্প', icon: Droplets, isBlood: true },
          can('marketing_report.view') && { id: 'marketing', label: 'মার্কেটিং রিপোর্ট', icon: TrendingUp },
        ].filter(Boolean),
      },
      {
        id: 'content',
        title: 'কন্টেন্ট ও রোগী',
        items: [
          can('blog.manage') && { id: 'blog', label: 'ব্লগ ও নোটিশ', icon: Megaphone },
          can('pregnancy_care.view') && { id: 'pregnancy_care', label: 'প্রেগন্যান্সি কেয়ার CRM', icon: Baby },
          can('reviews.manage') && {
            id: 'reviews',
            label: 'রিভিউ',
            icon: Star,
            badge: pendingReviews > 0 ? pendingReviews : null,
            badgeTone: 'danger',
          },
          (isSuperAdminRole(user?.role) || user?.role === 'admin' || user?.role === 'sub-admin') && {
            id: 'profile_requests',
            label: 'Profile Requests',
            icon: UserCheck,
            badge: pendingProfileRequests > 0 ? pendingProfileRequests : null,
            badgeTone: 'danger',
          },
        ].filter(Boolean),
      },
      {
        id: 'system',
        title: 'সিস্টেম ও সেটিংস',
        items: [
          can('analytics.view') && { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          can('chatbot_analytics.view') && { id: 'chatbot_analytics', label: 'চ্যাটবট অ্যানালিটিক্স', icon: Bot },
          can('location.view') && { id: 'locations', label: 'লোকেশন ম্যানেজার', icon: MapPin },
          can('user.view') && { id: 'user_access', label: 'User Access', icon: Shield },
          can('activity_log.view') && { id: 'logs', label: 'Activity Log', icon: Activity },
          can('archive.view') && {
            id: 'archived',
            label: 'Archived বুকিং',
            icon: Archive,
            badge: archivedAppointments.length > 0 ? archivedAppointments.length : null,
            badgeTone: 'neutral',
          },
        ].filter(Boolean),
      },
    ];
    return groups.filter((g) => g.items.length > 0);
  }, [
    can,
    user?.role,
    pendingBookingsCount,
    pendingDiagnosticRequests,
    pendingReviews,
    pendingProfileRequests,
    archivedAppointments.length,
  ]);

  const flatNavItems = useMemo(
    () => navGroups.flatMap((g) => g.items.map((it) => ({ ...it, groupTitle: g.title }))),
    [navGroups]
  );

  const activeNavKey = showArchived ? 'archived' : tab;
  const activeNavMeta = useMemo(
    () => flatNavItems.find((it) => it.id === activeNavKey) || { label: 'অ্যাডমিন ড্যাশবোর্ড', groupTitle: 'আল-আফিয়াহ হসপিটাল' },
    [flatNavItems, activeNavKey]
  );

  const quickJumpMatches = useMemo(() => {
    const q = quickJumpTerm.trim().toLowerCase();
    if (!q) return flatNavItems.slice(0, 8);
    return flatNavItems.filter(
      (it) => it.label.toLowerCase().includes(q) || it.groupTitle.toLowerCase().includes(q)
    );
  }, [flatNavItems, quickJumpTerm]);

  const handleSelectNav = (itemId) => {
    setMobileDrawerOpen(false);
    setQuickJumpOpen(false);
    setQuickJumpTerm('');
    const targetPath = getDashboardRoutePath(itemId);
    if (itemId === 'archived') {
      setShowArchived(true);
      setTab('appointments');
    } else {
      setShowArchived(false);
      setTab(itemId);
    }
    if (location.pathname !== targetPath) {
      navigate(targetPath);
    }
  };

  const userInitials = useMemo(() => {
    const raw = (user?.name || user?.displayName || user?.email || 'AD').trim();
    const parts = raw.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return raw.slice(0, 2).toUpperCase();
  }, [user]);

  const mobileQuickItems = useMemo(() => {
    const preferred = ['overview', 'appointments', 'prescription_quote', 'test_prices', 'diagnostics', 'sms_marketing', 'blood_camp', 'marketing'];
    return preferred
      .map((id) => flatNavItems.find((it) => it.id === id))
      .filter(Boolean);
  }, [flatNavItems]);

  // ✅ Auto-switch to first permitted tab if user lacks access to the currently selected tab
  useEffect(() => {
    if (loading || flatNavItems.length === 0) return;
    const allowedIds = new Set(flatNavItems.map((it) => it.id));
    if (!allowedIds.has(activeNavKey)) {
      const first = flatNavItems[0];
      if (first.id === 'archived') {
        setShowArchived(true);
        setTab('appointments');
      } else {
        setShowArchived(false);
        setTab(first.id);
      }
      const nextPath = getDashboardRoutePath(first.id);
      if (location.pathname !== nextPath) {
        navigate(nextPath, { replace: true });
      }
    }
  }, [loading, flatNavItems, activeNavKey, location.pathname, navigate]);

  const renderSidebarNavItems = (isCollapsedView) => (
    <div className="ad-sidebar-nav">
      {navGroups.map((group) => (
        <div key={group.id} className="ad-nav-group">
          {!isCollapsedView && <div className="ad-nav-group-title">{group.title}</div>}
          {group.items.map((item) => {
            const Icon = item.icon;
            const isActive = activeNavKey === item.id;
            const cls = `ad-nav-item ${isActive ? 'active' : ''} ${item.isBlood ? 'is-blood' : ''}`;

            const targetHref = item.to || getDashboardRoutePath(item.id);
            return (
              <Link
                key={item.id}
                to={targetHref}
                title={item.label}
                className={cls}
                onClick={(e) => {
                  if (!item.to && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    handleSelectNav(item.id);
                  } else {
                    setMobileDrawerOpen(false);
                  }
                }}
              >
                <span className="ad-nav-left">
                  <Icon size={17} />
                  {!isCollapsedView && <span className="ad-nav-label">{item.label}</span>}
                </span>
                {!isCollapsedView && item.badge !== null && item.badge !== undefined && (
                  <span className={`ad-nav-badge ${item.badgeTone || 'neutral'}`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );

  if (loading) return <OverviewSkeleton />;

  if (error) {
    return <div style={{ padding: '20px', color: '#dc2626' }}>❌ Error: {error}</div>;
  }

  const hasAnyTab = flatNavItems.length > 0;

  if (!hasAnyTab) {
    return (
      <div style={{ padding: '60px 20px', textAlign: 'center', background: '#fff', borderRadius: '10px', margin: '20px', border: '1px solid #e2e8f0' }}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>🚫</div>
        <h3 style={{ color: '#dc2626', marginBottom: '8px' }}>Access Denied</h3>
        <p style={{ color: '#64748b' }}>
          আপনার এই ড্যাশবোর্ডে কোনো section দেখার permission নেই।
          <br />
          অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।
        </p>
      </div>
    );
  }

  return (
    <div className={`ad-shell ${darkMode ? 'ad-dark' : ''}`} data-theme={darkMode ? 'dark' : 'light'}>
      {/* ✅ Desktop Clean Teal Accent Sidebar (Collapsible) */}
      <aside className={`ad-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`} aria-label="অ্যাডমিন নেভিগেশন">
        <div className="ad-sidebar-head">
          <div className="ad-brand">
            <div className="ad-brand-badge">
              <img
                src="/logo-88.webp"
                alt="আল-আফিয়াহ হসপিটাল লোগো"
                onError={(e) => {
                  if (!e.currentTarget.dataset.fallback) {
                    e.currentTarget.dataset.fallback = '1';
                    e.currentTarget.src = '/logo.png';
                  }
                }}
              />
            </div>
            {!sidebarCollapsed && (
              <div style={{ minWidth: 0 }}>
                <div className="ad-brand-title">আল-আফিয়াহ হসপিটাল</div>
                <div className="ad-brand-sub">অ্যাডমিন প্যানেল</div>
              </div>
            )}
          </div>
          <button
            type="button"
            className="ad-collapse-btn"
            onClick={toggleSidebarCollapse}
            title={sidebarCollapsed ? 'সাইডবার বড় করুন' : 'সাইডবার ছোট করুন'}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
        </div>

        {renderSidebarNavItems(sidebarCollapsed)}

        {!sidebarCollapsed && (
          <div className="ad-sidebar-foot">
            <div className="ad-avatar">{userInitials}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="ad-user-name">{user?.name || user?.displayName || user?.email || 'Admin'}</div>
              <div className="ad-user-role">● {user?.role || 'staff'}</div>
            </div>
          </div>
        )}
      </aside>

      {/* ✅ Mobile Slide-Over Drawer */}
      {mobileDrawerOpen && (
        <div className="ad-drawer-backdrop" onClick={() => setMobileDrawerOpen(false)}>
          <div className="ad-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="ad-sidebar-head">
              <div className="ad-brand">
                <div className="ad-brand-badge">
                  <img
                    src="/logo-88.webp"
                    alt="আল-আফিয়াহ হসপিটাল লোগো"
                    onError={(e) => {
                      if (!e.currentTarget.dataset.fallback) {
                        e.currentTarget.dataset.fallback = '1';
                        e.currentTarget.src = '/logo.png';
                      }
                    }}
                  />
                </div>
                <div>
                  <div className="ad-brand-title">আল-আফিয়াহ হসপিটাল</div>
                  <div className="ad-brand-sub">অ্যাডমিন মেন্যু</div>
                </div>
              </div>
              <button
                type="button"
                className="ad-collapse-btn"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="মেন্যু বন্ধ করুন"
              >
                <X size={16} />
              </button>
            </div>

            {renderSidebarNavItems(false)}

            <div className="ad-sidebar-foot" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                <div className="ad-avatar">{userInitials}</div>
                <div style={{ minWidth: 0 }}>
                  <div className="ad-user-name">{user?.name || user?.email || 'Admin'}</div>
                  <div className="ad-user-role">● {user?.role || 'staff'}</div>
                </div>
              </div>
              <button
                type="button"
                className="ad-theme-toggle"
                style={{ padding: '6px 10px' }}
                onClick={toggleDarkMode}
              >
                {darkMode ? <Sun size={14} /> : <Moon size={14} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Main Workspace Column */}
      <div className="ad-main">
        {/* Sticky Slim Top Command Header */}
        <header className="ad-topbar">
          <div className="ad-topbar-left">
            <button
              type="button"
              className="ad-mobile-menu-btn"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="ড্যাশবোর্ড মেন্যু খুলুন"
            >
              <Menu size={18} />
            </button>
            <div style={{ minWidth: 0 }}>
              <h2 className="ad-page-title">{activeNavMeta.label}</h2>
              <div className="ad-page-crumb">
                {activeNavMeta.groupTitle} · {getBDTodayString()}
              </div>
            </div>
          </div>

          <div className="ad-topbar-right">
            {/* Quick Jump Search */}
            <div className="ad-quick-search-wrap">
              <Search
                size={14}
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--ad-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                className="ad-quick-search-input"
                placeholder="মেন্যু খুঁজুন (যেমন: SMS, ব্লাড)..."
                value={quickJumpTerm}
                onFocus={() => setQuickJumpOpen(true)}
                onBlur={() => setTimeout(() => setQuickJumpOpen(false), 180)}
                onChange={(e) => {
                  setQuickJumpTerm(e.target.value);
                  setQuickJumpOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && quickJumpMatches.length > 0) {
                    const first = quickJumpMatches[0];
                    if (first.to) navigate(first.to);
                    else handleSelectNav(first.id);
                  }
                }}
              />
              {quickJumpOpen && quickJumpMatches.length > 0 && (
                <div className="ad-quick-dropdown">
                  {quickJumpMatches.map((item) => {
                    const Icon = item.icon;
                    if (item.to) {
                      return (
                        <Link key={item.id} to={item.to} className="ad-quick-option">
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                            <Icon size={14} /> {item.label}
                          </span>
                          <span style={{ fontSize: 11, color: 'var(--ad-muted)' }}>{item.groupTitle}</span>
                        </Link>
                      );
                    }
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className="ad-quick-option"
                        onMouseDown={() => handleSelectNav(item.id)}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <Icon size={14} /> {item.label}
                        </span>
                        <span style={{ fontSize: 11, color: 'var(--ad-muted)' }}>{item.groupTitle}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Functional Dark / Light Mode Toggle */}
            <button
              type="button"
              className="ad-theme-toggle"
              onClick={toggleDarkMode}
              title={darkMode ? 'লাইট মোড চালু করুন' : 'ডার্ক মোড চালু করুন'}
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
              <span>{darkMode ? 'লাইট' : 'ডার্ক'}</span>
            </button>

            <Link to="/booking" className="ad-cta-btn">
              <CalendarPlus size={15} />
              <span className="ad-cta-label-desktop">নতুন সিরিয়াল</span>
            </Link>
          </div>
        </header>

        {/* Mobile Quick Horizontal Pill Strip (Zero overlap with bottom app nav) */}
        <div className="ad-mobile-quickstrip">
          {mobileQuickItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNavKey === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`ad-mob-pill ${isActive ? 'active' : ''} ${item.isBlood ? 'is-blood' : ''}`}
                onClick={() => handleSelectNav(item.id)}
              >
                <Icon size={13} />
                <span>{item.label}</span>
                {item.badge !== null && item.badge !== undefined && (
                  <span className={`ad-nav-badge ${item.badgeTone || 'neutral'}`}>{item.badge}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Tab Content Stage */}
        <main className="ad-content">

      {tab === 'overview' && !showArchived && can('statistics.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <Overview
              appointments={activeAppointments}
              pendingDiagnosticRequests={pendingDiagnosticRequests}
              pendingReviews={pendingReviews}
              pendingProfileRequests={pendingProfileRequests}
              onNavigateToBookings={handleNavigateToBookings}
              onNavigateTab={handleSelectNav}
            />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'analytics' && can('analytics.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <AnalyticsDashboard user={user} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'chatbot_analytics' && can('chatbot_analytics.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <ChatbotAnalytics hospitalId={hospitalId} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'reviews' && can('reviews.manage') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <ReviewManager
              hospitalId={hospitalId}
              user={user}
              onPendingCountChange={setPendingReviews}
            />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'diagnostics' && can('diagnostics.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <DiagnosticManager
              hospitalId={hospitalId}
              user={user}
              onPendingCountChange={setPendingDiagnosticRequests}
            />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'prescription_quote' && can('prescription_quote.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <PrescriptionQuoteManager
              hospitalId={hospitalId}
              user={user}
              initialView="quote"
              canEditPrices={can('test_prices.manage')}
            />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'test_prices' && can('test_prices.manage') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <PrescriptionQuoteManager
              hospitalId={hospitalId}
              user={user}
              initialView="rates"
              canEditPrices={true}
            />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'blog' && can('blog.manage') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <BlogManager hospitalId={hospitalId} user={user} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'sms_marketing' && can('sms_marketing.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <SmsCampaignManager hospitalId={hospitalId} user={user} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'email_marketing' && can('email_marketing.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <EmailMarketingManager hospitalId={hospitalId} user={user} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'blood_camp' && can('blood_camp.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <BloodCampManager hospitalId={hospitalId} user={user} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'pregnancy_care' && can('pregnancy_care.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <PregnancyCareManager hospitalId={hospitalId} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'profile_requests' &&
        (isSuperAdminRole(user?.role) || user?.role === 'admin' || user?.role === 'sub-admin') && (
          <SafeArea>
            <Suspense fallback={<TabLoader />}>
              <ProfileEditRequests />
            </Suspense>
          </SafeArea>
        )}

      {tab === 'appointments' && can('booking.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <AppointmentsTable
              appointments={showArchived ? archivedAppointments : activeAppointments}
              onStatusChange={handleStatusChange}
              onArchive={handleArchive}
              onRestore={handleRestore}
              onPermanentDelete={handlePermanentDelete}
              isArchivedView={showArchived}
              user={user}
              marketingTeam={marketingTeam}
              onAppointmentsChange={refreshData}
              departments={departments}
              panels={panels}
              externalFilter={showArchived ? null : bookingDrillFilter}
            />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'marketing' && can('marketing_report.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            {can('marketing_manager.view') && (
              <MarketingTeamManager user={user} onTeamUpdate={setMarketingTeam} />
            )}
            <MarketingReport
              appointments={activeAppointments}
              marketingTeam={marketingTeam}
              onTeamUpdate={setMarketingTeam}
              user={user}
            />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'locations' && can('location.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <LocationManager
              appointments={activeAppointments}
              user={user}
              onAppointmentsChange={refreshData}
            />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'user_access' && can('user.view') && (
        <SafeArea>
          <AdminPanel
            users={allUsers}
            departments={departments}
            onApprove={handleApprove}
            onSetRole={handleSetRole}
            onAssignDoctor={handleAssignDoctor}
            onDeleteUser={handleDeleteUser}
            viewerIsSuperAdmin={isSuperAdminRole(user?.role)}
          />
          <Suspense fallback={<TabLoader />}>
            <UserAccessManager user={user} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'logs' && can('activity_log.view') && (
        <SafeArea>
          <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                📋 Activity Log
              </h3>
              <div style={{ fontSize: '13px', color: '#64748b' }}>
                Showing: <strong>{filteredAuditLogs.length}</strong> / {activityLogs.length}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap', padding: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <select
                value={logUserFilter}
                onChange={(e) => setLogUserFilter(e.target.value)}
                style={{ padding: '6px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', background: '#fff', color: '#0f172a', fontFamily: 'inherit', cursor: 'pointer' }}
              >
                <option value="all">👤 সব ইউজার</option>
                {uniqueLogUsers.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>

              <select
                value={logModuleFilter}
                onChange={(e) => setLogModuleFilter(e.target.value)}
                style={{ padding: '6px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', background: '#fff', color: '#0f172a', fontFamily: 'inherit', cursor: 'pointer' }}
              >
                <option value="all">📦 সব Module</option>
                <option value="Booking List">Booking List</option>
                <option value="Marketing Report">Marketing Report</option>
                <option value="Location Manager">Location Manager</option>
                <option value="Patient Management">Patient Management</option>
                <option value="Settings">Settings</option>
                <option value="User Management">User Management</option>
              </select>

              <select
                value={logActionFilter}
                onChange={(e) => setLogActionFilter(e.target.value)}
                style={{ padding: '6px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', background: '#fff', color: '#0f172a', fontFamily: 'inherit', cursor: 'pointer' }}
              >
                <option value="all">⚡ সব Action</option>
                <option value="CREATE">CREATE</option>
                <option value="UPDATE">UPDATE</option>
                <option value="DELETE">DELETE</option>
                <option value="STATUS_CHANGE">STATUS_CHANGE</option>
                <option value="PATIENT_TYPE_CHANGE">PATIENT_TYPE_CHANGE</option>
                <option value="LOCATION_CHANGE">LOCATION_CHANGE</option>
                <option value="MARKETING_OFFICER_CHANGE">MARKETING_OFFICER_CHANGE</option>
                <option value="BOOKING_ARCHIVED">BOOKING_ARCHIVED</option>
                <option value="BOOKING_RESTORED">BOOKING_RESTORED</option>
                <option value="BOOKING_PERMANENTLY_DELETED">BOOKING_PERMANENTLY_DELETED</option>
              </select>

              <button
                onClick={() => {
                  setLogUserFilter('all');
                  setLogModuleFilter('all');
                  setLogActionFilter('all');
                }}
                style={{ padding: '6px 14px', background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontSize: '12.5px', fontWeight: '600', fontFamily: 'inherit' }}
              >
                ✕ রিসেট
              </button>
            </div>

            <div style={{ maxHeight: '700px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '4px' }}>
              {logsLoading ? (
                <div style={{ textAlign: 'center', color: '#64748b', padding: '30px' }}>লোড হচ্ছে...</div>
              ) : filteredAuditLogs.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#64748b', padding: '40px 20px', background: '#f8fafc', borderRadius: '10px', border: '1px dashed #cbd5e1' }}>
                  <div style={{ fontSize: '40px', marginBottom: '10px' }}>📭</div>
                  <p style={{ fontWeight: '600', color: '#475569' }}>কোনো লগ নেই</p>
                </div>
              ) : (
                filteredAuditLogs.map((log, idx) => (
                  <LogEntry key={log.id || idx} log={log} />
                ))
              )}
            </div>
          </div>
        </SafeArea>
      )}
        </main>
      </div>
    </div>
  );
}
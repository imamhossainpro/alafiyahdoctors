// src/components/AdminDashboard.jsx
import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { OverviewSkeleton } from './ui/SkeletonScreens';
import { useHospital } from '../context/HospitalContext';
import { useAuth } from '../context/AuthContext';
import { usePermission } from '../context/PermissionContext';
import { db, updateDoc, doc, collection, getDocs, getDoc, onSnapshot, query, where } from '../firebase';
import { RefreshCw, Shield, FileText, Search, FileSignature, UserCheck, BarChart3, Bot, Star, FlaskConical, Megaphone, Image, Settings, ChevronDown, MessageSquare, Droplets } from 'lucide-react';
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
import { formatBDDateString, getBDTodayString, getBDOffsetDateString } from '../utils/bdDate';

// ==================================================
// ✅ Lazy Load Components
// ==================================================
const AppointmentsTable = lazy(() => import('./admin/AppointmentsTable'));
const Overview = lazy(() => import('./admin/Overview'));
const MarketingTeamManager = lazy(() => import('./admin/MarketingTeamManager'));
const MarketingReport = lazy(() => import('./admin/MarketingReport'));
const DisplaySettings = lazy(() => import('./admin/DisplaySettings'));
const LocationManager = lazy(() => import('./admin/LocationManager'));
const UserAccessManager = lazy(() => import('./admin/UserAccessManager'));
const QueueControlPanel = lazy(() => import('./admin/QueueControlPanel'));
const PromoManager = lazy(() => import('./admin/PromoManager'));
const ProfileEditRequests = lazy(() => import('./admin/ProfileEditRequests'));
const AnalyticsDashboard = lazy(() => import('./admin/AnalyticsDashboard'));
const ReviewManager = lazy(() => import('./admin/ReviewManager'));
const DiagnosticManager = lazy(() => import('./admin/DiagnosticManager'));
const BlogManager = lazy(() => import('./admin/BlogManager'));
const SchedulePosterStudio = lazy(() => import('./admin/SchedulePosterStudio'));
const ChatbotAnalytics = lazy(() => import('./admin/ChatbotAnalytics'));
const SmsCampaignManager = lazy(() => import('./admin/SmsCampaignManager'));
const BloodCampManager = lazy(() => import('./admin/BloodCampManager'));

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
function AdminPanel({ users = [], onApprove, onSetRole, onDeleteUser }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = useMemo(() => {
    if (!searchTerm.trim()) return users;
    const term = searchTerm.toLowerCase().trim();
    return users.filter(
      (u) =>
        (u.name || '').toLowerCase().includes(term) ||
        (u.email || '').toLowerCase().includes(term) ||
        (u.designation || '').toLowerCase().includes(term) ||
        (u.role || '').toLowerCase().includes(term) ||
        (u.id || '').toLowerCase().includes(term)
    );
  }, [users, searchTerm]);

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h3 style={{ margin: 0, color: '#1e293b', fontSize: '17px' }}>ইউজার ম্যানেজমেন্ট</h3>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748b' }}>
            রেজিস্ট্রেশন করা ইউজারদের এপ্রুভ, রোল সেট ও ডিলিট করুন।
          </p>
        </div>
        <span style={{ background: '#eff6ff', color: '#1c5fa8', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '700' }}>
          মোট: {users.length} জন
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', borderRadius: '8px', padding: '4px 12px', marginBottom: '16px', maxWidth: '420px' }}>
        <Search size={16} color="#64748b" />
        <input
          type="text"
          placeholder="নাম / ইমেইল / রোল / ডেসিগনেশন সার্চ..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ border: 'none', background: 'transparent', outline: 'none', padding: '8px 10px', fontSize: '13.5px', width: '100%', fontFamily: 'inherit' }}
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
                      style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #e2e6ee', fontSize: '13px', background: '#fff', fontFamily: 'inherit', cursor: 'pointer' }}
                    >
                      <option value="pending">পেন্ডিং</option>
                      <option value="admin">অ্যাডমিন</option>
                      <option value="sub-admin">সাব-অ্যাডমিন</option>
                      <option value="editor">এডিটর</option>
                      <option value="moderator">মডারেটর</option>
                      <option value="viewer">ভিউয়ার</option>
                      <option value="doctor">ডাক্তার</option>
                      <option value="patient">রোগী</option>
                    </select>
                  </td>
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
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ==================================================
// ✅ MAIN COMPONENT
// ==================================================
export default function AdminDashboard({ user: propUser }) {
  const navigate = useNavigate();
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || 'alafiyah_main';
  const { user: authUser } = useAuth();
  const user = propUser || authUser;

  const { can } = usePermission();

  const [appointments, setAppointments] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('overview');
  const [showArchived, setShowArchived] = useState(false);
  const [moreSettingsOpen, setMoreSettingsOpen] = useState(false);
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
          setPendingDiagnosticRequests(pendingDiagSnap.size);
        }
      })
      .catch((err) => console.error('❌ Departments/Panels load error:', err));

    return () => {
      mounted = false;
    };
  }, [hospitalId]);

  const canViewUsers = can('user.view');
  useEffect(() => {
    if (!hospitalId || !canViewUsers) {
      setAllUsers([]);
      return;
    }
    let mounted = true;
    getDocs(collection(db, 'hospitals', hospitalId, 'users'))
      .then((snapshot) => {
        if (!mounted) return;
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
      })
      .catch((err) => {
        console.error('❌ Users load error:', err);
        if (mounted) setAllUsers([]);
      });
    return () => {
      mounted = false;
    };
  }, [hospitalId, canViewUsers]);

  // ✅ Only listen to PENDING profile edit requests (not all historical docs)
  useEffect(() => {
    if (!hospitalId) return;
    if (!(user?.role === 'admin' || user?.role === 'sub-admin')) return;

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
      await updateDoc(doc(db, 'hospitals', hospitalId, 'users', userId), {
        role,
        permissionOverrides: {},
        roleUpdatedAt: new Date().toISOString(),
      });
      setAllUsers((users) =>
        users.map((u) =>
          u.id === userId ? { ...u, role, permissionOverrides: {} } : u
        )
      );
    } catch (e) {
      console.error(e);
      alert('রোল পরিবর্তন করা যায়নি।');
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
    return appointments.filter((item) => {
      if (!item.bookingDate) return false;
      return item.bookingDate >= startDate && item.bookingDate <= endDate;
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

  if (loading) return <OverviewSkeleton />;

  if (error) {
    return <div style={{ padding: '20px', color: '#dc2626' }}>❌ Error: {error}</div>;
  }

  const hasAnyTab =
    can('dashboard.view') ||
    can('booking.view') ||
    can('marketing_report.view') ||
    can('display.view') ||
    can('location.view') ||
    can('activity_log.view') ||
    can('user.view') ||
    can('archive.view');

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
    <div className="admin-dash-root" style={{ padding: '20px', width: '100%', boxSizing: 'border-box', background: '#f9fafb', color: '#1f2937' }}>
      <style>{`
        .admin-dash-tabs::-webkit-scrollbar { display: none; }
        @media (max-width: 768px) {
          .admin-dash-root { padding: 12px 10px 92px !important; }
          .admin-dash-header { flex-direction: column !important; align-items: stretch !important; gap: 10px !important; margin-bottom: 14px !important; }
          .admin-dash-header h2 { font-size: 18px !important; margin: 0 !important; }
          .admin-dash-tabs {
            flex-wrap: nowrap !important;
            overflow-x: auto !important;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            padding: 2px 0 6px !important;
            gap: 7px !important;
            width: 100%;
          }
          .admin-dash-tabs > button {
            flex-shrink: 0 !important;
            white-space: nowrap !important;
            padding: 7px 13px !important;
            font-size: 13px !important;
            border-radius: 999px !important;
          }
        }
      `}</style>
      <div className="admin-dash-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: moreSettingsOpen ? '10px' : '20px', flexWrap: 'wrap', gap: '10px' }}>
        <h2>অ্যাডমিন ড্যাশবোর্ড</h2>
        <div className="admin-dash-tabs" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>

          {can('dashboard.view') && (
            <button
              onClick={() => { setShowArchived(false); setMoreSettingsOpen(false); setTab('overview'); }}
              style={{
                padding: '8px 15px',
                background: tab === 'overview' && !showArchived ? '#1c5fa8' : '#ffffff',
                color: tab === 'overview' && !showArchived ? '#ffffff' : '#333333',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              পরিসংখ্যান
            </button>
          )}

          {can('booking.view') && (
            <button
              onClick={() => { setShowArchived(false); setMoreSettingsOpen(false); setTab('appointments'); }}
              style={{
                padding: '8px 15px',
                background: tab === 'appointments' && !showArchived ? '#1c5fa8' : '#ffffff',
                color: tab === 'appointments' && !showArchived ? '#ffffff' : '#333333',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              বুকিং লিস্ট
            </button>
          )}

          {can('booking.view') && (
            <button
              onClick={() => { setShowArchived(false); setMoreSettingsOpen(false); setTab('queue'); }}
              style={{
                padding: '8px 15px',
                background: tab === 'queue' ? '#1c5fa8' : '#ffffff',
                color: tab === 'queue' ? '#ffffff' : '#333333',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              🎛️ Queue Control
            </button>
          )}

          {can('dashboard.view') && (
            <button
              onClick={() => { setShowArchived(false); setMoreSettingsOpen(false); setTab('diagnostics'); }}
              style={{
                padding: '8px 15px',
                background: tab === 'diagnostics' ? '#0d9488' : '#ffffff',
                color: tab === 'diagnostics' ? '#ffffff' : '#333333',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <FlaskConical size={14} /> ডায়াগনস্টিক
              {pendingDiagnosticRequests > 0 && (
                <span style={{
                  background: '#dc2626',
                  color: '#fff',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '1px 7px',
                  borderRadius: '999px',
                }}>
                  {pendingDiagnosticRequests}
                </span>
              )}
            </button>
          )}

          {can('dashboard.view') && (
            <button
              onClick={() => { setShowArchived(false); setMoreSettingsOpen(false); setTab('blog'); }}
              style={{
                padding: '8px 15px',
                background: tab === 'blog' ? '#0d9488' : '#ffffff',
                color: tab === 'blog' ? '#ffffff' : '#333333',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Megaphone size={14} /> ব্লগ ও নোটিশ
            </button>
          )}

          {can('dashboard.view') && (
            <button
              onClick={() => { setShowArchived(false); setMoreSettingsOpen(false); setTab('sms_marketing'); }}
              style={{
                padding: '8px 15px',
                background: tab === 'sms_marketing' ? '#0d7c73' : '#ffffff',
                color: tab === 'sms_marketing' ? '#ffffff' : '#333333',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <MessageSquare size={14} /> SMS মার্কেটিং
            </button>
          )}

          {can('dashboard.view') && (
            <button
              onClick={() => { setShowArchived(false); setMoreSettingsOpen(false); setTab('blood_camp'); }}
              style={{
                padding: '8px 15px',
                background: tab === 'blood_camp' ? '#be123c' : '#ffffff',
                color: tab === 'blood_camp' ? '#ffffff' : '#333333',
                border: '1px solid #fecdd3',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Droplets size={14} /> ব্লাড ক্যাম্প
            </button>
          )}

          {can('dashboard.view') && (
            <button
              onClick={() => { setShowArchived(false); setMoreSettingsOpen(false); setTab('poster_studio'); }}
              style={{
                padding: '8px 15px',
                background: tab === 'poster_studio' ? '#12366A' : '#ffffff',
                color: tab === 'poster_studio' ? '#ffffff' : '#333333',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Image size={14} /> পোস্টার স্টুডিও
            </button>
          )}

          {can('dashboard.view') && (
            <button
              onClick={() => { setShowArchived(false); setMoreSettingsOpen(false); setTab('reviews'); }}
              style={{
                padding: '8px 15px',
                background: tab === 'reviews' ? '#1c5fa8' : '#ffffff',
                color: tab === 'reviews' ? '#ffffff' : '#333333',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Star size={14} /> রিভিউ
              {pendingReviews > 0 && (
                <span style={{
                  background: '#dc2626',
                  color: '#fff',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '1px 7px',
                  borderRadius: '999px',
                }}>
                  {pendingReviews}
                </span>
              )}
            </button>
          )}

          {can('marketing_report.view') && (
            <button
              onClick={() => { setShowArchived(false); setMoreSettingsOpen(false); setTab('marketing'); }}
              style={{
                padding: '8px 15px',
                background: tab === 'marketing' ? '#1c5fa8' : '#ffffff',
                color: tab === 'marketing' ? '#ffffff' : '#333333',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              মার্কেটিং রিপোর্ট
            </button>
          )}

          {/* ✅ আরও সেটিংস (More Settings) — কম ব্যবহৃত ট্যাবগুলো এক জায়গায় পরিষ্কারভাবে রাখা হয়েছে */}
          {(() => {
            const moreActiveLabels = {
              analytics: 'Analytics',
              chatbot_analytics: 'চ্যাটবট অ্যানালিটিক্স',
              promo: 'Promo',
              profile_requests: 'Profile Requests',
              display: 'ডিসপ্লে সেটিংস',
              locations: 'লোকেশন ম্যানেজার',
              logs: 'Activity Log',
              user_access: 'User Access',
            };
            const isMoreTabActive = showArchived || Boolean(moreActiveLabels[tab]);
            const activeSubLabel = showArchived ? 'Archived' : moreActiveLabels[tab];
            return (
              <button
                type="button"
                aria-expanded={moreSettingsOpen}
                onClick={() => setMoreSettingsOpen((prev) => !prev)}
                style={{
                  padding: '8px 15px',
                  background: isMoreTabActive || moreSettingsOpen ? '#0f172a' : '#f8fafc',
                  color: isMoreTabActive || moreSettingsOpen ? '#ffffff' : '#1e293b',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Settings size={14} />
                <span>{activeSubLabel ? `আরও: ${activeSubLabel}` : 'আরও সেটিংস'}</span>
                {pendingProfileRequests > 0 && (
                  <span style={{
                    background: '#dc2626',
                    color: '#fff',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '1px 6px',
                    borderRadius: '999px',
                  }}>
                    {pendingProfileRequests}
                  </span>
                )}
                <ChevronDown
                  size={14}
                  style={{
                    transform: moreSettingsOpen ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.16s ease',
                  }}
                />
              </button>
            );
          })()}
        </div>
      </div>

      {/* ✅ Collapsible "আরও সেটিংস" Tray (Zero horizontal overflow clipping on mobile or desktop) */}
      {moreSettingsOpen && (
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '12px',
            padding: '14px 16px',
            marginBottom: '18px',
            boxShadow: '0 10px 28px -12px rgba(15, 23, 42, 0.18)',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: '700', color: '#64748b', marginBottom: '10px' }}>
            আরও সেটিংস ও অ্যাডভান্সড টুলস
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            {can('dashboard.view') && (
              <button
                onClick={() => { setShowArchived(false); setTab('analytics'); setMoreSettingsOpen(false); }}
                style={{
                  padding: '8px 14px',
                  background: tab === 'analytics' ? '#1c5fa8' : '#f8fafc',
                  color: tab === 'analytics' ? '#ffffff' : '#1e293b',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '13px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <BarChart3 size={14} /> Analytics
              </button>
            )}

            <button
              onClick={() => { setShowArchived(false); setTab('chatbot_analytics'); setMoreSettingsOpen(false); }}
              style={{
                padding: '8px 14px',
                background: tab === 'chatbot_analytics' ? '#0d9488' : '#f8fafc',
                color: tab === 'chatbot_analytics' ? '#ffffff' : '#1e293b',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '13px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Bot size={14} /> চ্যাটবট অ্যানালিটিক্স
            </button>

            <Link
              to="/admin/train-chatbot"
              onClick={() => setMoreSettingsOpen(false)}
              style={{
                padding: '8px 14px',
                background: '#f8fafc',
                color: '#1e293b',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '13px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                textDecoration: 'none',
              }}
            >
              <Bot size={14} /> চ্যাটবট ট্রেইনিং
            </Link>

            {can('dashboard.view') && (
              <button
                onClick={() => { setShowArchived(false); setTab('promo'); setMoreSettingsOpen(false); }}
                style={{
                  padding: '8px 14px',
                  background: tab === 'promo' ? '#1c5fa8' : '#f8fafc',
                  color: tab === 'promo' ? '#ffffff' : '#1e293b',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '13px',
                }}
              >
                📢 Promo
              </button>
            )}

            {(user?.role === 'admin' || user?.role === 'sub-admin') && (
              <button
                onClick={() => { setShowArchived(false); setTab('profile_requests'); setMoreSettingsOpen(false); }}
                style={{
                  padding: '8px 14px',
                  background: tab === 'profile_requests' ? '#1c5fa8' : '#f8fafc',
                  color: tab === 'profile_requests' ? '#ffffff' : '#1e293b',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '13px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <UserCheck size={14} /> Profile Requests
                {pendingProfileRequests > 0 && (
                  <span style={{
                    background: '#dc2626',
                    color: '#fff',
                    fontSize: '11px',
                    fontWeight: 700,
                    borderRadius: '10px',
                    padding: '1px 7px',
                    minWidth: '18px',
                    textAlign: 'center',
                  }}>
                    {pendingProfileRequests}
                  </span>
                )}
              </button>
            )}

            {can('display.view') && (
              <button
                onClick={() => { setShowArchived(false); setTab('display'); setMoreSettingsOpen(false); }}
                style={{
                  padding: '8px 14px',
                  background: tab === 'display' ? '#1c5fa8' : '#f8fafc',
                  color: tab === 'display' ? '#ffffff' : '#1e293b',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '13px',
                }}
              >
                📺 ডিসপ্লে সেটিংস
              </button>
            )}

            {can('location.view') && (
              <button
                onClick={() => { setShowArchived(false); setTab('locations'); setMoreSettingsOpen(false); }}
                style={{
                  padding: '8px 14px',
                  background: tab === 'locations' ? '#1c5fa8' : '#f8fafc',
                  color: tab === 'locations' ? '#ffffff' : '#1e293b',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '13px',
                }}
              >
                📍 লোকেশন ম্যানেজার
              </button>
            )}

            {can('activity_log.view') && (
              <button
                onClick={() => { setShowArchived(false); setTab('logs'); setMoreSettingsOpen(false); }}
                style={{
                  padding: '8px 14px',
                  background: tab === 'logs' ? '#1c5fa8' : '#f8fafc',
                  color: tab === 'logs' ? '#ffffff' : '#1e293b',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '13px',
                }}
              >
                Activity Log
              </button>
            )}

            {can('user.view') && (
              <button
                onClick={() => { setShowArchived(false); setTab('user_access'); setMoreSettingsOpen(false); }}
                style={{
                  padding: '8px 14px',
                  background: tab === 'user_access' ? '#1c5fa8' : '#f8fafc',
                  color: tab === 'user_access' ? '#ffffff' : '#1e293b',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '13px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Shield size={14} /> User Access
              </button>
            )}

            {can('archive.view') && (
              <button
                onClick={() => { setShowArchived(!showArchived); setTab('appointments'); setMoreSettingsOpen(false); }}
                style={{
                  padding: '8px 14px',
                  background: showArchived ? '#374151' : '#f8fafc',
                  color: showArchived ? '#ffffff' : '#1e293b',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '13px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                {showArchived ? '← Active List' : `📦 Archived (${archivedAppointments.length})`}
              </button>
            )}
          </div>
        </div>
      )}

      {tab === 'overview' && !showArchived && can('dashboard.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <Overview appointments={activeAppointments} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'analytics' && can('dashboard.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <AnalyticsDashboard user={user} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'chatbot_analytics' && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <ChatbotAnalytics hospitalId={hospitalId} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'queue' && can('booking.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <QueueControlPanel user={user} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'promo' && can('dashboard.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <PromoManager />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'reviews' && can('dashboard.view') && (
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

      {tab === 'diagnostics' && can('dashboard.view') && (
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

      {tab === 'blog' && can('dashboard.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <BlogManager hospitalId={hospitalId} user={user} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'sms_marketing' && can('dashboard.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <SmsCampaignManager hospitalId={hospitalId} user={user} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'blood_camp' && can('dashboard.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <BloodCampManager hospitalId={hospitalId} user={user} />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'poster_studio' && can('dashboard.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <SchedulePosterStudio
              hospitalId={hospitalId}
              initialDepartments={departments}
              initialPanels={panels}
            />
          </Suspense>
        </SafeArea>
      )}

      {tab === 'profile_requests' &&
        (user?.role === 'admin' || user?.role === 'sub-admin') && (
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

      {tab === 'display' && can('display.view') && (
        <SafeArea>
          <Suspense fallback={<TabLoader />}>
            <DisplaySettings user={user} />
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
            onApprove={handleApprove}
            onSetRole={handleSetRole}
            onDeleteUser={handleDeleteUser}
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
                style={{ padding: '6px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', background: '#fff', fontFamily: 'inherit', cursor: 'pointer' }}
              >
                <option value="all">👤 সব ইউজার</option>
                {uniqueLogUsers.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>

              <select
                value={logModuleFilter}
                onChange={(e) => setLogModuleFilter(e.target.value)}
                style={{ padding: '6px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', background: '#fff', fontFamily: 'inherit', cursor: 'pointer' }}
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
                style={{ padding: '6px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '13px', background: '#fff', fontFamily: 'inherit', cursor: 'pointer' }}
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
                style={{ padding: '6px 14px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontSize: '12.5px', fontWeight: '600', fontFamily: 'inherit' }}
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
    </div>
  );
}
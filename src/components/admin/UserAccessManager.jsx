// src/components/admin/UserAccessManager.jsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { auth, db, collection, onSnapshot } from '../../firebase';
import { useHospital } from '../../context/HospitalContext';
import { usePermission } from '../../context/PermissionContext';
import { getRoleLabel, isSuperAdminRole, isAdminRole } from '../../utils/permissions';
import { getUserPresence, toBnNumber } from '../../utils/userPresence';
import PermissionMatrix from './PermissionMatrix';
import UserPresenceBadge from './UserPresenceBadge';
import { Search, Users, Shield, Lock, Unlock, RefreshCw, AlertCircle, KeyRound } from 'lucide-react';

function formatLogTimeBn(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('bn-BD', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

const RESET_TYPE_LABELS = {
  mobile_otp_reset: 'মোবাইল OTP রিসেট',
  mobile_password_set: 'নতুন মোবাইল পাসওয়ার্ড',
  email_reset: 'ইমেইল রিসেট',
  mobile_otp_send: 'মোবাইল OTP',
};

const RESET_STATUS_META = {
  completed: { label: 'সম্পন্ন', bg: '#dcfce7', color: '#166534' },
  otp_sent: { label: 'OTP পাঠানো', bg: '#e0f2fe', color: '#0369a1' },
  blocked_7d_limit: { label: '৭ দিনের লকে ব্লক', bg: '#fef3c7', color: '#92400e' },
  blocked_locked: { label: 'লক অ্যাকাউন্ট ব্লক', bg: '#fee2e2', color: '#991b1b' },
};

export default function UserAccessManager({ user: currentUser }) {
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || 'alafiyah_main';
  const { can } = usePermission();

  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'reset_logs'
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [presenceNowMs, setPresenceNowMs] = useState(() => Date.now());

  // Password Reset Security Logs
  const [resetLogs, setResetLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [busyUid, setBusyUid] = useState('');
  const [actionNotice, setActionNotice] = useState('');

  const fetchResetLogs = useCallback(async () => {
    const fbUser = auth.currentUser;
    if (!fbUser) return;
    setLogsLoading(true);
    try {
      const idToken = await fbUser.getIdToken();
      const res = await fetch('/api/notify-booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          action: 'admin_password_reset_logs',
          hospitalId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setResetLogs(Array.isArray(data.logs) ? data.logs : []);
      }
    } catch (err) {
      console.error('Reset logs fetch error:', err);
    } finally {
      setLogsLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    if (activeTab === 'reset_logs') {
      fetchResetLogs();
    }
  }, [activeTab, fetchResetLogs]);

  const handleToggleLock = async ({ targetUid = '', identifier = '', currentlyLocked = false, label = '' }) => {
    const nextLock = !currentlyLocked;
    let reason = '';
    if (nextLock) {
      const input = window.prompt(
        `আপনি কি "${label || identifier || targetUid}" অ্যাকাউন্টটি লক করতে চান?\nকারণ লিখুন (ঐচ্ছিক):`,
        'সন্দেহজনক পাসওয়ার্ড রিসেট / স্ক্যাম'
      );
      if (input === null) return;
      reason = input;
    } else if (!window.confirm(`"${label || identifier || targetUid}" অ্যাকাউন্টটি আনলক করতে চান?`)) {
      return;
    }

    const busyKey = targetUid || identifier;
    setBusyUid(busyKey);
    setActionNotice('');
    try {
      const fbUser = auth.currentUser;
      const idToken = await fbUser.getIdToken();
      const res = await fetch('/api/notify-booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          action: 'admin_toggle_account_lock',
          hospitalId,
          targetUid,
          identifier,
          lock: nextLock,
          reason,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        alert(data.error || 'অ্যাকাউন্ট লক/আনলক করা যায়নি।');
        return;
      }
      setActionNotice(data.message || (nextLock ? 'অ্যাকাউন্ট লক করা হয়েছে।' : 'অ্যাকাউন্ট আনলক করা হয়েছে।'));
      if (activeTab === 'reset_logs') {
        fetchResetLogs();
      }
    } catch (err) {
      alert(err?.message || 'অ্যাকাউন্ট লক/আনলক করতে সমস্যা হয়েছে।');
    } finally {
      setBusyUid('');
    }
  };

  // Real-time users list
  useEffect(() => {
    if (!hospitalId) return;
    setLoading(true);
    const ref = collection(db, 'hospitals', hospitalId, 'users');
    const unsub = onSnapshot(
      ref,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setUsers(list);
        setLoading(false);
      },
      (err) => {
        console.error('Users listener error:', err);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [hospitalId]);

  const viewerIsSuperAdmin = isSuperAdminRole(currentUser?.role);
  const viewerIsAdmin = isAdminRole(currentUser?.role);

  useEffect(() => {
    if (!viewerIsSuperAdmin) return undefined;
    const id = window.setInterval(() => setPresenceNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, [viewerIsSuperAdmin]);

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
        (u.mobile || '').toLowerCase().includes(term) ||
        (u.id || '').toLowerCase().includes(term) ||
        (u.designation || '').toLowerCase().includes(term)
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

  const filteredResetLogs = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return resetLogs;
    return resetLogs.filter(
      (l) =>
        (l.resolvedName || '').toLowerCase().includes(term) ||
        (l.identifier || '').toLowerCase().includes(term) ||
        (l.ip || '').toLowerCase().includes(term) ||
        (l.reason || '').toLowerCase().includes(term)
    );
  }, [resetLogs, searchTerm]);

  if (!can('user.view') && !viewerIsAdmin) {
    return (
      <div style={{ background: '#fff', padding: '40px', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
        <AlertCircle size={48} color="#dc2626" />
        <h3 style={{ color: '#dc2626', marginTop: '12px' }}>Access Denied</h3>
        <p style={{ color: '#64748b' }}>আপনার এই পেজ দেখার permission নেই।</p>
      </div>
    );
  }

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={22} color="#1c5fa8" /> User Access & Security Monitor
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748b' }}>
            ইউজার পারমিশন, পাসওয়ার্ড রিসেট লগ ও সন্দেহজনক অ্যাকাউন্ট লক/আনলক নিয়ন্ত্রণ করুন
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', borderRadius: '8px', padding: '4px 12px', minWidth: '280px' }}>
          <Search size={16} color="#64748b" />
          <input
            type="text"
            placeholder="নাম / মোবাইল / ইমেইল / IP সার্চ করুন..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ border: 'none', background: 'transparent', outline: 'none', padding: '8px 10px', fontSize: '14px', width: '100%' }}
          />
        </div>
      </div>

      {/* Sub-Tabs: Users vs Password Reset Security Monitor */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 15px',
              borderRadius: '9px',
              border: activeTab === 'users' ? '1.5px solid #1c5fa8' : '1px solid #cbd5e1',
              background: activeTab === 'users' ? '#1c5fa8' : '#f8fafc',
              color: activeTab === 'users' ? '#fff' : '#334155',
              fontWeight: '700',
              fontSize: '13.5px',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <Users size={15} /> ইউজার ও পারমিশন ({visibleUsers.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reset_logs')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 15px',
              borderRadius: '9px',
              border: activeTab === 'reset_logs' ? '1.5px solid #b45309' : '1px solid #cbd5e1',
              background: activeTab === 'reset_logs' ? '#b45309' : '#f8fafc',
              color: activeTab === 'reset_logs' ? '#fff' : '#334155',
              fontWeight: '700',
              fontSize: '13.5px',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <KeyRound size={15} /> পাসওয়ার্ড রিসেট ও সিকিউরিটি লগ
          </button>
          {viewerIsSuperAdmin && activeTab === 'users' && (
            <button
              type="button"
              onClick={() => setOnlyOnline((prev) => !prev)}
              title="শুধু এখন অনলাইন থাকা ইউজার ফিল্টার করুন (শুধুমাত্র সুপার অ্যাডমিনের জন্য)"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '9px 14px',
                borderRadius: '9px',
                border: '1.5px solid #86efac',
                background: onlyOnline ? '#166534' : '#dcfce7',
                color: onlyOnline ? '#ffffff' : '#166534',
                fontWeight: '700',
                fontSize: '13px',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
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
        </div>

        {activeTab === 'reset_logs' && (
          <button
            type="button"
            onClick={fetchResetLogs}
            disabled={logsLoading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              background: '#fff',
              color: '#334155',
              fontWeight: '700',
              fontSize: '12.5px',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <RefreshCw size={14} /> রিফ্রেশ
          </button>
        )}
      </div>

      {actionNotice && (
        <div style={{ marginBottom: '14px', padding: '10px 14px', borderRadius: '9px', background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', fontSize: '13px', fontWeight: '700' }}>
          ✓ {actionNotice}
        </div>
      )}

      {activeTab === 'reset_logs' ? (
        logsLoading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>সিকিউরিটি লগ লোড হচ্ছে...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ padding: '11px' }}>সময়</th>
                  <th style={{ padding: '11px' }}>ইউজার ও মোবাইল/ইমেইল</th>
                  <th style={{ padding: '11px' }}>ধরন</th>
                  <th style={{ padding: '11px' }}>স্ট্যাটাস ও বিবরণ</th>
                  <th style={{ padding: '11px' }}>IP</th>
                  <th style={{ padding: '11px', textAlign: 'center' }}>অ্যাকাউন্ট লক</th>
                </tr>
              </thead>
              <tbody>
                {filteredResetLogs.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                      এখনো কোনো পাসওয়ার্ড রিসেট লগ নেই।
                    </td>
                  </tr>
                ) : (
                  filteredResetLogs.map((log) => {
                    const st = RESET_STATUS_META[log.status] || { label: log.status || '—', bg: '#f1f5f9', color: '#475569' };
                    const isSelf = log.resolvedUid && log.resolvedUid === currentUser?.uid;
                    const busyKey = log.resolvedUid || log.identifier;
                    return (
                      <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9', background: log.isLocked ? '#fef2f2' : '#fff' }}>
                        <td style={{ padding: '11px', fontSize: '12.5px', color: '#475569', whiteSpace: 'nowrap' }}>
                          {formatLogTimeBn(log.createdAt)}
                        </td>
                        <td style={{ padding: '11px' }}>
                          <div style={{ fontWeight: '700', fontSize: '13.5px', color: '#0f172a' }}>{log.resolvedName}</div>
                          <div style={{ fontFamily: 'monospace', fontSize: '12.5px', color: '#1c5fa8', fontWeight: '600' }}>
                            {log.identifier || '—'}
                          </div>
                        </td>
                        <td style={{ padding: '11px', fontSize: '12.5px', fontWeight: '700', color: '#334155' }}>
                          {RESET_TYPE_LABELS[log.type] || log.type}
                        </td>
                        <td style={{ padding: '11px' }}>
                          <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '99px', fontSize: '11.5px', fontWeight: '700', background: st.bg, color: st.color }}>
                            {st.label}
                          </span>
                          {log.reason && (
                            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '3px' }}>{log.reason}</div>
                          )}
                        </td>
                        <td style={{ padding: '11px', fontFamily: 'monospace', fontSize: '12px', color: '#64748b' }}>
                          {log.ip || '—'}
                        </td>
                        <td style={{ padding: '11px', textAlign: 'center' }}>
                          {isSelf ? (
                            <span style={{ fontSize: '12px', color: '#94a3b8' }}>নিজ অ্যাকাউন্ট</span>
                          ) : (
                            <button
                              type="button"
                              disabled={busyUid === busyKey}
                              onClick={() =>
                                handleToggleLock({
                                  targetUid: log.resolvedUid,
                                  identifier: log.identifier,
                                  currentlyLocked: log.isLocked,
                                  label: `${log.resolvedName} (${log.identifier})`,
                                })
                              }
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '6px 12px',
                                borderRadius: '7px',
                                border: 'none',
                                background: log.isLocked ? '#16a34a' : '#dc2626',
                                color: '#fff',
                                fontSize: '12.5px',
                                fontWeight: '700',
                                cursor: busyUid === busyKey ? 'not-allowed' : 'pointer',
                                fontFamily: 'inherit',
                              }}
                            >
                              {log.isLocked ? (
                                <>
                                  <Unlock size={13} /> আনলক করুন
                                </>
                              ) : (
                                <>
                                  <Lock size={13} /> লক করুন
                                </>
                              )}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )
      ) : loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>লোড হচ্ছে...</div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f1f5f9', textAlign: 'left' }}>
                <th style={{ padding: '12px' }}>নাম</th>
                <th style={{ padding: '12px' }}>User ID</th>
                <th style={{ padding: '12px' }}>Designation</th>
                <th style={{ padding: '12px' }}>Role</th>
                {viewerIsSuperAdmin && (
                  <th style={{ padding: '12px' }}>এক্টিভ স্ট্যাটাস</th>
                )}
                <th style={{ padding: '12px' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={viewerIsSuperAdmin ? '7' : '6'} style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                    কোনো ইউজার পাওয়া যায়নি
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px', fontWeight: '600' }}>{u.name || u.displayName || 'নাম নেই'}</td>
                    <td style={{ padding: '12px', fontFamily: 'monospace', fontSize: '12px', color: '#475569' }}>
                      {u.id}
                    </td>
                    <td style={{ padding: '12px', fontSize: '13px', color: '#64748b' }}>
                      <div>{u.designation || '-'}</div>
                      {u.doctorName && (
                        <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#0f766e', marginTop: '2px' }}>
                          🩺 {u.doctorName}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span
                        style={{
                          background: isSuperAdminRole(u.role)
                            ? '#0f172a'
                            : u.role === 'admin'
                              ? '#dbeafe'
                              : u.role === 'sub-admin'
                                ? '#ede9fe'
                                : '#f1f5f9',
                          color: isSuperAdminRole(u.role)
                            ? '#fde68a'
                            : u.role === 'admin'
                              ? '#1e40af'
                              : u.role === 'sub-admin'
                                ? '#6d28d9'
                                : '#475569',
                          padding: '3px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '600',
                        }}
                      >
                        {isSuperAdminRole(u.role) ? '👑 Super Admin (Hidden)' : getRoleLabel(u.role)}
                      </span>
                    </td>
                    {viewerIsSuperAdmin && (
                      <td style={{ padding: '12px' }}>
                        <UserPresenceBadge user={u} nowMs={presenceNowMs} />
                      </td>
                    )}
                    <td style={{ padding: '12px' }}>
                      <span
                        style={{
                          background: u.isActive === false || u.accountLocked ? '#fee2e2' : u.approved ? '#dcfce7' : '#fef3c7',
                          color: u.isActive === false || u.accountLocked ? '#991b1b' : u.approved ? '#166534' : '#92400e',
                          padding: '3px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '600',
                        }}
                      >
                        {u.isActive === false || u.accountLocked ? '🔒 Locked' : u.approved ? 'Active' : 'Pending'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
                        <button
                          onClick={() => setSelectedUser(u)}
                          disabled={!can('user.permission_manage') && !viewerIsAdmin}
                          style={{
                            background: can('user.permission_manage') || viewerIsAdmin ? '#1c5fa8' : '#94a3b8',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '6px 12px',
                            cursor: can('user.permission_manage') || viewerIsAdmin ? 'pointer' : 'not-allowed',
                            fontSize: '12.5px',
                            fontWeight: '600',
                          }}
                        >
                          Manage Access
                        </button>
                        {u.id !== currentUser?.uid && (
                          <button
                            type="button"
                            disabled={busyUid === u.id}
                            onClick={() =>
                              handleToggleLock({
                                targetUid: u.id,
                                identifier: u.mobile || u.email || u.id,
                                currentlyLocked: u.isActive === false || u.accountLocked === true,
                                label: u.name || u.mobile || u.email || u.id,
                              })
                            }
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              background: u.isActive === false || u.accountLocked ? '#16a34a' : '#dc2626',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '6px',
                              padding: '6px 10px',
                              cursor: busyUid === u.id ? 'not-allowed' : 'pointer',
                              fontSize: '12.5px',
                              fontWeight: '600',
                            }}
                          >
                            {u.isActive === false || u.accountLocked ? <><Unlock size={13} /> আনলক</> : <><Lock size={13} /> লক</>}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedUser && (
        <PermissionMatrix
          user={selectedUser}
          currentUser={currentUser}
          onClose={() => setSelectedUser(null)}
          onSaved={() => {
            console.log('✅ Permissions saved — real-time listener will refresh');
            setSelectedUser(null);
          }}
        />
      )}
    </div>
  );
}
// src/components/admin/DiagnosticManager.jsx
// ==================================================
// 🧪 Admin Diagnostic Requests & Settings Manager
// ==================================================
import { useState, useEffect, useCallback } from 'react';
import {
  FlaskConical,
  PhoneCall,
  CheckCircle2,
  XCircle,
  Trash2,
  RefreshCw,
  Save,
  ExternalLink,
} from 'lucide-react';
import {
  getDiagnosticBookings,
  updateDiagnosticBookingStatus,
  deleteDiagnosticBooking,
  getDiagnosticSettings,
  saveDiagnosticSettings,
} from '../../services/diagnosticService';
import { DIAGNOSTIC_SERVICES, HEALTH_PACKAGES } from '../../data/diagnosticsData';

const TYPE_LABELS = {
  hospital_visit: '🏥 হাসপাতালে পরীক্ষা',
  home_sample: '🏠 হোম স্যাম্পল',
  package: '🎁 হেলথ প্যাকেজ',
};

const STATUS_BADGE = {
  pending: { bg: '#fef3c7', color: '#b45309', label: 'অপেক্ষমান' },
  confirmed: { bg: '#dbeafe', color: '#1d4ed8', label: 'নিশ্চিত' },
  completed: { bg: '#dcfce7', color: '#15803d', label: 'সম্পন্ন' },
  cancelled: { bg: '#fee2e2', color: '#b91c1c', label: 'বাতিল' },
};

export default function DiagnosticManager({
  hospitalId = 'alafiyah_main',
  user,
  onPendingCountChange,
}) {
  const [subTab, setSubTab] = useState('requests'); // 'requests' | 'settings'
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [busyId, setBusyId] = useState(null);

  // Settings state
  const [settings, setSettings] = useState({
    discountBannerText: 'সকল প্যাথলজি, রেডিওলজি ও হেলথ চেকআপ প্যাকেজে আকর্ষণীয় ডিসকাউন্ট!',
    packagePrices: {},
    testPrices: {},
    hiddenSlugs: [],
  });
  const [savingSettings, setSavingSettings] = useState(false);

  const fetchBookings = useCallback(
    async (showSpinner = true) => {
      if (showSpinner) setLoading(true);
      try {
        const list = await getDiagnosticBookings(hospitalId);
        setBookings(list);
        if (typeof onPendingCountChange === 'function') {
          onPendingCountChange(list.filter((b) => b.status === 'pending').length);
        }
      } catch (err) {
        console.error('❌ DiagnosticManager load error:', err);
      } finally {
        setLoading(false);
      }
    },
    [hospitalId, onPendingCountChange]
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      getDiagnosticBookings(hospitalId).catch(() => []),
      getDiagnosticSettings(hospitalId, { force: true }).catch(() => null),
    ]).then(([list, cfg]) => {
      if (!active) return;
      setBookings(list);
      if (typeof onPendingCountChange === 'function') {
        onPendingCountChange(list.filter((b) => b.status === 'pending').length);
      }
      if (cfg) {
        setSettings((prev) => ({ ...prev, ...cfg }));
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [hospitalId, onPendingCountChange]);

  const handleStatus = async (id, nextStatus) => {
    setBusyId(id);
    try {
      await updateDiagnosticBookingStatus(hospitalId, id, nextStatus, user);
      setBookings((prev) => {
        const updated = prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b));
        if (typeof onPendingCountChange === 'function') {
          onPendingCountChange(updated.filter((b) => b.status === 'pending').length);
        }
        return updated;
      });
    } catch (err) {
      alert(err?.message || 'স্ট্যাটাস আপডেট করা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('এই রিকোয়েস্টটি স্থায়ীভাবে মুছে ফেলতে চান?')) return;
    setBusyId(id);
    try {
      await deleteDiagnosticBooking(hospitalId, id);
      setBookings((prev) => {
        const rem = prev.filter((b) => b.id !== id);
        if (typeof onPendingCountChange === 'function') {
          onPendingCountChange(rem.filter((b) => b.status === 'pending').length);
        }
        return rem;
      });
    } catch (err) {
      alert(err?.message || 'মুছে ফেলা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveDiagnosticSettings(hospitalId, settings);
      alert('✅ ডায়াগনস্টিক সেটিংস সংরক্ষণ হয়েছে!');
    } catch (err) {
      alert(err?.message || 'সংরক্ষণ করতে সমস্যা হয়েছে।');
    } finally {
      setSavingSettings(false);
    }
  };

  const toggleHiddenSlug = (slug) => {
    setSettings((prev) => {
      const hidden = Array.isArray(prev.hiddenSlugs) ? prev.hiddenSlugs : [];
      return {
        ...prev,
        hiddenSlugs: hidden.includes(slug)
          ? hidden.filter((s) => s !== slug)
          : [...hidden, slug],
      };
    });
  };

  const filtered =
    filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 10px rgba(15,23,42,0.05)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 18, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FlaskConical size={19} color="#0d9488" /> ডায়াগনস্টিক বুকিং ও সেটিংস
          </h3>
          <p style={{ margin: '3px 0 0', fontSize: 13, color: '#64748b' }}>
            রোগীদের টেস্ট বুকিং, হোম স্যাম্পল কালেকশন ও হেলথ প্যাকেজ রিকোয়েস্ট পরিচালনা করুন।
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a
            href="/diagnostics"
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#f8fafc', color: '#1c5fa8', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}
          >
            পাবলিক পেজ <ExternalLink size={13} />
          </a>
          <button
            type="button"
            onClick={() => setSubTab('requests')}
            style={{ padding: '7px 13px', borderRadius: 8, border: '1px solid #cbd5e1', background: subTab === 'requests' ? '#0d9488' : '#fff', color: subTab === 'requests' ? '#fff' : '#334155', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}
          >
            বুকিং রিকোয়েস্ট ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('settings')}
            style={{ padding: '7px 13px', borderRadius: 8, border: '1px solid #cbd5e1', background: subTab === 'settings' ? '#1c5fa8' : '#fff', color: subTab === 'settings' ? '#fff' : '#334155', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}
          >
            ⚙️ দাম ও সেবা কন্ট্রোল
          </button>
        </div>
      </div>

      {subTab === 'requests' ? (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
              {[
                { key: 'pending', label: `অপেক্ষমান (${bookings.filter((b) => b.status === 'pending').length})` },
                { key: 'confirmed', label: `নিশ্চিত (${bookings.filter((b) => b.status === 'confirmed').length})` },
                { key: 'completed', label: `সম্পন্ন (${bookings.filter((b) => b.status === 'completed').length})` },
                { key: 'all', label: `সব (${bookings.length})` },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFilter(item.key)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 8,
                    border: '1px solid #cbd5e1',
                    background: filter === item.key ? '#1c5fa8' : '#fff',
                    color: filter === item.key ? '#fff' : '#334155',
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => fetchBookings(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              <RefreshCw size={13} /> রিফ্রেশ
            </button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 30, color: '#64748b' }}>লোড হচ্ছে...</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 36, background: '#f8fafc', borderRadius: 10, border: '1px dashed #cbd5e1', color: '#64748b' }}>
              এই ক্যাটাগরিতে কোনো ডায়াগনস্টিক রিকোয়েস্ট নেই।
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filtered.map((b) => {
                const st = STATUS_BADGE[b.status] || STATUS_BADGE.pending;
                return (
                  <div
                    key={b.id}
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: 12,
                      padding: 14,
                      background: b.status === 'pending' ? '#fffbeb' : '#fff',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: 15.5, color: '#0f172a' }}>{b.patientName}</strong>
                          <span style={{ fontSize: 12, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: '#f1f5f9', color: '#334155' }}>
                            {TYPE_LABELS[b.bookingType] || b.bookingType}
                          </span>
                          <span style={{ fontSize: 11.5, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: st.bg, color: st.color }}>
                            {st.label}
                          </span>
                        </div>

                        <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
                          📞 <a href={`tel:${b.mobile}`} style={{ color: '#1c5fa8', fontWeight: 700, textDecoration: 'none' }}>{b.mobile}</a>
                          {b.preferredDate ? ` • 📅 ${b.preferredDate}` : ''}
                          {b.preferredTime ? ` (${b.preferredTime})` : ''}
                        </div>

                        {b.packageTitle && (
                          <div style={{ fontSize: 13, color: '#0f766e', fontWeight: 700, marginTop: 4 }}>
                            🎁 প্যাকেজ: {b.packageTitle}
                          </div>
                        )}
                        {b.serviceName && (
                          <div style={{ fontSize: 13, color: '#334155', marginTop: 3 }}>
                            🔬 বিভাগ: <strong>{b.serviceName}</strong>
                          </div>
                        )}
                        {Array.isArray(b.selectedTests) && b.selectedTests.length > 0 && (
                          <div style={{ fontSize: 13, color: '#0b2e59', marginTop: 4 }}>
                            📋 পরীক্ষা: {b.selectedTests.join(', ')}
                          </div>
                        )}
                        {b.address && (
                          <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
                            📍 ঠিকানা: {b.address}
                          </div>
                        )}
                        {b.notes && (
                          <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
                            📝 নোট: {b.notes}
                          </div>
                        )}
                      </div>

                      <a
                        href={`tel:${b.mobile}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 11px', borderRadius: 8, background: '#dcfce7', color: '#15803d', fontSize: 12.5, fontWeight: 700, textDecoration: 'none' }}
                      >
                        <PhoneCall size={13} /> কল করুন
                      </a>
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                      {b.status === 'pending' && (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => handleStatus(b.id, 'confirmed')}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 8, border: 'none', background: '#1c5fa8', color: '#fff', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                        >
                          <CheckCircle2 size={14} /> কনফার্ম
                        </button>
                      )}
                      {b.status !== 'completed' && (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => handleStatus(b.id, 'completed')}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 8, border: 'none', background: '#16a34a', color: '#fff', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                        >
                          <CheckCircle2 size={14} /> সম্পন্ন
                        </button>
                      )}
                      {b.status !== 'cancelled' && (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => handleStatus(b.id, 'cancelled')}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', color: '#475569', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                        >
                          <XCircle size={14} /> বাতিল
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyId === b.id}
                        onClick={() => handleDelete(b.id)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 8, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                      >
                        <Trash2 size={14} /> মুছুন
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>
              ডিসকাউন্ট ব্যানার টেক্সট (ডায়াগনস্টিক পেজের উপরে দেখাবে)
            </label>
            <input
              type="text"
              value={settings.discountBannerText || ''}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, discountBannerText: e.target.value }))
              }
              style={{ width: '100%', padding: '10px 12px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
              হেলথ প্যাকেজের মূল্য (খালি রাখলে "আকর্ষণীয় ডিসকাউন্ট" দেখাবে)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
              {HEALTH_PACKAGES.map((pkg) => (
                <div key={pkg.id} style={{ padding: 10, borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 5 }}>
                    {pkg.titleBn}
                  </div>
                  <input
                    type="text"
                    placeholder="যেমন: 2,500 (ঐচ্ছিক)"
                    value={settings.packagePrices?.[pkg.id] || ''}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        packagePrices: {
                          ...(prev.packagePrices || {}),
                          [pkg.id]: e.target.value,
                        },
                      }))
                    }
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, fontFamily: 'inherit', boxSizing: 'border-box' }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
              কোন কোন ডায়াগনস্টিক সেবা ওয়েবসাইটে চালু রাখবেন (টিক দিলে দেখাবে)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {DIAGNOSTIC_SERVICES.map((svc) => {
                const isVisible = !(settings.hiddenSlugs || []).includes(svc.slug);
                return (
                  <button
                    key={svc.slug}
                    type="button"
                    onClick={() => toggleHiddenSlug(svc.slug)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 999,
                      border: isVisible ? '1.5px solid #0d9488' : '1px solid #cbd5e1',
                      background: isVisible ? '#f0fdfa' : '#f1f5f9',
                      color: isVisible ? '#0f766e' : '#64748b',
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {isVisible ? '✓ ' : '✕ '} {svc.nameEn}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={savingSettings}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #1c5fa8, #0d9488)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              <Save size={15} /> {savingSettings ? 'সংরক্ষণ হচ্ছে...' : 'সেটিংস সংরক্ষণ করুন'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

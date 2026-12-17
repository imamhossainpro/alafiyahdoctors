// src/components/admin/DiagnosticManager.jsx
// ==================================================
// 🧪 Admin Diagnostic Full CMS & Bookings Manager
// ==================================================
// ✅ Sub-tabs:
//    1. বুকিং রিকোয়েস্ট (Bookings management)
//    2. সকল টেস্ট — ক্যাটাগরি অনুযায়ী দেখুন, যোগ, এডিট ও ডিলিট করুন
//    3. বিভাগসমূহ — ১৪টি ডায়াগনস্টিক বিভাগের সব তথ্য এডিট ও হাইড/শো
//    4. হেলথ প্যাকেজ — সব প্যাকেজ এডিট, মূল্য নির্ধারণ, নতুন প্যাকেজ যোগ
//    5. কন্টেন্ট ও FAQ — হিরো টেক্সট, ডিসকাউন্ট ব্যানার, রিপোর্ট সময় ও FAQ এডিট
// ==================================================
import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FlaskConical,
  PhoneCall,
  CheckCircle2,
  XCircle,
  Trash2,
  RefreshCw,
  Save,
  ExternalLink,
  Plus,
  Edit3,
  Search,
  Eye,
  EyeOff,
  RotateCcw,
  ClipboardList,
  Gift,
  FileText,
  Layers,
  X,
} from 'lucide-react';
import {
  getDiagnosticBookings,
  updateDiagnosticBookingStatus,
  deleteDiagnosticBooking,
  getDiagnosticSettings,
  saveDiagnosticSettings,
  resolveDiagnosticCatalog,
  DEFAULT_DIAGNOSTIC_SETTINGS,
} from '../../services/diagnosticService';
import {
  DIAGNOSTIC_SERVICES,
  DIAGNOSTIC_TESTS,
  HEALTH_PACKAGES,
  DIAGNOSTIC_FAQS,
} from '../../data/diagnosticsData';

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

const FIELD_STYLE = {
  width: '100%',
  padding: '8px 11px',
  borderRadius: 9,
  border: '1px solid #cbd5e1',
  fontSize: 13.5,
  fontFamily: 'inherit',
  boxSizing: 'border-box',
  background: '#ffffff',
  color: '#0f172a',
};

const LABEL_STYLE = {
  display: 'block',
  fontSize: 12.5,
  fontWeight: 700,
  color: '#334155',
  marginBottom: 4,
};

export default function DiagnosticManager({
  hospitalId = 'alafiyah_main',
  user,
  onPendingCountChange,
}) {
  const [subTab, setSubTab] = useState('requests'); // 'requests' | 'tests' | 'services' | 'packages' | 'content'
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [busyId, setBusyId] = useState(null);

  // Full editable CMS state
  const [cms, setCms] = useState(() => {
    const resolved = resolveDiagnosticCatalog(DEFAULT_DIAGNOSTIC_SETTINGS);
    return {
      discountBannerText: resolved.settings.discountBannerText,
      heroTitle: resolved.settings.heroTitle,
      heroSubtitle: resolved.settings.heroSubtitle,
      reportBannerTitle: resolved.settings.reportBannerTitle,
      reportBannerText: resolved.settings.reportBannerText,
      reportPortalUrl: resolved.settings.reportPortalUrl,
      embedReportPortal: Boolean(resolved.settings.embedReportPortal),
      hiddenSlugs: resolved.hiddenSlugs,
      services: resolved.services,
      tests: resolved.tests,
      packages: resolved.packages,
      faqs: resolved.faqs,
    };
  });
  const [savingCms, setSavingCms] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saveToast, setSaveToast] = useState('');

  // Tests tab UI filters & inline editor
  const [testCatFilter, setTestCatFilter] = useState('all');
  const [testSearch, setTestSearch] = useState('');
  const [editingTestIdx, setEditingTestIdx] = useState(null);
  const [testDraft, setTestDraft] = useState(null);
  const [addingTest, setAddingTest] = useState(false);

  // Services tab inline editor
  const [editingServiceSlug, setEditingServiceSlug] = useState(null);

  // Packages tab inline editor
  const [editingPkgIdx, setEditingPkgIdx] = useState(null);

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
        const resolved = resolveDiagnosticCatalog(cfg);
        setCms({
          discountBannerText: resolved.settings.discountBannerText,
          heroTitle: resolved.settings.heroTitle,
          heroSubtitle: resolved.settings.heroSubtitle,
          reportBannerTitle: resolved.settings.reportBannerTitle,
          reportBannerText: resolved.settings.reportBannerText,
          reportPortalUrl: resolved.settings.reportPortalUrl,
          embedReportPortal: Boolean(resolved.settings.embedReportPortal),
          hiddenSlugs: resolved.hiddenSlugs,
          services: resolved.services,
          tests: resolved.tests,
          packages: resolved.packages,
          faqs: resolved.faqs,
        });
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [hospitalId, onPendingCountChange]);

  const markDirty = (updater) => {
    setCms(updater);
    setDirty(true);
    setSaveToast('');
  };

  const handleSaveCms = async (customCms = null) => {
    const dataToSave = customCms || cms;
    setSavingCms(true);
    setSaveToast('');
    try {
      const testPrices = {};
      dataToSave.tests.forEach((t) => {
        if (t.price && String(t.price).trim()) {
          testPrices[t.code] = String(t.price).trim();
        }
      });
      const packagePrices = {};
      dataToSave.packages.forEach((p) => {
        if (p.price && String(p.price).trim()) {
          packagePrices[p.id] = String(p.price).trim();
        }
      });

      await saveDiagnosticSettings(hospitalId, {
        ...dataToSave,
        testPrices,
        packagePrices,
      });
      setDirty(false);
      setSaveToast('✅ সব পরিবর্তন লাইভ ওয়েবসাইটে সংরক্ষিত হয়েছে!');
      setTimeout(() => setSaveToast(''), 4000);
    } catch (err) {
      alert(err?.message || 'সংরক্ষণ করতে সমস্যা হয়েছে। Firestore Rules পাবলিশ করা আছে কি না চেক করুন।');
    } finally {
      setSavingCms(false);
    }
  };

  // --- Bookings actions ---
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

  const handleDeleteBooking = async (id) => {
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

  // --- Tests CMS actions ---
  const serviceMap = useMemo(() => {
    const map = {};
    cms.services.forEach((s) => {
      map[s.slug] = s;
    });
    return map;
  }, [cms.services]);

  const filteredTestsWithIndex = useMemo(() => {
    const q = testSearch.trim().toLowerCase();
    return cms.tests
      .map((t, idx) => ({ t, idx }))
      .filter(({ t }) => {
        if (testCatFilter !== 'all' && t.serviceSlug !== testCatFilter) return false;
        if (q) {
          const svc = serviceMap[t.serviceSlug];
          const hay = `${t.code} ${t.name} ${t.nameBn} ${t.sample} ${svc?.nameEn || ''} ${svc?.nameBn || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [cms.tests, testCatFilter, testSearch, serviceMap]);

  const startAddTest = () => {
    const defaultSlug = testCatFilter !== 'all' ? testCatFilter : cms.services[0]?.slug || 'pathology';
    setAddingTest(true);
    setEditingTestIdx(null);
    setTestDraft({
      code: `TST-${String(cms.tests.length + 1).padStart(3, '0')}`,
      name: '',
      nameBn: '',
      serviceSlug: defaultSlug,
      sample: 'Blood',
      fasting: false,
      reportTime: 'একই দিনে রাত ৮টায়',
      price: '',
    });
  };

  const startEditTest = (idx) => {
    setAddingTest(false);
    setEditingTestIdx(idx);
    setTestDraft({ ...cms.tests[idx] });
  };

  const commitTestDraft = (e) => {
    e.preventDefault();
    if (!testDraft?.name?.trim()) {
      alert('পরীক্ষার ইংরেজি নাম লিখুন।');
      return;
    }
    const cleaned = {
      code: String(testDraft.code || `TST-${cms.tests.length + 1}`).trim(),
      name: String(testDraft.name || '').trim(),
      nameBn: String(testDraft.nameBn || '').trim(),
      serviceSlug: testDraft.serviceSlug || 'pathology',
      sample: String(testDraft.sample || 'Blood').trim(),
      fasting: Boolean(testDraft.fasting),
      reportTime: String(testDraft.reportTime || 'একই দিনে রাত ৮টায়').trim(),
      price: String(testDraft.price || '').trim(),
    };

    markDirty((prev) => {
      const nextTests = [...prev.tests];
      if (addingTest) {
        nextTests.unshift(cleaned);
      } else if (editingTestIdx !== null) {
        nextTests[editingTestIdx] = cleaned;
      }
      return { ...prev, tests: nextTests };
    });

    setAddingTest(false);
    setEditingTestIdx(null);
    setTestDraft(null);
  };

  const deleteTestAt = (idx) => {
    const t = cms.tests[idx];
    if (!window.confirm(`"${t?.name}" পরীক্ষাটি তালিকা থেকে মুছে ফেলতে চান?`)) return;
    markDirty((prev) => ({
      ...prev,
      tests: prev.tests.filter((_, i) => i !== idx),
    }));
    if (editingTestIdx === idx) {
      setEditingTestIdx(null);
      setTestDraft(null);
    }
  };

  // --- Services CMS actions ---
  const updateServiceField = (slug, field, value) => {
    markDirty((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.slug === slug ? { ...s, [field]: value } : s)),
    }));
  };

  const toggleHiddenSlug = (slug) => {
    markDirty((prev) => {
      const hidden = Array.isArray(prev.hiddenSlugs) ? prev.hiddenSlugs : [];
      return {
        ...prev,
        hiddenSlugs: hidden.includes(slug)
          ? hidden.filter((s) => s !== slug)
          : [...hidden, slug],
      };
    });
  };

  // --- Packages CMS actions ---
  const updatePackageField = (idx, field, value) => {
    markDirty((prev) => ({
      ...prev,
      packages: prev.packages.map((p, i) => (i === idx ? { ...p, [field]: value } : p)),
    }));
  };

  const addNewPackage = () => {
    const newPkg = {
      id: `custom-pkg-${Date.now()}`,
      badge: 'নতুন অফার',
      color: '#1c5fa8',
      titleBn: 'নতুন হেলথ চেকআপ প্যাকেজ',
      titleEn: 'Custom Health Package',
      subtitle: 'প্রয়োজনীয় পরীক্ষাগুলো একসাথে সাশ্রয়ী মূল্যে',
      fasting: false,
      price: '',
      tests: ['CBC with ESR', 'Random Blood Sugar (RBS)', 'Urine R/E'],
    };
    markDirty((prev) => ({
      ...prev,
      packages: [...prev.packages, newPkg],
    }));
    setEditingPkgIdx(cms.packages.length);
  };

  const deletePackageAt = (idx) => {
    if (!window.confirm('এই হেলথ প্যাকেজটি মুছে ফেলতে চান?')) return;
    markDirty((prev) => ({
      ...prev,
      packages: prev.packages.filter((_, i) => i !== idx),
    }));
    setEditingPkgIdx(null);
  };

  // --- FAQs CMS actions ---
  const updateFaqField = (idx, field, value) => {
    markDirty((prev) => ({
      ...prev,
      faqs: prev.faqs.map((f, i) => (i === idx ? { ...f, [field]: value } : f)),
    }));
  };

  const addFaq = () => {
    markDirty((prev) => ({
      ...prev,
      faqs: [...prev.faqs, { q: '', a: '' }],
    }));
  };

  const deleteFaq = (idx) => {
    markDirty((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, i) => i !== idx),
    }));
  };

  const resetDefaults = () => {
    if (!window.confirm('সব টেস্ট, বিভাগ, প্যাকেজ ও FAQ ডিফল্ট অবস্থায় ফিরিয়ে আনবেন?')) return;
    markDirty(() => ({
      discountBannerText: DEFAULT_DIAGNOSTIC_SETTINGS.discountBannerText,
      heroTitle: DEFAULT_DIAGNOSTIC_SETTINGS.heroTitle,
      heroSubtitle: DEFAULT_DIAGNOSTIC_SETTINGS.heroSubtitle,
      reportBannerTitle: DEFAULT_DIAGNOSTIC_SETTINGS.reportBannerTitle,
      reportBannerText: DEFAULT_DIAGNOSTIC_SETTINGS.reportBannerText,
      reportPortalUrl: DEFAULT_DIAGNOSTIC_SETTINGS.reportPortalUrl,
      embedReportPortal: false,
      hiddenSlugs: [],
      services: DIAGNOSTIC_SERVICES,
      tests: DIAGNOSTIC_TESTS,
      packages: HEALTH_PACKAGES,
      faqs: DIAGNOSTIC_FAQS,
    }));
  };

  const filteredBookings =
    filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div style={{ background: '#ffffff', borderRadius: 14, padding: 20, boxShadow: '0 2px 12px rgba(15,23,42,0.06)' }}>
      {/* Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 19, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FlaskConical size={20} color="#0d9488" /> ডায়াগনস্টিক CMS ও বুকিং ম্যানেজার
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
            বুকিং রিকোয়েস্ট, ক্যাটাগরি অনুযায়ী সকল টেস্ট, ১৪টি বিভাগ, হেলথ প্যাকেজ ও সব কন্টেন্ট এখান থেকেই এডিট করুন।
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <a
            href="/diagnostics"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '7px 12px',
              borderRadius: 9,
              border: '1px solid #cbd5e1',
              background: '#f8fafc',
              color: '#1c5fa8',
              fontSize: 13,
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            পাবলিক পেজ <ExternalLink size={13} />
          </a>

          {subTab !== 'requests' && (
            <button
              type="button"
              disabled={savingCms}
              onClick={() => handleSaveCms()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 9,
                border: 'none',
                background: dirty ? '#0d9488' : '#1c5fa8',
                color: '#ffffff',
                fontSize: 13.5,
                fontWeight: 700,
                cursor: savingCms ? 'wait' : 'pointer',
                fontFamily: 'inherit',
                boxShadow: dirty ? '0 4px 14px rgba(13,148,136,0.35)' : 'none',
              }}
            >
              <Save size={15} />
              {savingCms ? 'সংরক্ষণ হচ্ছে...' : dirty ? 'পরিবর্তন সেভ করুন *' : 'সেভ করুন'}
            </button>
          )}
        </div>
      </div>

      {saveToast && (
        <div
          style={{
            marginBottom: 14,
            padding: '10px 14px',
            borderRadius: 10,
            background: '#ecfdf8',
            border: '1px solid #b8ece0',
            color: '#0f766e',
            fontSize: 13.5,
            fontWeight: 700,
          }}
        >
          {saveToast}
        </div>
      )}

      {dirty && subTab !== 'requests' && (
        <div
          style={{
            marginBottom: 14,
            padding: '9px 14px',
            borderRadius: 10,
            background: '#fffbeb',
            border: '1px solid #fde68a',
            color: '#92400e',
            fontSize: 13,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <span>আপনার কিছু পরিবর্তন এখনো সেভ করা হয়নি। লাইভ সাইটে দেখাতে "পরিবর্তন সেভ করুন" বাটনে ক্লিক করুন।</span>
          <button
            type="button"
            onClick={() => handleSaveCms()}
            disabled={savingCms}
            style={{
              padding: '5px 12px',
              borderRadius: 8,
              border: 'none',
              background: '#d97706',
              color: '#ffffff',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            এখনই সেভ করুন
          </button>
        </div>
      )}

      {/* 5 Clean CMS Sub-Tabs */}
      <div
        style={{
          display: 'flex',
          gap: 7,
          flexWrap: 'wrap',
          paddingBottom: 14,
          marginBottom: 16,
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        {[
          { id: 'requests', icon: PhoneCall, label: `বুকিং রিকোয়েস্ট (${bookings.length})` },
          { id: 'tests', icon: ClipboardList, label: `সকল টেস্ট (${cms.tests.length})` },
          { id: 'services', icon: Layers, label: `বিভাগসমূহ (${cms.services.length})` },
          { id: 'packages', icon: Gift, label: `হেলথ প্যাকেজ (${cms.packages.length})` },
          { id: 'content', icon: FileText, label: 'কন্টেন্ট ও FAQ' },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 10,
                border: active ? '1.5px solid #1c5fa8' : '1px solid #cbd5e1',
                background: active ? '#1c5fa8' : '#f8fafc',
                color: active ? '#ffffff' : '#334155',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <Icon size={14} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* ==================================================
          TAB 1: BOOKING REQUESTS
          ================================================== */}
      {subTab === 'requests' && (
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
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '6px 12px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <RefreshCw size={13} /> রিফ্রেশ
            </button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 30, color: '#64748b' }}>লোড হচ্ছে...</div>
          ) : filteredBookings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 36, background: '#f8fafc', borderRadius: 10, border: '1px dashed #cbd5e1', color: '#64748b' }}>
              এই ক্যাটাগরিতে কোনো ডায়াগনস্টিক রিকোয়েস্ট নেই।
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredBookings.map((b) => {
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
                        onClick={() => handleDeleteBooking(b.id)}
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
      )}

      {/* ==================================================
          TAB 2: ALL TESTS (CATEGORY-WISE VIEW, ADD, EDIT, DELETE)
          ================================================== */}
      {subTab === 'tests' && (
        <div>
          {/* Top Controls: Search + Add New Test */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
              <Search size={15} color="#64748b" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="টেস্টের নাম, বাংলা নাম বা কোড দিয়ে খুঁজুন..."
                value={testSearch}
                onChange={(e) => setTestSearch(e.target.value)}
                style={{ ...FIELD_STYLE, paddingLeft: 34 }}
              />
            </div>

            <button
              type="button"
              onClick={startAddTest}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 15px',
                borderRadius: 9,
                border: 'none',
                background: '#0d9488',
                color: '#ffffff',
                fontSize: 13.5,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <Plus size={15} /> নতুন টেস্ট যোগ করুন
            </button>
          </div>

          {/* Category Filter Pills */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
            <button
              type="button"
              onClick={() => setTestCatFilter('all')}
              style={{
                padding: '5px 11px',
                borderRadius: 999,
                border: '1px solid #cbd5e1',
                background: testCatFilter === 'all' ? '#0f172a' : '#f8fafc',
                color: testCatFilter === 'all' ? '#ffffff' : '#334155',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              সব বিভাগ ({cms.tests.length})
            </button>
            {cms.services.map((svc) => {
              const cnt = cms.tests.filter((t) => t.serviceSlug === svc.slug).length;
              return (
                <button
                  key={svc.slug}
                  type="button"
                  onClick={() => setTestCatFilter(svc.slug)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 999,
                    border: '1px solid #cbd5e1',
                    background: testCatFilter === svc.slug ? '#1c5fa8' : '#ffffff',
                    color: testCatFilter === svc.slug ? '#ffffff' : '#334155',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {svc.nameEn} ({cnt})
                </button>
              );
            })}
          </div>

          {/* Add / Edit Test Form Box */}
          {testDraft && (
            <form
              onSubmit={commitTestDraft}
              style={{
                marginBottom: 18,
                padding: 16,
                borderRadius: 14,
                background: '#eef5fc',
                border: '1.5px solid #93c5fd',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <strong style={{ fontSize: 15, color: '#0f172a' }}>
                  {addingTest ? '➕ নতুন টেস্ট যোগ করুন' : `✏️ টেস্ট এডিট: ${testDraft.name}`}
                </strong>
                <button
                  type="button"
                  onClick={() => {
                    setAddingTest(false);
                    setEditingTestIdx(null);
                    setTestDraft(null);
                  }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569' }}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
                <div>
                  <label style={LABEL_STYLE}>ইংরেজি নাম *</label>
                  <input
                    type="text"
                    required
                    value={testDraft.name}
                    onChange={(e) => setTestDraft((d) => ({ ...d, name: e.target.value }))}
                    placeholder="যেমন: CBC with ESR"
                    style={FIELD_STYLE}
                  />
                </div>
                <div>
                  <label style={LABEL_STYLE}>বাংলা নাম</label>
                  <input
                    type="text"
                    value={testDraft.nameBn}
                    onChange={(e) => setTestDraft((d) => ({ ...d, nameBn: e.target.value }))}
                    placeholder="যেমন: রক্তের পূর্ণাঙ্গ পরীক্ষা"
                    style={FIELD_STYLE}
                  />
                </div>
                <div>
                  <label style={LABEL_STYLE}>টেস্ট কোড</label>
                  <input
                    type="text"
                    value={testDraft.code}
                    onChange={(e) => setTestDraft((d) => ({ ...d, code: e.target.value }))}
                    placeholder="যেমন: HEM-001"
                    style={FIELD_STYLE}
                  />
                </div>
                <div>
                  <label style={LABEL_STYLE}>ক্যাটাগরি / বিভাগ</label>
                  <select
                    value={testDraft.serviceSlug}
                    onChange={(e) => setTestDraft((d) => ({ ...d, serviceSlug: e.target.value }))}
                    style={FIELD_STYLE}
                  >
                    {cms.services.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.nameEn} ({s.nameBn})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={LABEL_STYLE}>নমুনা (Sample)</label>
                  <input
                    type="text"
                    value={testDraft.sample}
                    onChange={(e) => setTestDraft((d) => ({ ...d, sample: e.target.value }))}
                    placeholder="Blood / Urine / Imaging"
                    style={FIELD_STYLE}
                  />
                </div>
                <div>
                  <label style={LABEL_STYLE}>রিপোর্ট পাওয়ার সময়</label>
                  <input
                    type="text"
                    value={testDraft.reportTime}
                    onChange={(e) => setTestDraft((d) => ({ ...d, reportTime: e.target.value }))}
                    placeholder="একই দিনে রাত ৮টায়"
                    style={FIELD_STYLE}
                  />
                </div>
                <div>
                  <label style={LABEL_STYLE}>মূল্য ৳ (ঐচ্ছিক)</label>
                  <input
                    type="text"
                    value={testDraft.price || ''}
                    onChange={(e) => setTestDraft((d) => ({ ...d, price: e.target.value }))}
                    placeholder="খালি রাখলে কল/ডিসকাউন্ট দেখাবে"
                    style={FIELD_STYLE}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', paddingTop: 18 }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 700, cursor: 'pointer', color: '#92400e' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(testDraft.fasting)}
                      onChange={(e) => setTestDraft((d) => ({ ...d, fasting: e.target.checked }))}
                    />
                    খালি পেটে আসতে হবে (Fasting)
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <button
                  type="submit"
                  style={{
                    padding: '8px 16px',
                    borderRadius: 9,
                    border: 'none',
                    background: '#1c5fa8',
                    color: '#ffffff',
                    fontSize: 13.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {addingTest ? 'তালিকায় যোগ করুন' : 'আপডেট করুন'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddingTest(false);
                    setEditingTestIdx(null);
                    setTestDraft(null);
                  }}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 9,
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#475569',
                    fontSize: 13.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  বাতিল
                </button>
              </div>
            </form>
          )}

          {/* Category-Wise Filtered Test Rows */}
          <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden' }}>
            {filteredTestsWithIndex.length === 0 ? (
              <div style={{ padding: 28, textAlign: 'center', color: '#64748b' }}>
                কোনো টেস্ট পাওয়া যায়নি।
              </div>
            ) : (
              filteredTestsWithIndex.map(({ t, idx }) => {
                const svc = serviceMap[t.serviceSlug];
                return (
                  <div
                    key={`${t.code}-${idx}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '12px 14px',
                      borderTop: idx === 0 ? 'none' : '1px solid #f1f5f9',
                      background: editingTestIdx === idx ? '#eef5fc' : '#ffffff',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 14.5, color: '#0f172a' }}>{t.name}</strong>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', background: '#f1f5f9', padding: '1px 6px', borderRadius: 5 }}>
                          {t.code}
                        </span>
                        {svc && (
                          <span style={{ fontSize: 11.5, fontWeight: 700, color: '#1c5fa8', background: '#eef5fc', padding: '2px 8px', borderRadius: 999 }}>
                            {svc.nameEn}
                          </span>
                        )}
                        {t.fasting && (
                          <span style={{ fontSize: 11, fontWeight: 700, color: '#b45309', background: '#fef3c7', padding: '2px 7px', borderRadius: 999 }}>
                            Fasting
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 12.5, color: '#475569', marginTop: 3 }}>
                        {t.nameBn} • নমুনা: <strong>{t.sample}</strong> • রিপোর্ট: <strong style={{ color: '#0f766e' }}>{t.reportTime}</strong>
                        {t.price ? ` • মূল্য: ৳${t.price}` : ''}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => startEditTest(idx)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '6px 10px',
                          borderRadius: 8,
                          border: '1px solid #cbd5e1',
                          background: '#f8fafc',
                          color: '#1c5fa8',
                          fontSize: 12.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        <Edit3 size={13} /> এডিট
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTestAt(idx)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '6px 10px',
                          borderRadius: 8,
                          border: '1px solid #fecaca',
                          background: '#fef2f2',
                          color: '#dc2626',
                          fontSize: 12.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ==================================================
          TAB 3: DIAGNOSTIC SERVICES / DEPARTMENTS EDITOR
          ================================================== */}
      {subTab === 'services' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {cms.services.map((svc) => {
            const isHidden = cms.hiddenSlugs.includes(svc.slug);
            const isEditing = editingServiceSlug === svc.slug;
            const testCount = cms.tests.filter((t) => t.serviceSlug === svc.slug).length;

            return (
              <div
                key={svc.slug}
                style={{
                  border: isEditing ? '1.5px solid #1c5fa8' : '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 14,
                  background: isHidden ? '#f8fafc' : '#ffffff',
                  opacity: isHidden && !isEditing ? 0.72 : 1,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div>
                    <strong style={{ fontSize: 15, color: '#0f172a' }}>{svc.nameEn}</strong>{' '}
                    <span style={{ fontSize: 13.5, color: '#1c5fa8', fontWeight: 600 }}>({svc.nameBn})</span>
                    <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                      {testCount}টি টেস্ট • রিপোর্ট: {svc.reportTime}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => toggleHiddenSlug(svc.slug)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '6px 11px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        background: isHidden ? '#fee2e2' : '#ecfdf8',
                        color: isHidden ? '#b91c1c' : '#0f766e',
                        fontSize: 12.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {isHidden ? <EyeOff size={13} /> : <Eye size={13} />}
                      {isHidden ? 'লুকানো' : 'চালু আছে'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingServiceSlug(isEditing ? null : svc.slug)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '6px 11px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        background: isEditing ? '#1c5fa8' : '#f8fafc',
                        color: isEditing ? '#ffffff' : '#1c5fa8',
                        fontSize: 12.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      <Edit3 size={13} /> {isEditing ? 'বন্ধ করুন' : 'এডিট করুন'}
                    </button>
                  </div>
                </div>

                {isEditing && (
                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #e2e8f0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                    <div>
                      <label style={LABEL_STYLE}>ইংরেজি নাম</label>
                      <input
                        type="text"
                        value={svc.nameEn}
                        onChange={(e) => updateServiceField(svc.slug, 'nameEn', e.target.value)}
                        style={FIELD_STYLE}
                      />
                    </div>
                    <div>
                      <label style={LABEL_STYLE}>বাংলা নাম</label>
                      <input
                        type="text"
                        value={svc.nameBn}
                        onChange={(e) => updateServiceField(svc.slug, 'nameBn', e.target.value)}
                        style={FIELD_STYLE}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={LABEL_STYLE}>সংক্ষিপ্ত বিবরণ (কার্ডে দেখাবে)</label>
                      <input
                        type="text"
                        value={svc.shortDesc}
                        onChange={(e) => updateServiceField(svc.slug, 'shortDesc', e.target.value)}
                        style={FIELD_STYLE}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={LABEL_STYLE}>বিস্তারিত বিবরণ (Overview)</label>
                      <textarea
                        rows={3}
                        value={svc.overview}
                        onChange={(e) => updateServiceField(svc.slug, 'overview', e.target.value)}
                        style={FIELD_STYLE}
                      />
                    </div>
                    <div>
                      <label style={LABEL_STYLE}>পরীক্ষার প্রস্তুতি</label>
                      <textarea
                        rows={2}
                        value={svc.preparation}
                        onChange={(e) => updateServiceField(svc.slug, 'preparation', e.target.value)}
                        style={FIELD_STYLE}
                      />
                    </div>
                    <div>
                      <label style={LABEL_STYLE}>রিপোর্ট পাওয়ার সময়</label>
                      <textarea
                        rows={2}
                        value={svc.reportTime}
                        onChange={(e) => updateServiceField(svc.slug, 'reportTime', e.target.value)}
                        style={FIELD_STYLE}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={LABEL_STYLE}>ব্যবহৃত যন্ত্রপাতি</label>
                      <input
                        type="text"
                        value={svc.equipment}
                        onChange={(e) => updateServiceField(svc.slug, 'equipment', e.target.value)}
                        style={FIELD_STYLE}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ==================================================
          TAB 4: HEALTH PACKAGES EDITOR
          ================================================== */}
      {subTab === 'packages' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
            <button
              type="button"
              onClick={addNewPackage}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 9,
                border: 'none',
                background: '#0d9488',
                color: '#ffffff',
                fontSize: 13.5,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <Plus size={15} /> নতুন প্যাকেজ যোগ করুন
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {cms.packages.map((pkg, idx) => {
              const isEditing = editingPkgIdx === idx;
              return (
                <div
                  key={pkg.id || idx}
                  style={{
                    border: isEditing ? '1.5px solid #1c5fa8' : '1px solid #e2e8f0',
                    borderRadius: 12,
                    padding: 14,
                    background: '#ffffff',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <div>
                      <strong style={{ fontSize: 15, color: '#0f172a' }}>{pkg.titleBn}</strong>{' '}
                      <span style={{ fontSize: 12.5, color: '#64748b' }}>({pkg.titleEn})</span>
                      <div style={{ fontSize: 12.5, color: '#0f766e', marginTop: 2, fontWeight: 600 }}>
                        {pkg.tests?.length || 0}টি পরীক্ষা {pkg.price ? `• ৳${pkg.price}` : '• ডিসকাউন্টেড মূল্য'}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 7 }}>
                      <button
                        type="button"
                        onClick={() => setEditingPkgIdx(isEditing ? null : idx)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          padding: '6px 11px',
                          borderRadius: 8,
                          border: '1px solid #cbd5e1',
                          background: isEditing ? '#1c5fa8' : '#f8fafc',
                          color: isEditing ? '#ffffff' : '#1c5fa8',
                          fontSize: 12.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        <Edit3 size={13} /> {isEditing ? 'বন্ধ' : 'এডিট'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePackageAt(idx)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '6px 10px',
                          borderRadius: 8,
                          border: '1px solid #fecaca',
                          background: '#fef2f2',
                          color: '#dc2626',
                          fontSize: 12.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {isEditing && (
                    <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #e2e8f0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                      <div>
                        <label style={LABEL_STYLE}>প্যাকেজের বাংলা নাম</label>
                        <input
                          type="text"
                          value={pkg.titleBn}
                          onChange={(e) => updatePackageField(idx, 'titleBn', e.target.value)}
                          style={FIELD_STYLE}
                        />
                      </div>
                      <div>
                        <label style={LABEL_STYLE}>ইংরেজি নাম</label>
                        <input
                          type="text"
                          value={pkg.titleEn}
                          onChange={(e) => updatePackageField(idx, 'titleEn', e.target.value)}
                          style={FIELD_STYLE}
                        />
                      </div>
                      <div>
                        <label style={LABEL_STYLE}>ব্যাজ (যেমন: জনপ্রিয়)</label>
                        <input
                          type="text"
                          value={pkg.badge || ''}
                          onChange={(e) => updatePackageField(idx, 'badge', e.target.value)}
                          style={FIELD_STYLE}
                        />
                      </div>
                      <div>
                        <label style={LABEL_STYLE}>মূল্য ৳ (ঐচ্ছিক)</label>
                        <input
                          type="text"
                          placeholder="যেমন: 2,500"
                          value={pkg.price || ''}
                          onChange={(e) => updatePackageField(idx, 'price', e.target.value)}
                          style={FIELD_STYLE}
                        />
                      </div>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <label style={LABEL_STYLE}>সংক্ষিপ্ত বিবরণ</label>
                        <input
                          type="text"
                          value={pkg.subtitle || ''}
                          onChange={(e) => updatePackageField(idx, 'subtitle', e.target.value)}
                          style={FIELD_STYLE}
                        />
                      </div>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <label style={LABEL_STYLE}>প্যাকেজের পরীক্ষাসমূহ (প্রতি লাইনে একটি করে লিখুন)</label>
                        <textarea
                          rows={5}
                          value={(pkg.tests || []).join('\n')}
                          onChange={(e) =>
                            updatePackageField(
                              idx,
                              'tests',
                              e.target.value
                                .split('\n')
                                .map((x) => x.trim())
                                .filter(Boolean)
                            )
                          }
                          style={FIELD_STYLE}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 700, cursor: 'pointer', color: '#92400e' }}>
                          <input
                            type="checkbox"
                            checked={Boolean(pkg.fasting)}
                            onChange={(e) => updatePackageField(idx, 'fasting', e.target.checked)}
                          />
                          খালি পেটে আসতে হবে (Fasting)
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================================================
          TAB 5: GENERAL CONTENT & FAQ EDITOR
          ================================================== */}
      {subTab === 'content' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={LABEL_STYLE}>ডিসকাউন্ট ব্যানার টেক্সট</label>
              <input
                type="text"
                value={cms.discountBannerText}
                onChange={(e) => markDirty((p) => ({ ...p, discountBannerText: e.target.value }))}
                style={FIELD_STYLE}
              />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={LABEL_STYLE}>ডায়াগনস্টিক পেজের মূল শিরোনাম (Hero Title)</label>
              <input
                type="text"
                value={cms.heroTitle}
                onChange={(e) => markDirty((p) => ({ ...p, heroTitle: e.target.value }))}
                style={FIELD_STYLE}
              />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={LABEL_STYLE}>সাবটাইটেল (Hero Subtitle)</label>
              <textarea
                rows={2}
                value={cms.heroSubtitle}
                onChange={(e) => markDirty((p) => ({ ...p, heroSubtitle: e.target.value }))}
                style={FIELD_STYLE}
              />
            </div>

            <div>
              <label style={LABEL_STYLE}>রিপোর্ট ডেলিভারি কার্ড শিরোনাম</label>
              <input
                type="text"
                value={cms.reportBannerTitle}
                onChange={(e) => markDirty((p) => ({ ...p, reportBannerTitle: e.target.value }))}
                style={FIELD_STYLE}
              />
            </div>

            <div>
              <label style={LABEL_STYLE}>রিপোর্ট ডেলিভারি বিবরণ</label>
              <input
                type="text"
                value={cms.reportBannerText}
                onChange={(e) => markDirty((p) => ({ ...p, reportBannerText: e.target.value }))}
                style={FIELD_STYLE}
              />
            </div>

            <div style={{ gridColumn: '1 / -1', padding: 14, borderRadius: 12, background: '#eef5fc', border: '1px solid #c8def5' }}>
              <label style={LABEL_STYLE}>অনলাইন রিপোর্ট পোর্টাল লিংক (/reports পেজের জন্য)</label>
              <input
                type="url"
                placeholder="https://report.alafiyahhospital.com অথবা http://103.121.38.138:8080/ords/f?p=ONL:ONLINE"
                value={cms.reportPortalUrl || ''}
                onChange={(e) => markDirty((p) => ({ ...p, reportPortalUrl: e.target.value }))}
                style={FIELD_STYLE}
              />
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginTop: 10, fontSize: 13, fontWeight: 700, color: '#0f172a', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={Boolean(cms.embedReportPortal)}
                  onChange={(e) => markDirty((p) => ({ ...p, embedReportPortal: e.target.checked }))}
                />
                লিংকটি HTTPS (https://) হলে সরাসরি /reports পেজের ভেতরে এমবেড করে দেখাও
              </label>
              <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                নোট: বর্তমানে HTTP লিংক নিরাপদভাবে নতুন ট্যাবে ওপেন হবে। ভবিষ্যতে HTTPS সাবডোমেইন (যেমন https://report.alafiyahhospital.com) চালু হলে এখানে বসিয়ে উপরের টিক দিলেই ওয়েবসাইটের ভেতরে এমবেড হবে।
              </div>
            </div>
          </div>

          {/* FAQ Editor */}
          <div style={{ paddingTop: 14, borderTop: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong style={{ fontSize: 15.5, color: '#0f172a' }}>সাধারণ প্রশ্নোত্তর (FAQ) ({cms.faqs.length})</strong>
              <button
                type="button"
                onClick={addFaq}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '6px 12px',
                  borderRadius: 8,
                  border: 'none',
                  background: '#0d9488',
                  color: '#ffffff',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <Plus size={14} /> নতুন প্রশ্ন যোগ করুন
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {cms.faqs.map((item, idx) => (
                <div key={idx} style={{ padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: '#1c5fa8' }}>প্রশ্ন #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => deleteFaq(idx)}
                      style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: 12.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    >
                      <Trash2 size={13} /> মুছুন
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="প্রশ্ন লিখুন..."
                    value={item.q}
                    onChange={(e) => updateFaqField(idx, 'q', e.target.value)}
                    style={{ ...FIELD_STYLE, marginBottom: 8, fontWeight: 700 }}
                  />
                  <textarea
                    rows={2}
                    placeholder="উত্তর লিখুন..."
                    value={item.a}
                    onChange={(e) => updateFaqField(idx, 'a', e.target.value)}
                    style={FIELD_STYLE}
                  />
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 12, borderTop: '1px solid #e2e8f0' }}>
            <button
              type="button"
              onClick={resetDefaults}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 9,
                border: '1px solid #fecaca',
                background: '#fef2f2',
                color: '#b91c1c',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <RotateCcw size={14} /> ডিফল্ট কন্টেন্ট রিস্টোর করুন
            </button>

            <button
              type="button"
              disabled={savingCms}
              onClick={() => handleSaveCms()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '10px 20px',
                borderRadius: 10,
                border: 'none',
                background: '#1c5fa8',
                color: '#ffffff',
                fontSize: 14,
                fontWeight: 700,
                cursor: savingCms ? 'wait' : 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <Save size={15} /> {savingCms ? 'সংরক্ষণ হচ্ছে...' : 'সব পরিবর্তন সংরক্ষণ করুন'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

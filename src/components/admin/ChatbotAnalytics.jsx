// src/components/admin/ChatbotAnalytics.jsx
// ==================================================
// 📊 Admin Chatbot Search Analytics & WhatsApp Handoff Insights
// ==================================================
// ✅ Shows top searched departments, symptoms/topics/tests, intents & daily trend
// ✅ Helps hospital management decide which doctors to recruit & what ads to run
// ✅ Powered by staff-authenticated GET /api/chatbot (Firebase Admin SDK)
// ==================================================
import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Bot,
  RefreshCw,
  Download,
  Search,
  Stethoscope,
  FlaskConical,
  CalendarCheck,
  MessageCircle,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { getAuthHeaders } from '../../utils/authHeader';
import { db, auth, collection, getDocs, query, orderBy, limit } from '../../firebase';
import { getBDOffsetDateString } from '../../utils/bdDate';

const DATE_RANGES = [
  { label: 'আজ', days: 1 },
  { label: '৭ দিন', days: 7 },
  { label: '৩০ দিন', days: 30 },
  { label: 'সব', days: 0 },
];

const INTENT_COLORS = {
  doctor_search: { bg: '#eff6ff', text: '#1d4ed8', label: 'ডাক্তার খোঁজা' },
  symptom_advice: { bg: '#fef2f2', text: '#b91c1c', label: 'রোগ / লক্ষণ' },
  test_price: { bg: '#fefce8', text: '#a16207', label: 'টেস্ট ও ডিসকাউন্ট' },
  booking: { bg: '#f0fdf4', text: '#15803d', label: 'সিরিয়াল বুকিং' },
  schedule: { bg: '#f5f3ff', text: '#6d28d9', label: 'সময়সূচি' },
  location_contact: { bg: '#ecfeff', text: '#0e7490', label: 'ঠিকানা ও ফোন' },
  whatsapp_handoff: { bg: '#dcfce7', text: '#166534', label: 'WhatsApp হ্যান্ডঅফ' },
  general: { bg: '#f1f5f9', text: '#475569', label: 'সাধারণ প্রশ্ন' },
};

function formatTimeBn(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('bn-BD', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso.slice(0, 16).replace('T', ' ');
  }
}

function aggregateClientLogs(rawLogs, days) {
  const cutoffDate = days > 0 ? getBDOffsetDateString(-(days - 1)) : '';
  const logs = rawLogs.filter((item) => !cutoffDate || (item.date && item.date >= cutoffDate));

  const deptCounts = new Map();
  const topicCounts = new Map();
  const intentCounts = new Map();
  const dailyCounts = new Map();

  let totalQueries = 0;
  let symptomAndDoctorQueries = 0;
  let testQueries = 0;
  let bookingIntents = 0;
  let whatsappHandoffs = 0;

  logs.forEach((item) => {
    const intent = INTENT_COLORS[item.intent] ? item.intent : 'general';
    intentCounts.set(intent, (intentCounts.get(intent) || 0) + 1);

    if (item.type === 'whatsapp_handoff' || intent === 'whatsapp_handoff') {
      whatsappHandoffs += 1;
    } else {
      totalQueries += 1;
      if (intent === 'doctor_search' || intent === 'symptom_advice') symptomAndDoctorQueries += 1;
      if (intent === 'test_price') testQueries += 1;
      if (intent === 'booking' || item.hasBookingDraft) bookingIntents += 1;
    }

    if (item.date) dailyCounts.set(item.date, (dailyCounts.get(item.date) || 0) + 1);

    if (Array.isArray(item.departments)) {
      item.departments.forEach((dept) => {
        const clean = String(dept || '').trim();
        if (clean) deptCounts.set(clean, (deptCounts.get(clean) || 0) + 1);
      });
    }

    const topic = String(item.topic || '').trim();
    if (topic && item.type !== 'whatsapp_handoff') {
      const key = topic.toLowerCase();
      const prev = topicCounts.get(key) || { name: topic, count: 0, intent };
      prev.count += 1;
      topicCounts.set(key, prev);
    }
  });

  return {
    success: true,
    summary: {
      totalQueries,
      symptomAndDoctorQueries,
      testQueries,
      bookingIntents,
      whatsappHandoffs,
      uniqueTopics: topicCounts.size,
    },
    topDepartments: Array.from(deptCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12),
    topTopics: Array.from(topicCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 15),
    intentBreakdown: Array.from(intentCounts.entries())
      .map(([intent, count]) => ({
        intent,
        label: INTENT_COLORS[intent]?.label || intent,
        count,
      }))
      .sort((a, b) => b.count - a.count),
    dailyTrend: Array.from(dailyCounts.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    recentLogs: logs.slice(0, 80),
  };
}

export default function ChatbotAnalytics({ hospitalId = 'alafiyah_main' }) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [needsSetup, setNeedsSetup] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [intentFilter, setIntentFilter] = useState('all');

  const loadAnalyticsData = useCallback(async () => {
    const url = `/api/chatbot?hospitalId=${encodeURIComponent(hospitalId)}&days=${days}`;
    let headers = await getAuthHeaders();
    let res = await fetch(url, { headers });

    // If token was stale, force-refresh once and retry
    if (res.status === 401 && auth.currentUser) {
      const freshToken = await auth.currentUser.getIdToken(true).catch(() => null);
      if (freshToken) {
        headers = { Authorization: `Bearer ${freshToken}` };
        res = await fetch(url, { headers });
      }
    }

    const json = await res.json().catch(() => ({}));
    if (res.ok && json.success) {
      return { data: json, needsSetup: false };
    }

    // Fallback: if FIREBASE_SERVICE_ACCOUNT is not set on Vercel (503), read Firestore directly via client SDK
    if (res.status === 503 || json.code === 'MISSING_SERVICE_ACCOUNT') {
      try {
        const q = query(
          collection(db, 'hospitals', hospitalId, 'chatbotLogs'),
          orderBy('createdAt', 'desc'),
          limit(500)
        );
        const snap = await getDocs(q);
        const rawLogs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        return { data: aggregateClientLogs(rawLogs, days), needsSetup: false };
      } catch {
        return { data: null, needsSetup: true };
      }
    }

    throw new Error(json.error || `HTTP ${res.status}`);
  }, [hospitalId, days]);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    setNeedsSetup(false);
    try {
      const result = await loadAnalyticsData();
      setNeedsSetup(result.needsSetup);
      if (result.data) setData(result.data);
    } catch (err) {
      setError(err?.message || 'চ্যাটবট অ্যানালিটিক্স লোড করা যায়নি।');
    } finally {
      setLoading(false);
    }
  }, [loadAnalyticsData]);

  useEffect(() => {
    let active = true;
    loadAnalyticsData()
      .then((result) => {
        if (active) {
          setNeedsSetup(result.needsSetup);
          if (result.data) setData(result.data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err?.message || 'চ্যাটবট অ্যানালিটিক্স লোড করা যায়নি।');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadAnalyticsData]);

  const filteredLogs = useMemo(() => {
    const logs = data?.recentLogs || [];
    const term = searchTerm.trim().toLowerCase();
    return logs.filter((item) => {
      if (intentFilter !== 'all' && item.intent !== intentFilter) return false;
      if (!term) return true;
      return (
        String(item.query || '').toLowerCase().includes(term) ||
        String(item.topic || '').toLowerCase().includes(term) ||
        (Array.isArray(item.departments) &&
          item.departments.some((d) => String(d).toLowerCase().includes(term)))
      );
    });
  }, [data, searchTerm, intentFilter]);

  const handleExportCsv = () => {
    if (!filteredLogs.length) return;
    const rows = [
      ['Date', 'Time', 'Intent', 'Topic', 'Departments', 'Query'],
      ...filteredLogs.map((l) => [
        l.date || '',
        l.createdAt || '',
        INTENT_COLORS[l.intent]?.label || l.intent || '',
        l.topic || '',
        Array.isArray(l.departments) ? l.departments.join('; ') : '',
        String(l.query || '').replace(/"/g, '""'),
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alafiyah-chatbot-analytics-${days || 'all'}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = data?.summary || {
    totalQueries: 0,
    symptomAndDoctorQueries: 0,
    testQueries: 0,
    bookingIntents: 0,
    whatsappHandoffs: 0,
    uniqueTopics: 0,
  };

  const maxDeptCount = Math.max(1, ...(data?.topDepartments || []).map((d) => d.count));
  const maxTopicCount = Math.max(1, ...(data?.topTopics || []).map((t) => t.count));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Header & Controls */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '16px 18px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: '18px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bot size={20} color="#0d9488" /> চ্যাটবট সার্চ অ্যানালিটিক্স ও WhatsApp হ্যান্ডঅফ
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
            রোগীরা কোন রোগ, বিভাগ বা টেস্ট বেশি খুঁজছে তা দেখে নতুন ডাক্তার ও Facebook অ্যাড পরিকল্পনা করুন
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'inline-flex', background: '#f1f5f9', padding: '3px', borderRadius: '8px', gap: '3px' }}>
            {DATE_RANGES.map((r) => (
              <button
                key={r.days}
                type="button"
                onClick={() => setDays(r.days)}
                style={{
                  padding: '6px 11px',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  background: days === r.days ? '#1c5fa8' : 'transparent',
                  color: days === r.days ? '#ffffff' : '#475569',
                }}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={loading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '7px 12px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#334155',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <RefreshCw size={14} /> রিফ্রেশ
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!filteredLogs.length}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '7px 12px',
              borderRadius: '8px',
              border: 'none',
              background: '#0d9488',
              color: '#ffffff',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: filteredLogs.length ? 'pointer' : 'not-allowed',
              opacity: filteredLogs.length ? 1 : 0.5,
              fontFamily: 'inherit',
            }}
          >
            <Download size={14} /> CSV
          </button>
        </div>
      </div>

      {needsSetup && (
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', padding: '16px 18px', borderRadius: '12px', fontSize: '13.5px', lineHeight: 1.65 }}>
          <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '6px' }}>
            ⚙️ এককালীন সেটআপ প্রয়োজন (১ মিনিট)
          </div>
          Vercel-এ এখনো <code>FIREBASE_SERVICE_ACCOUNT</code> Environment Variable সেট করা হয়নি।
          <br />
          <strong>সমাধান:</strong> Vercel Dashboard → Project → <strong>Settings → Environment Variables</strong>-এ <code>FIREBASE_SERVICE_ACCOUNT</code> (আপনার <code>server/serviceAccountKey.base64</code>-এর মান) যোগ করে <strong>Redeploy</strong> করুন। এতে চ্যাটবট অ্যানালিটিক্স, অ্যাডমিন মোবাইল পুশ নোটিফিকেশন এবং কনফার্মেশন SMS — সব একসাথে চালু হয়ে যাবে।
        </div>
      )}

      {error && !needsSetup && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '12px 16px', borderRadius: '10px', fontSize: '13.5px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '12px' }}>
        {[
          { label: 'মোট রোগীর প্রশ্ন', value: summary.totalQueries, icon: Bot, color: '#1c5fa8', bg: '#eff6ff' },
          { label: 'ডাক্তার ও লক্ষণ সার্চ', value: summary.symptomAndDoctorQueries, icon: Stethoscope, color: '#0d9488', bg: '#f0fdfa' },
          { label: 'টেস্ট ও ডিসকাউন্ট প্রশ্ন', value: summary.testQueries, icon: FlaskConical, color: '#b45309', bg: '#fffbeb' },
          { label: 'সিরিয়াল বুকিং আগ্রহ', value: summary.bookingIntents, icon: CalendarCheck, color: '#7c3aed', bg: '#f5f3ff' },
          { label: 'WhatsApp হ্যান্ডঅফ', value: summary.whatsappHandoffs, icon: MessageCircle, color: '#15803d', bg: '#f0fdf4' },
        ].map((kpi) => {
          const IconComp = kpi.icon;
          return (
            <div
              key={kpi.label}
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <div style={{ width: 42, height: 42, borderRadius: '10px', background: kpi.bg, color: kpi.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <IconComp size={20} />
              </div>
              <div>
                <div style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', lineHeight: 1.15 }}>
                  {loading ? '—' : kpi.value}
                </div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px', fontWeight: 600 }}>
                  {kpi.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Top Departments + Top Topics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '20px', alignItems: 'stretch' }}>
        {/* Top Searched Departments */}
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px 18px' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: '15.5px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Stethoscope size={17} color="#1c5fa8" /> সবচেয়ে বেশি খোঁজা বিভাগ
          </h4>
          {!data?.topDepartments?.length ? (
            <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>
              এখনো কোনো বিভাগ সার্চের ডেটা জমা হয়নি। রোগীরা চ্যাটবটে প্রশ্ন করলেই এখানে দেখাবে।
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data.topDepartments.map((d) => (
                <div key={d.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                    <span style={{ color: '#1e293b' }}>{d.name}</span>
                    <span style={{ color: '#1c5fa8', fontWeight: 800 }}>{d.count} বার</span>
                  </div>
                  <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${Math.max(8, Math.round((d.count / maxDeptCount) * 100))}%`,
                        background: 'linear-gradient(90deg, #1c5fa8, #0d9488)',
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Searched Topics / Symptoms / Tests */}
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px 18px' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: '15.5px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Sparkles size={17} color="#0d9488" /> সবচেয়ে বেশি খোঁজা রোগ, লক্ষণ ও টেস্ট
          </h4>
          {!data?.topTopics?.length ? (
            <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>
              রোগীদের প্রশ্ন জমা হলে এখানে জনপ্রিয় টপিক ও টেস্টের তালিকা দেখাবে।
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {data.topTopics.slice(0, 10).map((t) => {
                const badge = INTENT_COLORS[t.intent] || INTENT_COLORS.general;
                return (
                  <div key={t.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', marginBottom: '3px', gap: '8px' }}>
                      <span style={{ fontWeight: 600, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {t.name}
                        <span style={{ fontSize: '10.5px', padding: '1px 7px', borderRadius: '999px', background: badge.bg, color: badge.text, fontWeight: 700 }}>
                          {badge.label}
                        </span>
                      </span>
                      <span style={{ color: '#0f766e', fontWeight: 800 }}>{t.count}</span>
                    </div>
                    <div style={{ height: '7px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.max(8, Math.round((t.count / maxTopicCount) * 100))}%`,
                          background: '#0d9488',
                          borderRadius: '999px',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Daily Trend Chart */}
      {data?.dailyTrend && data.dailyTrend.length > 0 && (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px 18px' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: '15.5px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '7px' }}>
            <TrendingUp size={17} color="#1c5fa8" /> দৈনিক চ্যাটবট ব্যবহারের প্রবণতা
          </h4>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <AreaChart data={data.dailyTrend}>
                <defs>
                  <linearGradient id="chatbotAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Area type="monotone" dataKey="count" name="প্রশ্ন/ইভেন্ট" stroke="#0d9488" strokeWidth={2.5} fill="url(#chatbotAreaGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent Queries Feed */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px 18px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <h4 style={{ margin: 0, fontSize: '15.5px', color: '#0f172a' }}>
            সাম্প্রতিক রোগীর প্রশ্ন ({filteredLogs.length})
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', borderRadius: '8px', padding: '4px 10px' }}>
              <Search size={14} color="#64748b" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="প্রশ্ন, রোগ বা বিভাগ খুঁজুন..."
                style={{ border: 'none', background: 'transparent', outline: 'none', padding: '5px 8px', fontSize: '13px', fontFamily: 'inherit', width: '190px' }}
              />
            </div>
            <select
              value={intentFilter}
              onChange={(e) => setIntentFilter(e.target.value)}
              style={{ padding: '7px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontFamily: 'inherit', background: '#fff' }}
            >
              <option value="all">সব ধরন</option>
              {Object.entries(INTENT_COLORS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '28px', color: '#94a3b8', fontSize: '13.5px' }}>
            {loading ? 'লোড হচ্ছে...' : 'কোনো চ্যাটবট লগ পাওয়া যায়নি।'}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                  <th style={{ padding: '9px 10px', color: '#475569' }}>সময়</th>
                  <th style={{ padding: '9px 10px', color: '#475569' }}>রোগীর প্রশ্ন</th>
                  <th style={{ padding: '9px 10px', color: '#475569' }}>টপিক</th>
                  <th style={{ padding: '9px 10px', color: '#475569' }}>বিভাগ</th>
                  <th style={{ padding: '9px 10px', color: '#475569' }}>ধরন</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((item) => {
                  const badge = INTENT_COLORS[item.intent] || INTENT_COLORS.general;
                  return (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '9px 10px', color: '#64748b', whiteSpace: 'nowrap', fontSize: '12px' }}>
                        {formatTimeBn(item.createdAt)}
                      </td>
                      <td style={{ padding: '9px 10px', color: '#0f172a', fontWeight: 500, maxWidth: '340px' }}>
                        {item.query}
                      </td>
                      <td style={{ padding: '9px 10px', color: '#0f766e', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {item.topic || '—'}
                      </td>
                      <td style={{ padding: '9px 10px', color: '#334155', fontSize: '12.5px' }}>
                        {Array.isArray(item.departments) && item.departments.length > 0
                          ? item.departments.join(', ')
                          : '—'}
                      </td>
                      <td style={{ padding: '9px 10px', whiteSpace: 'nowrap' }}>
                        <span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '11.5px', fontWeight: 700, background: badge.bg, color: badge.text }}>
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

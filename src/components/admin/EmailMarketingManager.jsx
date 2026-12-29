// src/components/admin/EmailMarketingManager.jsx
// ==================================================
// ✉️ Al-Afiyah Email Marketing & Subscriber CRM
// ==================================================
// ✅ Auto-collects all Email/Gmail logged-in users from Firestore
// ✅ Branded Bengali HTML email templates + live preview
// ✅ Supports Brevo (300 free/day) & Resend (100 free/day)
// ✅ 1-click CSV export + Test Email + Unsubscribe protection
// ==================================================
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Mail,
  Send,
  Users,
  Settings,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Search,
  Sparkles,
  History,
  Save,
  ExternalLink,
} from 'lucide-react';
import { getAuthHeaders } from '../../utils/authHeader';

const EMAIL_TEMPLATES = [
  {
    id: 'health_package',
    label: '🎁 হেলথ চেকআপ ডিসকাউন্ট',
    subject: 'বিশেষ হেলথ চেকআপ প্যাকেজে আকর্ষণীয় ছাড় — আল-আফিয়াহ হসপিটাল',
    body: `আপনার ও আপনার পরিবারের সুস্বাস্থ্যের জন্য আল-আফিয়াহ হসপিটাল এন্ড ডায়াগনস্টিক সেন্টারে চলছে বিশেষ হেলথ চেকআপ ও প্যাথলজি টেস্টে আকর্ষণীয় ডিসকাউন্ট!\n\nআমাদের আধুনিক অটো-অ্যানালাইজার ল্যাবে নির্ভুল রক্ত পরীক্ষা, ৪ডি আল্ট্রাসনোগ্রাফি, ডিজিটাল এক্স-রে ও ইসিজি (ECG) সেবা এখন হাতের নাগালেই — সাথে থাকছে হোম স্যাম্পল কালেকশন সুবিধা।`,
    ctaText: 'হেলথ প্যাকেজ দেখুন',
    ctaUrl: 'https://doctors.alafiyahhospital.com/packages',
  },
  {
    id: 'online_serial',
    label: '🩺 ফ্রি অনলাইন সিরিয়াল',
    subject: 'লাইন ছাড়াই ৩০ সেকেন্ডে বিশেষজ্ঞ ডাক্তারের সিরিয়াল নিন — আল-আফিয়াহ',
    body: `ডাক্তার দেখানোর জন্য আর লাইনে দাঁড়িয়ে অপেক্ষা করতে হবে না!\n\nএখন ঘরে বসেই আমাদের ওয়েবসাইট থেকে গাইনী, মেডিসিন, শিশু, হৃদরোগ, সার্জারী ও অর্থোপেডিক্সসহ সকল বিশেষজ্ঞ ডাক্তারের ফ্রি অনলাইন সিরিয়াল নিতে পারবেন। কোনো অগ্রিম টাকা লাগবে না — বুকিং কনফার্ম হলেই কল ও SMS পাবেন।`,
    ctaText: 'এখনই সিরিয়াল নিন',
    ctaUrl: 'https://doctors.alafiyahhospital.com/booking',
  },
  {
    id: 'pregnancy_app',
    label: '🤰 প্রেগন্যান্সি কেয়ার অ্যাপ',
    subject: 'মা ও শিশুর নিরাপদ যত্নে আমাদের ১০০% ফ্রি বাংলা প্রেগন্যান্সি কেয়ার অ্যাপ',
    body: `গর্ভধারণের ১ম থেকে ৪০তম সপ্তাহ পর্যন্ত প্রতিটি ধাপের নির্ভুল বাংলা গাইড, সময়মতো ওষুধের রিমাইন্ডার, কী খাবেন / কী খাবেন না তালিকা এবং বাংলাদেশ EPI নবজাতকের টিকা ক্যালেন্ডার এখন সম্পূর্ণ ফ্রিতে!\n\nআপনার পরিবারে বা পরিচিত কোনো হবু মা থাকলে আমাদের এই ফ্রি অ্যাপটি শেয়ার করুন।`,
    ctaText: 'ফ্রি অ্যাপ ব্যবহার করুন',
    ctaUrl: 'https://doctors.alafiyahhospital.com/pregnancy-care',
  },
  {
    id: 'diagnostic_home',
    label: '🧪 হোম স্যাম্পল কালেকশন',
    subject: 'ঘরে বসেই রক্ত ও প্যাথলজি টেস্ট করান — হোম স্যাম্পল কালেকশন সেবা',
    body: `বয়স্ক বাবা-মা, গর্ভবতী মা বা ব্যস্ত কর্মজীবীদের জন্য আল-আফিয়াহ হসপিটাল দিচ্ছে নির্ভরযোগ্য হোম স্যাম্পল কালেকশন সেবা।\n\nআমাদের দক্ষ টেকনোলজিস্ট আপনার বাসায় গিয়ে স্যাম্পল সংগ্রহ করবেন এবং নির্ভুল রিপোর্ট অনলাইনেই পেয়ে যাবেন।`,
    ctaText: 'হোম স্যাম্পল বুক করুন',
    ctaUrl: 'https://doctors.alafiyahhospital.com/home-sample-collection',
  },
];

export default function EmailMarketingManager({ hospitalId = 'alafiyah_main', user }) {
  const [subTab, setSubTab] = useState('compose'); // 'compose' | 'audience' | 'setup'
  const [loading, setLoading] = useState(true);
  const [subscribers, setSubscribers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [config, setConfig] = useState({
    configured: false,
    provider: 'gmail',
    fromName: 'আল-আফিয়াহ হসপিটাল',
    fromEmail: '',
    smtpHost: '',
    smtpPort: 465,
    smtpUser: '',
    hasApiKey: false,
  });

  // Compose state
  const [audienceFilter, setAudienceFilter] = useState('patients'); // 'patients' | 'all'
  const [subject, setSubject] = useState(EMAIL_TEMPLATES[0].subject);
  const [body, setBody] = useState(EMAIL_TEMPLATES[0].body);
  const [ctaText, setCtaText] = useState(EMAIL_TEMPLATES[0].ctaText);
  const [ctaUrl, setCtaUrl] = useState(EMAIL_TEMPLATES[0].ctaUrl);
  const [testEmail, setTestEmail] = useState(user?.email || '');
  const [sending, setSending] = useState(false);
  const [testing, setTesting] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);

  // Audience search
  const [searchQ, setSearchQ] = useState('');

  // Setup form state
  const [cfgProvider, setCfgProvider] = useState('gmail');
  const [cfgApiKey, setCfgApiKey] = useState('');
  const [cfgFromName, setCfgFromName] = useState('আল-আফিয়াহ হসপিটাল');
  const [cfgFromEmail, setCfgFromEmail] = useState('');
  const [cfgSmtpHost, setCfgSmtpHost] = useState('');
  const [cfgSmtpPort, setCfgSmtpPort] = useState('465');
  const [cfgSmtpUser, setCfgSmtpUser] = useState('');
  const [savingCfg, setSavingCfg] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const resp = await fetch(
        `/api/send-promo?action=email_audience&hospitalId=${encodeURIComponent(hospitalId)}`,
        { headers }
      );
      const json = await resp.json().catch(() => ({}));
      if (resp.ok && json?.success) {
        setSubscribers(json.subscribers || []);
        setLogs(json.logs || []);
        if (json.config) {
          setConfig(json.config);
          setCfgProvider(json.config.provider || 'gmail');
          setCfgFromName(json.config.fromName || 'আল-আফিয়াহ হসপিটাল');
          setCfgFromEmail(json.config.fromEmail || '');
          setCfgSmtpHost(json.config.smtpHost || '');
          setCfgSmtpPort(String(json.config.smtpPort || 465));
          setCfgSmtpUser(json.config.smtpUser || '');
        }
      }
    } catch (err) {
      console.warn('Email marketing load failed:', err);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeSubscribers = useMemo(
    () => subscribers.filter((s) => !s.optedOut),
    [subscribers]
  );

  const targetRecipients = useMemo(() => {
    if (audienceFilter === 'patients') {
      return activeSubscribers.filter((s) => !['admin', 'sub-admin', 'editor', 'staff'].includes(s.role));
    }
    return activeSubscribers;
  }, [activeSubscribers, audienceFilter]);

  const filteredAudienceTable = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.phone || '').includes(q)
    );
  }, [subscribers, searchQ]);

  const handleApplyTemplate = (tpl) => {
    setSubject(tpl.subject);
    setBody(tpl.body);
    setCtaText(tpl.ctaText);
    setCtaUrl(tpl.ctaUrl);
    setStatusBanner(null);
  };

  const handleSendTest = async () => {
    if (!testEmail.trim()) {
      setStatusBanner({ type: 'error', text: 'টেস্ট ইমেইল ঠিকানা লিখুন।' });
      return;
    }
    setTesting(true);
    setStatusBanner(null);
    try {
      const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
      const resp = await fetch('/api/send-promo', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'email_send_campaign',
          hospitalId,
          subject,
          body,
          ctaText,
          ctaUrl,
          testEmail: testEmail.trim(),
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        setStatusBanner({ type: 'error', text: json?.error || 'টেস্ট ইমেইল পাঠানো যায়নি।' });
      } else {
        setStatusBanner({ type: 'success', text: json.message || 'টেস্ট ইমেইল পাঠানো হয়েছে!' });
      }
    } catch {
      setStatusBanner({ type: 'error', text: 'নেটওয়ার্ক সমস্যা হয়েছে।' });
    } finally {
      setTesting(false);
    }
  };

  const handleSendCampaign = async () => {
    if (targetRecipients.length === 0) {
      setStatusBanner({ type: 'error', text: 'পাঠানোর মতো কোনো ইমেইল সাবস্ক্রাইবার নেই।' });
      return;
    }
    const ok = window.confirm(
      `আপনি কি নিশ্চিতভাবে ${targetRecipients.length} জন ইমেইল সাবস্ক্রাইবারের কাছে এই ক্যাম্পেইনটি পাঠাতে চান?`
    );
    if (!ok) return;

    setSending(true);
    setStatusBanner(null);
    try {
      const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
      const resp = await fetch('/api/send-promo', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'email_send_campaign',
          hospitalId,
          subject,
          body,
          ctaText,
          ctaUrl,
          audienceLabel: audienceFilter === 'patients' ? 'শুধু রোগী (ইমেইল)' : 'সকল ইমেইল ইউজার',
          recipients: targetRecipients,
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        setStatusBanner({ type: 'error', text: json?.error || 'ক্যাম্পেইন পাঠানো যায়নি।' });
      } else {
        setStatusBanner({
          type: json.sentCount > 0 ? 'success' : 'error',
          text: `✅ সম্পন্ন! সফলভাবে পাঠানো হয়েছে: ${json.sentCount} জন, ব্যর্থ: ${json.failedCount} জন${
            json.firstError ? ` (${json.firstError})` : ''
          }`,
        });
        loadData();
      }
    } catch {
      setStatusBanner({ type: 'error', text: 'নেটওয়ার্ক ত্রুটি হয়েছে।' });
    } finally {
      setSending(false);
    }
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setSavingCfg(true);
    setStatusBanner(null);
    try {
      const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
      const resp = await fetch('/api/send-promo', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'email_save_config',
          hospitalId,
          provider: cfgProvider,
          apiKey: cfgApiKey.trim(),
          fromName: cfgFromName.trim(),
          fromEmail: cfgFromEmail.trim(),
          smtpHost: cfgSmtpHost.trim(),
          smtpPort: Number(cfgSmtpPort) || 465,
          smtpUser: cfgSmtpUser.trim(),
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        setStatusBanner({ type: 'error', text: json?.error || 'সেটিংস সেভ করা যায়নি।' });
      } else {
        setConfig(json.config);
        setCfgApiKey('');
        setStatusBanner({ type: 'success', text: '✅ ইমেইল মার্কেটিং কনফিগারেশন সেভ হয়েছে! এখন টেস্ট ইমেইল পাঠিয়ে যাচাই করুন।' });
      }
    } catch {
      setStatusBanner({ type: 'error', text: 'নেটওয়ার্ক সমস্যা হয়েছে।' });
    } finally {
      setSavingCfg(false);
    }
  };

  const handleExportCSV = () => {
    const rows = [
      ['Name', 'Email', 'Phone', 'Role', 'Status'],
      ...activeSubscribers.map((s) => [
        `"${(s.name || '').replace(/"/g, '""')}"`,
        `"${s.email}"`,
        `"${s.phone || ''}"`,
        `"${s.role || 'patient'}"`,
        '"Active"',
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alafiyah-email-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0F2942 0%, #0D7C73 100%)',
          borderRadius: 16,
          padding: '20px 22px',
          color: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 19, fontWeight: 800 }}>
            <Mail size={22} /> ইমেইল মার্কেটিং ও সাবস্ক্রাইবার CRM
          </div>
          <div style={{ fontSize: 13, color: '#ccfbf1', marginTop: 4 }}>
            যারা ইমেইল/জিমেইল দিয়ে ওয়েবসাইটে লগইন করেছেন তাদের কাছে ব্র্যান্ডেড অফার ও স্বাস্থ্য বার্তা পাঠান
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              padding: '5px 12px',
              borderRadius: 999,
              background: config.configured ? 'rgba(34,197,94,0.22)' : 'rgba(251,191,36,0.22)',
              border: `1px solid ${config.configured ? '#86efac' : '#fde68a'}`,
              color: config.configured ? '#dcfce7' : '#fef3c7',
            }}
          >
            {config.configured
              ? `✅ কানেক্টেড (${config.provider.toUpperCase()})`
              : '⚠️ API সেটআপ বাকি'}
          </span>
          <button
            type="button"
            onClick={loadData}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '6px 12px',
              borderRadius: 9,
              border: '1px solid rgba(255,255,255,0.28)',
              background: 'rgba(255,255,255,0.12)',
              color: '#fff',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <RefreshCw size={14} /> রিফ্রেশ
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
        <div style={statBoxStyle}>
          <div style={statLabelStyle}>মোট ইমেইল ইউজার</div>
          <div style={{ ...statValStyle, color: '#0F2942' }}>{subscribers.length} জন</div>
        </div>
        <div style={statBoxStyle}>
          <div style={statLabelStyle}>অ্যাক্টিভ সাবস্ক্রাইবার</div>
          <div style={{ ...statValStyle, color: '#0D7C73' }}>{activeSubscribers.length} জন</div>
        </div>
        <div style={statBoxStyle}>
          <div style={statLabelStyle}>আনসাবস্ক্রাইবড</div>
          <div style={{ ...statValStyle, color: '#64748b' }}>
            {subscribers.length - activeSubscribers.length} জন
          </div>
        </div>
        <div style={statBoxStyle}>
          <div style={statLabelStyle}>মোট পাঠানো ক্যাম্পেইন</div>
          <div style={{ ...statValStyle, color: '#1c5fa8' }}>{logs.length} টি</div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[
          { id: 'compose', label: '✉️ ক্যাম্পেইন পাঠান', icon: Send },
          { id: 'audience', label: `👥 সাবস্ক্রাইবার (${subscribers.length})`, icon: Users },
          { id: 'setup', label: '⚙️ সেটআপ ও হিস্ট্রি', icon: Settings },
        ].map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSubTab(t.id);
                setStatusBanner(null);
              }}
              style={{
                padding: '9px 15px',
                borderRadius: 10,
                border: `1.5px solid ${active ? '#0D7C73' : '#e2e8f0'}`,
                background: active ? '#0D7C73' : '#fff',
                color: active ? '#fff' : '#334155',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {statusBanner && (
        <div
          style={{
            padding: '12px 15px',
            borderRadius: 10,
            background: statusBanner.type === 'success' ? '#ecfdf5' : '#fef2f2',
            border: `1px solid ${statusBanner.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
            color: statusBanner.type === 'success' ? '#065f46' : '#991b1b',
            fontSize: 13,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          {statusBanner.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
          <span>{statusBanner.text}</span>
        </div>
      )}

      {/* TAB 1: COMPOSE & LIVE PREVIEW */}
      {subTab === 'compose' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))', gap: 16 }}>
          {/* Editor */}
          <div style={panelStyle}>
            <div style={{ fontSize: 14.5, fontWeight: 800, color: '#0F2942', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={16} color="#0D7C73" /> রেডি বাংলা টেমপ্লেট বাছাই করুন
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
              {EMAIL_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleApplyTemplate(tpl)}
                  style={{
                    padding: '6px 11px',
                    borderRadius: 999,
                    border: '1px solid #cbd5e1',
                    background: '#f8fafc',
                    color: '#0F2942',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>কারা এই ইমেইল পাবেন?</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setAudienceFilter('patients')}
                  style={pillStyle(audienceFilter === 'patients')}
                >
                  শুধু রোগী ({activeSubscribers.filter((s) => !['admin', 'sub-admin', 'editor', 'staff'].includes(s.role)).length} জন)
                </button>
                <button
                  type="button"
                  onClick={() => setAudienceFilter('all')}
                  style={pillStyle(audienceFilter === 'all')}
                >
                  সকল ইমেইল ইউজার ({activeSubscribers.length} জন)
                </button>
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>ইমেইলের সাবজেক্ট *</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                style={inputStyle}
                placeholder="আকর্ষণীয় সাবজেক্ট লিখুন..."
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>
                মূল বার্তা * <span style={{ color: '#64748b', fontWeight: 500 }}>({`{{name}}`} লিখলে রোগীর নাম বসবে)</span>
              </label>
              <textarea
                rows={6}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 10, marginBottom: 14 }}>
              <div>
                <label style={labelStyle}>বাটনের লেখা (ঐচ্ছিক)</label>
                <input
                  type="text"
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  style={inputStyle}
                  placeholder="যেমন: সিরিয়াল নিন"
                />
              </div>
              <div>
                <label style={labelStyle}>বাটনের লিংক</label>
                <input
                  type="text"
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  style={inputStyle}
                  placeholder="https://doctors.alafiyahhospital.com/booking"
                />
              </div>
            </div>

            {/* Test Email Row */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                style={{ ...inputStyle, flex: '1 1 180px' }}
                placeholder="নিজের টেস্ট ইমেইল দিন..."
              />
              <button
                type="button"
                disabled={testing || !config.configured}
                onClick={handleSendTest}
                style={{
                  padding: '9px 14px',
                  borderRadius: 9,
                  border: '1.5px solid #0D7C73',
                  background: '#f0fdfa',
                  color: '#0D7C73',
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {testing ? 'পাঠানো হচ্ছে...' : 'টেস্ট ইমেইল পাঠান'}
              </button>
            </div>

            {!config.configured && (
              <div style={{ marginBottom: 10, fontSize: 12, color: '#b45309', background: '#fffbeb', padding: '8px 10px', borderRadius: 8, border: '1px solid #fde68a' }}>
                ⚠️ ইমেইল পাঠাতে প্রথমে <strong>⚙️ সেটআপ ও হিস্ট্রি</strong> ট্যাবে গিয়ে ফ্রি Brevo বা Resend API Key সেভ করুন।
              </div>
            )}

            <button
              type="button"
              disabled={sending || !config.configured || targetRecipients.length === 0}
              onClick={handleSendCampaign}
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 11,
                border: 'none',
                background: config.configured ? 'linear-gradient(135deg,#0D7C73,#0F2942)' : '#94a3b8',
                color: '#fff',
                fontWeight: 800,
                fontSize: 14.5,
                cursor: config.configured ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                fontFamily: 'inherit',
              }}
            >
              <Send size={16} />
              {sending
                ? 'ক্যাম্পেইন পাঠানো হচ্ছে...'
                : `${targetRecipients.length} জন সাবস্ক্রাইবারের কাছে পাঠান`}
            </button>
          </div>

          {/* Live Branded Email Preview */}
          <div style={panelStyle}>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#0F2942', marginBottom: 10 }}>
              👁️ লাইভ ইমেইল প্রিভিউ (রোগীর ইনবক্সে যেমন দেখাবে)
            </div>
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 14, overflow: 'hidden', background: '#fff' }}>
              <div style={{ background: 'linear-gradient(135deg,#0F2942,#0D7C73)', padding: '18px 16px', textAlign: 'center', color: '#fff' }}>
                <div style={{ fontSize: 17, fontWeight: 800 }}>আল-আফিয়াহ হসপিটাল</div>
                <div style={{ fontSize: 11.5, color: '#99f6e4', marginTop: 2 }}>
                  এন্ড ডায়াগনস্টিক সেন্টার লিমিটেড • বাকলিয়া, চট্টগ্রাম
                </div>
              </div>
              <div style={{ padding: '18px 18px 14px', fontSize: 13.5, color: '#1e293b', lineHeight: 1.65 }}>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8, borderBottom: '1px solid #f1f5f9', paddingBottom: 6 }}>
                  <strong>Subject:</strong> {subject || '(সাবজেক্ট)'}
                </div>
                <p style={{ fontWeight: 700, color: '#0F2942', marginBottom: 10 }}>
                  আসসালামু আলাইকুম, প্রিয় আব্দুল্লাহ মামুন,
                </p>
                {body.split(/\n{2,}/).map((para, i) => (
                  <p key={i} style={{ marginBottom: 10, whiteSpace: 'pre-line' }}>
                    {para.replace(/\{\{\s*name\s*\}\}/gi, 'আব্দুল্লাহ মামুন')}
                  </p>
                ))}
                {ctaText && (
                  <div style={{ textAlign: 'center', margin: '18px 0 6px' }}>
                    <span style={{ display: 'inline-block', background: '#0D7C73', color: '#fff', padding: '9px 20px', borderRadius: 999, fontWeight: 700, fontSize: 13 }}>
                      {ctaText} →
                    </span>
                  </div>
                )}
              </div>
              <div style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0', padding: '12px 14px', textAlign: 'center', fontSize: 11.5, color: '#64748b' }}>
                <div style={{ fontWeight: 700, color: '#0F2942' }}>📞 01886-776512 • 01898-792305</div>
                <div>📍 বাকলিয়া এক্সেস রোড, চট্টগ্রাম • doctors.alafiyahhospital.com</div>
                <div style={{ marginTop: 4, fontSize: 10.5, color: '#94a3b8' }}>আনসাবস্ক্রাইব লিংক অটোমেটিক যুক্ত থাকবে</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SUBSCRIBER LIST & CSV EXPORT */}
      {subTab === 'audience' && (
        <div style={panelStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
              <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="নাম, ইমেইল বা ফোন খুঁজুন..."
                style={{ ...inputStyle, paddingLeft: 32 }}
              />
            </div>
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={activeSubscribers.length === 0}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 14px',
                borderRadius: 9,
                border: 'none',
                background: '#0F2942',
                color: '#fff',
                fontWeight: 700,
                fontSize: 12.5,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <Download size={14} /> CSV ডাউনলোড ({activeSubscribers.length} জন)
            </button>
          </div>

          {loading ? (
            <div style={{ padding: 20, textAlign: 'center', color: '#64748b', fontSize: 13 }}>লোড হচ্ছে...</div>
          ) : filteredAudienceTable.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: '#64748b', fontSize: 13 }}>
              কোনো ইমেইল সাবস্ক্রাইবার পাওয়া যায়নি।
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                    <th style={{ padding: '9px 10px' }}>নাম</th>
                    <th style={{ padding: '9px 10px' }}>ইমেইল</th>
                    <th style={{ padding: '9px 10px' }}>ফোন</th>
                    <th style={{ padding: '9px 10px' }}>রোল</th>
                    <th style={{ padding: '9px 10px' }}>স্ট্যাটাস</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAudienceTable.map((s) => (
                    <tr key={s.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '9px 10px', fontWeight: 700, color: '#0F2942' }}>{s.name}</td>
                      <td style={{ padding: '9px 10px', color: '#1c5fa8', fontFamily: 'monospace', fontSize: 12 }}>{s.email}</td>
                      <td style={{ padding: '9px 10px', color: '#334155' }}>{s.phone || '—'}</td>
                      <td style={{ padding: '9px 10px', textTransform: 'capitalize', color: '#475569' }}>{s.role}</td>
                      <td style={{ padding: '9px 10px' }}>
                        <span
                          style={{
                            padding: '2px 9px',
                            borderRadius: 999,
                            fontSize: 11,
                            fontWeight: 700,
                            background: s.optedOut ? '#fef2f2' : '#dcfce7',
                            color: s.optedOut ? '#b91c1c' : '#15803d',
                          }}
                        >
                          {s.optedOut ? 'আনসাবস্ক্রাইবড' : 'অ্যাক্টিভ'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PROVIDER SETUP & HISTORY */}
      {subTab === 'setup' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))', gap: 16 }}>
          <form onSubmit={handleSaveConfig} style={panelStyle}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#0F2942', marginBottom: 6 }}>
              ⚙️ ফ্রি ইমেইল সার্ভার সেটআপ (Gmail / Custom SMTP / Resend)
            </div>

            {cfgProvider === 'gmail' && (
              <div style={{ fontSize: 12.5, color: '#0f2942', background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: 10, padding: '10px 12px', marginBottom: 14, lineHeight: 1.6 }}>
                <strong>⭐ সবচেয়ে সহজ (কোনো OTP বা নতুন অ্যাকাউন্ট লাগবে না • দিনে ৫০০ ফ্রি ইমেইল):</strong>
                <br />
                ১) আপনার Gmail-এ{' '}
                <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer" style={{ color: '#0D7C73', fontWeight: 700 }}>
                  Google App Passwords <ExternalLink size={11} style={{ display: 'inline' }} />
                </a>{' '}
                ওপেন করুন (2-Step Verification অন থাকতে হবে)।
                <br />
                ২) App Name-এ <code>Al-Afiyah</code> লিখে Create চাপুন → ১৬ অক্ষরের পাসওয়ার্ডটি কপি করে নিচে বসিয়ে সেভ করুন!
              </div>
            )}

            {cfgProvider === 'resend' && (
              <div style={{ fontSize: 12.5, color: '#0f2942', background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: 10, padding: '10px 12px', marginBottom: 14, lineHeight: 1.6 }}>
                <strong>Resend (কোনো ফোন OTP নেই • ১ ক্লিকে Google/GitHub সাইন-ইন):</strong>{' '}
                <a href="https://resend.com" target="_blank" rel="noopener noreferrer" style={{ color: '#0D7C73', fontWeight: 700 }}>
                  Resend.com <ExternalLink size={11} style={{ display: 'inline' }} />
                </a>{' '}
                থেকে API Key কপি করে নিচে বসান (প্রতিদিন ১০০ ফ্রি ইমেইল)।
              </div>
            )}

            {cfgProvider === 'smtp' && (
              <div style={{ fontSize: 12.5, color: '#0f2942', background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: 10, padding: '10px 12px', marginBottom: 14, lineHeight: 1.6 }}>
                <strong>কাস্টম হসপিটাল ইমেইল (যেমন info@alafiyahhospital.com):</strong> আপনার cPanel / Zoho / Hostinger SMTP Host, Port (465 বা 587) ও ইমেইল পাসওয়ার্ড দিন।
              </div>
            )}

            {cfgProvider === 'brevo' && (
              <div style={{ fontSize: 12.5, color: '#475569', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '10px 12px', marginBottom: 14, lineHeight: 1.55 }}>
                Brevo ড্যাশবোর্ডের <em>SMTP & API → API Keys</em> থেকে API Key কপি করে নিচে বসান।
              </div>
            )}

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>ইমেইল সার্ভিস প্রোভাইডার</label>
              <select value={cfgProvider} onChange={(e) => setCfgProvider(e.target.value)} style={inputStyle}>
                <option value="gmail">Gmail App Password (দিনে ৫০০ ফ্রি • কোনো OTP নেই ⭐)</option>
                <option value="smtp">কাস্টম হসপিটাল SMTP (info@alafiyahhospital.com)</option>
                <option value="resend">Resend.com (দিনে ১০০ ফ্রি • Google লগইন, OTP নেই)</option>
                <option value="brevo">Brevo (দিনে ৩০০ ফ্রি)</option>
              </select>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>প্রেরকের নাম (Sender Name)</label>
              <input
                type="text"
                value={cfgFromName}
                onChange={(e) => setCfgFromName(e.target.value)}
                style={inputStyle}
                placeholder="আল-আফিয়াহ হসপিটাল"
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>
                {cfgProvider === 'gmail' ? 'আপনার Gmail ঠিকানা *' : 'প্রেরকের ইমেইল (Sender Email) *'}
              </label>
              <input
                type="email"
                value={cfgFromEmail}
                onChange={(e) => setCfgFromEmail(e.target.value)}
                style={inputStyle}
                placeholder={cfgProvider === 'gmail' ? 'যেমন: alafiyahhospital@gmail.com' : 'যেমন: info@alafiyahhospital.com'}
                required
              />
            </div>

            {cfgProvider === 'smtp' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 0.7fr', gap: 10, marginBottom: 12 }}>
                <div>
                  <label style={labelStyle}>SMTP Host *</label>
                  <input
                    type="text"
                    value={cfgSmtpHost}
                    onChange={(e) => setCfgSmtpHost(e.target.value)}
                    style={inputStyle}
                    placeholder="mail.alafiyahhospital.com"
                    required
                  />
                </div>
                <div>
                  <label style={labelStyle}>Port</label>
                  <input
                    type="number"
                    value={cfgSmtpPort}
                    onChange={(e) => setCfgSmtpPort(e.target.value)}
                    style={inputStyle}
                    placeholder="465"
                  />
                </div>
              </div>
            )}

            <div style={{ marginBottom: 14 }}>
              <label style={labelStyle}>
                {cfgProvider === 'gmail'
                  ? 'Google App Password (১৬ অক্ষরের)'
                  : cfgProvider === 'smtp'
                  ? 'ইমেইল পাসওয়ার্ড (SMTP Password)'
                  : 'API Key'}{' '}
                {config.hasApiKey ? '(আগে সেভ করা আছে — পরিবর্তন করতে চাইলে নতুন দিন)' : '*'}
              </label>
              <input
                type="password"
                value={cfgApiKey}
                onChange={(e) => setCfgApiKey(e.target.value)}
                style={inputStyle}
                placeholder={
                  config.hasApiKey
                    ? '••••••••••••••••••••'
                    : cfgProvider === 'gmail'
                    ? 'abcd efgh ijkl mnop'
                    : cfgProvider === 'smtp'
                    ? 'ইমেইল পাসওয়ার্ড লিখুন'
                    : 're_... বা xkeysib-...'
                }
              />
            </div>

            <button
              type="submit"
              disabled={savingCfg}
              style={{
                width: '100%',
                padding: '11px 16px',
                borderRadius: 10,
                border: 'none',
                background: '#0F2942',
                color: '#fff',
                fontWeight: 700,
                fontSize: 13.5,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                fontFamily: 'inherit',
              }}
            >
              <Save size={15} /> {savingCfg ? 'সেভ হচ্ছে...' : 'ইমেইল সেটআপ সেভ করুন'}
            </button>
          </form>

          {/* Campaign History */}
          <div style={panelStyle}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#0F2942', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <History size={16} color="#0D7C73" /> পাঠানো ইমেইল ক্যাম্পেইন হিস্ট্রি
            </div>
            {logs.length === 0 ? (
              <div style={{ padding: 20, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                এখনো কোনো ইমেইল ক্যাম্পেইন পাঠানো হয়নি।
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {logs.map((lg) => (
                  <div key={lg.id} style={{ padding: '10px 12px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0F2942' }}>{lg.subject}</div>
                    <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 4, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                      <span>
                        ✅ সফল: <strong style={{ color: '#15803d' }}>{lg.sentCount}</strong> • ব্যর্থ: {lg.failedCount} ({lg.audienceLabel})
                      </span>
                      <span>{lg.createdAt ? new Date(lg.createdAt).toLocaleDateString('bn-BD') : ''}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const panelStyle = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: 14,
  padding: '16px 18px',
};

const statBoxStyle = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: 12,
  padding: '13px 15px',
};

const statLabelStyle = {
  fontSize: 12,
  fontWeight: 600,
  color: '#64748b',
};

const statValStyle = {
  fontSize: 22,
  fontWeight: 800,
  marginTop: 2,
};

const labelStyle = {
  display: 'block',
  fontSize: 12.5,
  fontWeight: 700,
  color: '#334155',
  marginBottom: 5,
};

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: 9,
  border: '1.5px solid #cbd5e1',
  fontSize: 13.5,
  fontFamily: 'inherit',
  outline: 'none',
  boxSizing: 'border-box',
  background: '#fff',
};

const pillStyle = (active) => ({
  padding: '6px 12px',
  borderRadius: 999,
  border: `1.5px solid ${active ? '#0D7C73' : '#cbd5e1'}`,
  background: active ? '#f0fdfa' : '#fff',
  color: active ? '#0D7C73' : '#475569',
  fontSize: 12,
  fontWeight: 700,
  cursor: 'pointer',
  fontFamily: 'inherit',
});

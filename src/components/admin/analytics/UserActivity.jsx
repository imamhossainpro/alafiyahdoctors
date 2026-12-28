// src/components/admin/analytics/UserActivity.jsx
// ==================================================
// 👥 UserActivity — GA4 behavioral metrics
// ==================================================
// ✅ Active users, new users, sessions
// ✅ Top pages
// ✅ Device breakdown
// ✅ No PII (anonymous metrics only)
// ==================================================
import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Eye,
  MousePointer,
  Clock,
  AlertCircle,
  Copy,
  Check,
  Save,
  ExternalLink,
  Filter,
} from 'lucide-react';
import { getAuthHeaders } from '../../../utils/authHeader';

const INTERNAL_PATH_RE = /^\/(dashboard|admin|edit|doctor|checkin|login)(\/|$)/i;

function isInternalAdminPath(path = '') {
  return INTERNAL_PATH_RE.test(String(path || ''));
}

function getPageLabelBn(path = '/') {
  const p = String(path || '/').split('?')[0].replace(/\/+$/, '') || '/';
  if (p === '/') return 'হোম পেজ';
  if (p === '/all-doctors') return 'সকল ডাক্তার তালিকা';
  if (p === '/pregnancy-care' || p.startsWith('/pregnancy-care/')) return 'প্রেগন্যান্সি কেয়ার অ্যাপ';
  if (p === '/booking' || p.startsWith('/booking/')) return 'অনলাইন সিরিয়াল ফর্ম';
  if (p === '/booking-success') return 'সিরিয়াল কনফার্মেশন';
  if (p === '/diagnostics' || p === '/tests') return 'ডায়াগনস্টিক ও টেস্ট তালিকা';
  if (p.startsWith('/test/')) return 'টেস্ট ডিটেইলস পেজ';
  if (p === '/packages') return 'হেলথ চেকআপ প্যাকেজ';
  if (p === '/reviews') return 'রোগীর রিভিউ ও মতামত';
  if (p.startsWith('/dr/')) return 'ডাক্তার প্রোফাইল';
  if (p.startsWith('/department/')) return 'বিভাগীয় ডাক্তার পেজ';
  if (p === '/home-sample') return 'হোম স্যাম্পল কালেকশন';
  if (p === '/pharmacy') return '২৪/৭ ফার্মেসি';
  if (p === '/surgery') return 'সার্জারি ও ওটি সেবা';
  if (p === '/privacy-policy') return 'প্রাইভেসি পলিসি';
  if (p === '/data-deletion') return 'ডেটা ডিলিশন পেজ';
  if (p === '/dashboard') return 'অ্যাডমিন ড্যাশবোর্ড (অভ্যন্তরীণ)';
  if (p === '/admin') return 'ইউজার ম্যানেজমেন্ট (অভ্যন্তরীণ)';
  if (p === '/login') return 'লগইন পেজ';
  return 'অন্যান্য পেজ';
}

// ==================================================
// ✅ Format duration (seconds → "Xm Ys")
// ==================================================
function formatDuration(seconds) {
  if (!seconds || seconds < 0) return '0s';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

// ==================================================
// ✅ Format number with commas
// ==================================================
function formatNumber(num) {
  if (!num && num !== 0) return '—';
  return num.toLocaleString('en-US');
}

// ==================================================
// ✅ Metric Card (small)
// ==================================================
function MetricCard({ label, value, Icon, color, bg }) {
  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: '10px',
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}
    >
      <div
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          background: bg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: color,
          flexShrink: 0,
        }}
      >
        {Icon && <Icon size={18} />}
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div
          style={{
            fontSize: '11.5px',
            color: '#64748b',
            fontWeight: '600',
            marginBottom: '2px',
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: '20px',
            fontWeight: '800',
            color: '#1e293b',
            lineHeight: '1.1',
          }}
        >
          {value}
        </div>
      </div>
    </div>
  );
}

// ==================================================
// ✅ Main Component
// ==================================================
export default function UserActivity({ data, loading, error, hospitalId = 'alafiyah_main', onRefresh }) {
  const [propInput, setPropInput] = useState(
    (typeof error === 'object' && error?.propertyId) || ''
  );
  const [savingProp, setSavingProp] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [excludeInternal, setExcludeInternal] = useState(true);

  const errMsg = typeof error === 'string' ? error : error?.message || '';
  const serviceEmail = typeof error === 'object' ? error?.serviceAccountEmail || '' : '';

  const handleSavePropertyId = async (e) => {
    e.preventDefault();
    setSaveMsg('');
    setSavingProp(true);
    try {
      const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
      const resp = await fetch('/api/notify-booking', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'ga4_save_property_id',
          hospitalId,
          propertyId: propInput.trim(),
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        setSaveMsg(`⚠️ ${json?.error || 'সেভ করা যায়নি।'}`);
      } else {
        setSaveMsg('✅ Property ID সেভ হয়েছে! ডেটা রিফ্রেশ হচ্ছে...');
        onRefresh?.();
      }
    } catch {
      setSaveMsg('⚠️ নেটওয়ার্ক সমস্যা হয়েছে।');
    } finally {
      setSavingProp(false);
    }
  };

  // Loading skeleton
  if (loading) {
    return (
      <div style={cardStyle}>
        <h4 style={titleStyle}>👥 User Activity (GA4)</h4>
        <div style={skeletonStyle} />
      </div>
    );
  }

  // Error / Setup state
  if (error) {
    return (
      <div style={cardStyle}>
        <h4 style={titleStyle}>👥 User Activity (GA4)</h4>
        <div
          style={{
            padding: '18px 20px',
            background: '#fffbeb',
            borderRadius: '12px',
            border: '1px solid #fde68a',
            color: '#92400e',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14 }}>
            <AlertCircle size={18} color="#d97706" /> GA4 কানেকশন সেটআপ প্রয়োজন
          </div>
          <p style={{ marginTop: 6, fontSize: 13, color: '#78350f', lineHeight: 1.55 }}>
            {errMsg}
          </p>

          {serviceEmail && (
            <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 10, background: '#FFFFFF', border: '1px solid #fcd34d', color: '#0f2942' }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
                ১) Google Analytics (GA4) → Admin → Property Access Management-এ নিচের ইমেইলটি <strong>Viewer</strong> হিসেবে অ্যাড করুন এবং Google Cloud-এ <strong>Google Analytics Data API</strong> Enable করুন:
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <code style={{ fontSize: 12, background: '#f1f5f9', padding: '4px 8px', borderRadius: 6 }}>
                  {serviceEmail}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(serviceEmail);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 8, border: 'none', background: '#0D7C73', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'কপি হয়েছে' : 'কপি করুন'}
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSavePropertyId} style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              value={propInput}
              onChange={(e) => setPropInput(e.target.value)}
              placeholder="GA4 Property ID দিন (যেমন: 451234567)"
              style={{ flex: '1 1 220px', padding: '8px 12px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 13, fontFamily: 'inherit', background: '#fff' }}
            />
            <button
              type="submit"
              disabled={savingProp || !propInput.trim()}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 9, border: 'none', background: '#0F2942', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              <Save size={14} /> {savingProp ? 'সেভ হচ্ছে...' : 'Property ID সেভ ও কানেক্ট'}
            </button>
          </form>
          {saveMsg && <div style={{ marginTop: 8, fontSize: 12.5, fontWeight: 700 }}>{saveMsg}</div>}
        </div>
      </div>
    );
  }

  // No data
  if (!data) {
    return (
      <div style={cardStyle}>
        <h4 style={titleStyle}>👥 User Activity (GA4)</h4>
        <div style={emptyStyle}>
          GA4 data এখনো load হয়নি — refresh করুন
        </div>
      </div>
    );
  }

  const {
    activeUsers = 0,
    newUsers = 0,
    pageViews = 0,
    sessions = 0,
    avgSessionDuration = 0,
    engagementRate = 0,
    topPages = [],
    funnelSteps = [],
    leadActions = {},
    devices = [],
    daily = [],
    channels = [],
    cities = [],
    propertyId: activePropertyId = '551709872',
  } = data;

  const onlineConfirmedUsers = funnelSteps[funnelSteps.length - 1]?.users || 0;
  const callClicks = Number(leadActions?.callClicks || 0);
  const callUsers = Number(leadActions?.callUsers || 0);
  const whatsappClicks = Number(leadActions?.whatsappClicks || 0);
  const whatsappUsers = Number(leadActions?.whatsappUsers || 0);
  const totalCombinedLeads = onlineConfirmedUsers + callUsers + whatsappUsers;

  const filteredPages = excludeInternal
    ? topPages.filter((p) => !isInternalAdminPath(p.path))
    : topPages;
  const maxPageViews = Math.max(1, ...filteredPages.map((p) => p.views || 0));
  const funnelColors = ['#1c5fa8', '#0d9488', '#d97706', '#16a34a'];
  const overallConversion =
    funnelSteps.length >= 2 && funnelSteps[0]?.users > 0
      ? Number(((funnelSteps[funnelSteps.length - 1].users / funnelSteps[0].users) * 100).toFixed(1))
      : 0;

  const maxDailyViews = Math.max(1, ...daily.map((d) => d.views || 0));
  const maxDailyUsers = Math.max(1, ...daily.map((d) => d.users || 0));

  return (
    <div style={cardStyle}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <h4 style={{ ...titleStyle, margin: 0 }}>👥 User Activity (GA4)</h4>
        <span
          style={{
            fontSize: '11px',
            background: '#dbeafe',
            color: '#1e40af',
            padding: '3px 10px',
            borderRadius: '12px',
            fontWeight: '600',
          }}
        >
          Behavioral Data
        </span>
      </div>

      {/* Metrics Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px',
          marginBottom: '20px',
        }}
      >
        <MetricCard
          label="Active Users"
          value={formatNumber(activeUsers)}
          Icon={Users}
          color="#1c5fa8"
          bg="rgba(28, 95, 168, 0.1)"
        />
        <MetricCard
          label="New Users"
          value={formatNumber(newUsers)}
          Icon={UserPlus}
          color="#0d9488"
          bg="rgba(13, 148, 136, 0.1)"
        />
        <MetricCard
          label="Page Views"
          value={formatNumber(pageViews)}
          Icon={Eye}
          color="#8b5cf6"
          bg="rgba(139, 92, 246, 0.1)"
        />
        <MetricCard
          label="Sessions"
          value={formatNumber(sessions)}
          Icon={MousePointer}
          color="#d97706"
          bg="rgba(217, 119, 6, 0.1)"
        />
        <MetricCard
          label="Avg Session"
          value={formatDuration(avgSessionDuration)}
          Icon={Clock}
          color="#16a34a"
          bg="rgba(22, 163, 74, 0.1)"
        />
        <MetricCard
          label="Engagement Rate"
          value={`${engagementRate || 0}%`}
          Icon={MousePointer}
          color="#0D7C73"
          bg="rgba(13, 124, 115, 0.1)"
        />
      </div>

      {/* Daily Trend Bar (Users & Page Views) */}
      {daily.length > 0 && (
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '14px 16px',
            marginBottom: '16px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>
              📈 দৈনিক ভিজিটর ও পেজভিউ ট্রেন্ড
            </span>
            <div style={{ display: 'flex', gap: 12, fontSize: 11.5, fontWeight: 700 }}>
              <span style={{ color: '#8b5cf6' }}>■ পেজভিউ</span>
              <span style={{ color: '#1c5fa8' }}>■ ইউজার</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 92, paddingTop: 6, overflowX: 'auto' }}>
            {daily.map((d) => {
              const vH = d.views > 0 ? Math.max(5, Math.round((d.views / maxDailyViews) * 94)) : 2;
              const uH = d.users > 0 ? Math.max(5, Math.round((d.users / maxDailyUsers) * 94)) : 2;
              return (
                <div
                  key={d.date}
                  title={`${d.date} — ইউজার: ${d.users}, পেজভিউ: ${d.views}`}
                  style={{ flex: '1 1 8px', minWidth: 6, height: '100%', display: 'flex', alignItems: 'flex-end', gap: 1 }}
                >
                  <div style={{ width: '48%', height: `${vH}%`, background: 'rgba(139, 92, 246, 0.35)', borderRadius: '3px 3px 0 0' }} />
                  <div style={{ width: '48%', height: `${uH}%`, background: '#1c5fa8', borderRadius: '3px 3px 0 0' }} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Patient Conversion Funnel (Explore Funnel) */}
      {funnelSteps.length > 0 && (
        <div
          style={{
            background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '16px 18px',
            marginBottom: '16px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>🎯 রোগী কনভার্সন ফানেল (Explore Funnel)</span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    background: '#dcfce7',
                    color: '#15803d',
                    padding: '2px 9px',
                    borderRadius: 999,
                  }}
                >
                  মোট কনভার্সন: {overallConversion}%
                </span>
              </div>
              <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>
                অ্যাডমিন/ড্যাশবোর্ড ট্রাফিক বাদ দিয়ে প্রকৃত রোগীদের ধাপে ধাপে যাত্রা
              </div>
            </div>
            <a
              href={`https://analytics.google.com/analytics/web/#/p${activePropertyId}/explore`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 12,
                fontWeight: 700,
                color: '#0D7C73',
                background: '#f0fdfa',
                border: '1px solid #99f6e4',
                padding: '6px 11px',
                borderRadius: 8,
                textDecoration: 'none',
              }}
            >
              GA4 Explore খুলুন <ExternalLink size={13} />
            </a>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {funnelSteps.map((step, idx) => {
              const barColor = funnelColors[idx % funnelColors.length];
              const barWidth = step.users > 0 ? Math.max(6, Math.min(100, step.rateFromStart || 0)) : 2;
              const dropOff =
                idx > 0 ? Math.max(0, Number((100 - (step.rateFromPrev || 0)).toFixed(1))) : 0;
              return (
                <div
                  key={step.id || idx}
                  style={{
                    background: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 10,
                    padding: '10px 14px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                      marginBottom: 6,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          color: '#fff',
                          background: barColor,
                          padding: '2px 8px',
                          borderRadius: 6,
                          flexShrink: 0,
                        }}
                      >
                        {step.step}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>
                          {step.label}
                        </div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{step.sub}</div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      {idx > 0 && (
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: dropOff > 70 ? '#fef2f2' : '#f1f5f9',
                            color: dropOff > 70 ? '#b91c1c' : '#475569',
                          }}
                        >
                          ড্রপ-অফ: {dropOff}%
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: barColor,
                          background: `${barColor}15`,
                          padding: '2px 8px',
                          borderRadius: 999,
                        }}
                      >
                        {step.rateFromStart}%
                      </span>
                      <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', minWidth: 54, textAlign: 'right' }}>
                        {formatNumber(step.users)} জন
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      height: 8,
                      background: '#f1f5f9',
                      borderRadius: 999,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${barWidth}%`,
                        height: '100%',
                        background: barColor,
                        borderRadius: 999,
                        transition: 'width 0.35s ease',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Unified Direct Lead Actions (Online Form + Phone Call + WhatsApp) */}
          <div
            style={{
              marginTop: 14,
              paddingTop: 12,
              borderTop: '1px dashed #cbd5e1',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 10,
            }}
          >
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#15803d' }}>✅ অনলাইন সিরিয়াল</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#14532d', marginTop: 2 }}>
                {formatNumber(onlineConfirmedUsers)} জন
              </div>
              <div style={{ fontSize: 10.5, color: '#166534' }}>ফর্ম কনফার্মেশন</div>
            </div>
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#1d4ed8' }}>📞 ফোন কল ক্লিক</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#1e3a8a', marginTop: 2 }}>
                {formatNumber(callClicks)} ক্লিক
              </div>
              <div style={{ fontSize: 10.5, color: '#1e40af' }}>{formatNumber(callUsers)} জন ভিজিটর</div>
            </div>
            <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 10, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#047857' }}>💬 WhatsApp ক্লিক</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#064e3b', marginTop: 2 }}>
                {formatNumber(whatsappClicks)} ক্লিক
              </div>
              <div style={{ fontSize: 10.5, color: '#065f46' }}>{formatNumber(whatsappUsers)} জন ভিজিটর</div>
            </div>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 10, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#0f172a' }}>🔥 মোট কম্বাইন্ড লিড</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#0D7C73', marginTop: 2 }}>
                {formatNumber(totalCombinedLeads)} জন
              </div>
              <div style={{ fontSize: 10.5, color: '#475569' }}>ফর্ম + কল + WhatsApp</div>
            </div>
          </div>
        </div>
      )}

      {/* Per-Page Performance Explorer */}
      <div
        style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '14px 16px',
          marginBottom: '16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 12,
          }}
        >
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0f172a' }}>
              📄 কোন পেজে কেমন ভিজিটর আসছে (Page Performance Explorer)
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: 2 }}>
              প্রতিটি পেজের ইউজার, পেজভিউ, গড় সময় ও এনগেজমেন্ট রেট
            </div>
          </div>
          <button
            type="button"
            onClick={() => setExcludeInternal((prev) => !prev)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 11.5,
              fontWeight: 700,
              padding: '5px 10px',
              borderRadius: 8,
              border: `1px solid ${excludeInternal ? '#0D7C73' : '#cbd5e1'}`,
              background: excludeInternal ? '#f0fdfa' : '#fff',
              color: excludeInternal ? '#0D7C73' : '#475569',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <Filter size={12} />
            {excludeInternal ? 'অ্যাডমিন পেজ বাদ আছে' : 'সব পেজ দেখাচ্ছে'}
          </button>
        </div>

        {filteredPages.length === 0 ? (
          <div style={{ fontSize: '12px', color: '#94a3b8', padding: '12px 0' }}>
            কোনো page data নেই
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 6px', fontSize: 12.5 }}>
              <thead>
                <tr style={{ color: '#64748b', fontSize: 11, textTransform: 'uppercase', textAlign: 'left' }}>
                  <th style={{ padding: '4px 10px' }}>পেজ ও লিংক</th>
                  <th style={{ padding: '4px 10px', textAlign: 'right' }}>ভিজিটর</th>
                  <th style={{ padding: '4px 10px', textAlign: 'right' }}>পেজভিউ</th>
                  <th style={{ padding: '4px 10px', textAlign: 'right' }}>গড় সময়</th>
                  <th style={{ padding: '4px 10px', textAlign: 'right' }}>এনগেজমেন্ট</th>
                </tr>
              </thead>
              <tbody>
                {filteredPages.slice(0, 12).map((page, idx) => {
                  const pct = Math.max(4, Math.round(((page.views || 0) / maxPageViews) * 100));
                  const eng = Number(page.engagementRate || 0);
                  return (
                    <tr key={`${page.path}-${idx}`} style={{ background: '#fff' }}>
                      <td style={{ padding: '8px 10px', borderRadius: '8px 0 0 8px', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', borderLeft: '1px solid #f1f5f9', maxWidth: 320 }}>
                        <div style={{ fontWeight: 700, color: '#0f172a', fontSize: 12.5 }}>
                          {getPageLabelBn(page.path)}
                        </div>
                        <div
                          style={{
                            fontFamily: 'monospace',
                            fontSize: 11,
                            color: '#64748b',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                          title={page.path}
                        >
                          {page.path}
                        </div>
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, color: '#0D7C73', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', whiteSpace: 'nowrap' }}>
                        {formatNumber(page.users || 0)}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', minWidth: 110 }}>
                        <div style={{ fontWeight: 800, color: '#1c5fa8' }}>{formatNumber(page.views)}</div>
                        <div style={{ height: 4, background: '#e2e8f0', borderRadius: 999, marginTop: 3, overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: '#1c5fa8', borderRadius: 999 }} />
                        </div>
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600, color: '#334155', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', whiteSpace: 'nowrap' }}>
                        {formatDuration(page.avgDuration || 0)}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', borderRadius: '0 8px 8px 0', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', borderRight: '1px solid #f1f5f9', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '2px 8px',
                            borderRadius: 999,
                            fontSize: 11,
                            fontWeight: 700,
                            background: eng >= 60 ? '#dcfce7' : eng >= 35 ? '#fef3c7' : '#f1f5f9',
                            color: eng >= 60 ? '#15803d' : eng >= 35 ? '#b45309' : '#475569',
                          }}
                        >
                          {eng}%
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

      {/* Three column: Devices + Traffic Channels + Top Cities */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))',
          alignItems: 'stretch',
          gap: '16px',
        }}
      >
        {/* Devices */}
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '14px 16px',
          }}
        >
          <div
            style={{
              fontSize: '13px',
              fontWeight: '700',
              color: '#1e293b',
              marginBottom: '10px',
            }}
          >
            📱 ডিভাইস ব্রেকডাউন (Devices)
          </div>
          {devices.length === 0 ? (
            <div style={{ fontSize: '12px', color: '#94a3b8', padding: '10px 0' }}>
              কোনো device data নেই
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {devices.map((device, idx) => {
                const total = devices.reduce((sum, d) => sum + (d.users || 0), 0);
                const pct = total > 0 ? Math.round(((device.users || 0) / total) * 100) : 0;
                const cat = String(device.device || device.category || 'desktop').toLowerCase();
                const meta =
                  cat === 'mobile'
                    ? { icon: '📱', label: 'মোবাইল (Mobile)', color: '#1c5fa8' }
                    : cat === 'desktop'
                    ? { icon: '💻', label: 'ডেস্কটপ (Desktop)', color: '#0d9488' }
                    : cat === 'tablet'
                    ? { icon: '📟', label: 'ট্যাবলেট (Tablet)', color: '#8b5cf6' }
                    : { icon: '🔵', label: cat, color: '#64748b' };
                return (
                  <div key={idx} style={{ fontSize: '12.5px' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '4px',
                      }}
                    >
                      <span style={{ color: '#334155', fontWeight: 600 }}>
                        {meta.icon} {meta.label}
                      </span>
                      <span style={{ fontWeight: '800', color: meta.color }}>
                        {formatNumber(device.users)} ({pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        height: '7px',
                        background: '#e2e8f0',
                        borderRadius: '999px',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          background: meta.color,
                          borderRadius: '999px',
                          transition: 'width 0.3s',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Traffic Channels */}
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '14px 16px' }}>
          <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
            🌐 ট্রাফিক সোর্স (Channels)
          </div>
          {channels.length === 0 ? (
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>কোনো channel data নেই</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {channels.map((ch, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, padding: '6px 9px', background: '#fff', borderRadius: 7, border: '1px solid #f1f5f9' }}>
                  <span style={{ fontWeight: 700, color: '#334155' }}>{ch.channel}</span>
                  <span style={{ fontWeight: 800, color: '#0D7C73' }}>{formatNumber(ch.sessions)} সেশন</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Cities */}
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '14px 16px' }}>
          <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
            📍 টপ শহর / লোকেশন (Top Cities)
          </div>
          {cities.length === 0 ? (
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>কোনো city data নেই</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {cities.map((ct, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, padding: '6px 9px', background: '#fff', borderRadius: 7, border: '1px solid #f1f5f9' }}>
                  <span style={{ fontWeight: 700, color: '#334155' }}>{ct.city}</span>
                  <span style={{ fontWeight: 800, color: '#1c5fa8' }}>{formatNumber(ct.users)} ইউজার</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer note */}
      <div
        style={{
          marginTop: '14px',
          padding: '8px 12px',
          background: '#f0f9ff',
          border: '1px solid #bae6fd',
          borderRadius: '6px',
          fontSize: '11.5px',
          color: '#0369a1',
        }}
      >
        💡 এই data Google Analytics 4 থেকে লাইভ আসছে — behavioral metrics (anonymous)
      </div>
    </div>
  );
}

// ==================================================
// ✅ Styles
// ==================================================
const cardStyle = {
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: '12px',
  padding: '20px',
  marginBottom: '20px',
};

const titleStyle = {
  margin: '0 0 16px 0',
  fontSize: '15px',
  color: '#1e293b',
};

const emptyStyle = {
  textAlign: 'center',
  padding: '40px',
  color: '#94a3b8',
  fontSize: '13px',
};

const skeletonStyle = {
  height: '260px',
  background: '#f1f5f9',
  borderRadius: '8px',
  animation: 'pulse 1.5s ease-in-out infinite',
};
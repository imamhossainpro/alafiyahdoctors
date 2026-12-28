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
} from 'lucide-react';
import { getAuthHeaders } from '../../../utils/authHeader';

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
    devices = [],
    daily = [],
    channels = [],
    cities = [],
  } = data;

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

      {/* Two column: Top Pages + Devices */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
          alignItems: 'stretch',
          gap: '16px',
        }}
      >
        {/* Top Pages */}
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
            📄 Top Pages
          </div>
          {topPages.length === 0 ? (
            <div style={{ fontSize: '12px', color: '#94a3b8', padding: '10px 0' }}>
              কোনো page data নেই
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {topPages.slice(0, 6).map((page, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '12.5px',
                    padding: '5px 8px',
                    background: '#fff',
                    borderRadius: '6px',
                    border: '1px solid #f1f5f9',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'monospace',
                      color: '#334155',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      flex: 1,
                      marginRight: '10px',
                    }}
                    title={page.path}
                  >
                    {page.path}
                  </span>
                  <span
                    style={{
                      fontWeight: '700',
                      color: '#1c5fa8',
                      flexShrink: 0,
                    }}
                  >
                    {formatNumber(page.views)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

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
            📱 Device Breakdown
          </div>
          {devices.length === 0 ? (
            <div style={{ fontSize: '12px', color: '#94a3b8', padding: '10px 0' }}>
              কোনো device data নেই
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {devices.map((device, idx) => {
                const total = devices.reduce((sum, d) => sum + d.users, 0);
                const pct = total > 0 ? ((device.users / total) * 100).toFixed(0) : 0;
                const icons = {
                  mobile: '📱',
                  desktop: '💻',
                  tablet: '📟',
                };
                const icon = icons[device.category] || '🔵';
                return (
                  <div key={idx} style={{ fontSize: '13px' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '4px',
                      }}
                    >
                      <span style={{ color: '#334155', textTransform: 'capitalize' }}>
                        {icon} {device.category}
                      </span>
                      <span style={{ fontWeight: '700', color: '#1c5fa8' }}>
                        {formatNumber(device.users)} ({pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        height: '6px',
                        background: '#e2e8f0',
                        borderRadius: '3px',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          background:
                            device.category === 'mobile'
                              ? '#1c5fa8'
                              : device.category === 'desktop'
                              ? '#0d9488'
                              : '#8b5cf6',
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
        💡 এই data Google Analytics 4 থেকে আসছে — behavioral metrics (anonymous)
      </div>
      {/* Traffic Channels + Top Cities */}
      {(channels.length > 0 || cities.length > 0) && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
            alignItems: 'stretch',
            gap: '16px',
            marginTop: '16px',
          }}
        >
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
      )}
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
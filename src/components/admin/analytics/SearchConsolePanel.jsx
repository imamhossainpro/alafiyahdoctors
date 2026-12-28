// src/components/admin/analytics/SearchConsolePanel.jsx
// ==================================================
// 🔍 Live Google Search Console SEO Performance Panel (Admin Analytics)
// ==================================================
import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  MousePointerClick,
  Eye,
  Percent,
  TrendingUp,
  RefreshCw,
  ExternalLink,
  Smartphone,
  Monitor,
  Tablet,
  AlertTriangle,
  Copy,
  Check,
  Loader2,
} from 'lucide-react';
import { auth } from '../../../firebase';

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBn = (n) => String(n ?? '').replace(/\d/g, (d) => BN[Number(d)]);

function shortPath(url = '') {
  try {
    const u = new URL(url);
    return decodeURIComponent(u.pathname || '/');
  } catch {
    return url;
  }
}

export default function SearchConsolePanel({ hospitalId = 'alafiyah_main' }) {
  const [days, setDays] = useState(28);
  const [activeTab, setActiveTab] = useState('queries'); // 'queries' | 'pages'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // { message, serviceAccountEmail? }
  const [copiedEmail, setCopiedEmail] = useState(false);

  const loadGsc = useCallback(
    async (selectedDays = days) => {
      setLoading(true);
      setError(null);
      try {
        const token = await auth.currentUser?.getIdToken?.();
        if (!token) {
          throw new Error('অ্যাডমিন সেশন পাওয়া যায়নি। অনুগ্রহ করে আবার লগইন করুন।');
        }
        const resp = await fetch('/api/notify-booking', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            action: 'gsc_analytics',
            hospitalId,
            days: selectedDays,
          }),
        });
        const json = await resp.json().catch(() => ({}));
        if (!resp.ok || !json?.success) {
          setError({
            message: json?.error || 'Google Search Console ডেটা লোড করা যায়নি।',
            serviceAccountEmail: json?.serviceAccountEmail || '',
          });
          setData(null);
          return;
        }
        setData(json);
      } catch (err) {
        setError({ message: err?.message || 'নেটওয়ার্ক ত্রুটি হয়েছে।' });
      } finally {
        setLoading(false);
      }
    },
    [days, hospitalId]
  );

  useEffect(() => {
    loadGsc(days);
  }, [days, loadGsc]);

  const handleCopyEmail = (email) => {
    if (!email) return;
    navigator.clipboard?.writeText(email).then(() => {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    });
  };

  const daily = data?.daily || [];
  const maxImp = Math.max(1, ...daily.map((d) => d.impressions || 0));
  const maxClk = Math.max(1, ...daily.map((d) => d.clicks || 0));

  return (
    <div
      style={{
        marginTop: 22,
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: 16,
        padding: '20px 22px',
        boxShadow: '0 8px 24px -18px rgba(15, 41, 66, 0.14)',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <h3
            style={{
              margin: 0,
              fontSize: 17.5,
              fontWeight: 800,
              color: '#0F2942',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Search size={19} color="#0D7C73" /> গুগল সার্চ কনসোল (Live SEO Analytics)
          </h3>
          <p style={{ margin: '3px 0 0', fontSize: 12.5, color: '#64748B' }}>
            doctors.alafiyahhospital.com — গুগল সার্চ থেকে আসা ক্লিক, ইম্প্রেশন, টপ কিওয়ার্ড ও র‍্যাংকিং
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', background: '#F1F5F9', padding: 3, borderRadius: 10, gap: 2 }}>
            {[
              { val: 7, label: '৭ দিন' },
              { val: 28, label: '২৮ দিন' },
              { val: 90, label: '৯০ দিন' },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => setDays(opt.val)}
                style={{
                  border: 'none',
                  borderRadius: 8,
                  padding: '6px 11px',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  background: days === opt.val ? '#0D7C73' : 'transparent',
                  color: days === opt.val ? '#FFFFFF' : '#475569',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => loadGsc(days)}
            disabled={loading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '7px 12px',
              borderRadius: 10,
              border: '1px solid #CBD5E1',
              background: '#F8FAFC',
              color: '#0F2942',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <RefreshCw size={13} className={loading ? 'spin' : ''} /> রিফ্রেশ
          </button>

          <a
            href="https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fdoctors.alafiyahhospital.com%2F&num_of_days=28"
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '7px 12px',
              borderRadius: 10,
              border: '1px solid #99F6E4',
              background: '#ECFDF8',
              color: '#0D7C73',
              fontSize: 12.5,
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            GSC খুলুন <ExternalLink size={13} />
          </a>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '36px 12px', color: '#64748B', fontSize: 14 }}>
          <Loader2 size={24} className="spin" style={{ display: 'inline-block', marginBottom: 8, color: '#0D7C73' }} />
          <div>Google Search Console থেকে লাইভ ডেটা লোড হচ্ছে...</div>
        </div>
      )}

      {/* Error / Access Guide */}
      {!loading && error && (
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 14,
            background: '#FFF7ED',
            border: '1px solid #FED7AA',
            color: '#9A3412',
            fontSize: 13.5,
            lineHeight: 1.6,
          }}
        >
          <div style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
            <AlertTriangle size={16} /> Search Console সংযোগ পাওয়া যায়নি
          </div>
          <div>{error.message}</div>
          {error.serviceAccountEmail && (
            <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 10, background: '#FFFFFF', border: '1px solid #FDBA74', color: '#0F2942' }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
                Google Search Console → Settings → Users and permissions → Add user এ নিচের ইমেইলটি যোগ করুন:
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <code style={{ fontSize: 12.5, background: '#F1F5F9', padding: '4px 8px', borderRadius: 6 }}>
                  {error.serviceAccountEmail}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopyEmail(error.serviceAccountEmail)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '4px 10px',
                    borderRadius: 8,
                    border: 'none',
                    background: '#0D7C73',
                    color: '#FFFFFF',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {copiedEmail ? <Check size={13} /> : <Copy size={13} />}
                  {copiedEmail ? 'কপি হয়েছে' : 'কপি করুন'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Live Data View */}
      {!loading && !error && data && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* 4 KPI Strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
            {[
              {
                label: 'মোট গুগল ক্লিক',
                val: toBn(data.summary?.totalClicks ?? 0),
                color: '#1D4ED8',
                bg: '#EFF6FF',
                Icon: MousePointerClick,
              },
              {
                label: 'মোট ইম্প্রেশন',
                val: toBn(data.summary?.totalImpressions ?? 0),
                color: '#7C3AED',
                bg: '#F5F3FF',
                Icon: Eye,
              },
              {
                label: 'গড় CTR',
                val: `${toBn(data.summary?.avgCtr ?? 0)}%`,
                color: '#0D7C73',
                bg: '#ECFDF8',
                Icon: Percent,
              },
              {
                label: 'গড় গুগল পজিশন',
                val: toBn(data.summary?.avgPosition ?? 0),
                color: '#B45309',
                bg: '#FFFBEB',
                Icon: TrendingUp,
              },
            ].map(({ label, val, color, bg, Icon }) => (
              <div
                key={label}
                style={{
                  background: bg,
                  border: '1px solid #E2E8F0',
                  borderRadius: 14,
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>{label}</div>
                  <div style={{ fontSize: 25, fontWeight: 800, color, marginTop: 3 }}>{val}</div>
                </div>
                <Icon size={22} color={color} style={{ opacity: 0.85 }} />
              </div>
            ))}
          </div>

          {/* Daily Trend Bar Visual */}
          {daily.length > 0 && (
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 14, padding: '14px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                <strong style={{ fontSize: 13.5, color: '#0F2942' }}>
                  দৈনিক ক্লিক ও ইম্প্রেশন ট্রেন্ড ({data.range?.startDate} → {data.range?.endDate})
                </strong>
                <div style={{ display: 'flex', gap: 12, fontSize: 12, fontWeight: 700 }}>
                  <span style={{ color: '#7C3AED' }}>■ ইম্প্রেশন</span>
                  <span style={{ color: '#0D7C73' }}>■ ক্লিক</span>
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 3,
                  height: 110,
                  paddingTop: 8,
                  overflowX: 'auto',
                }}
              >
                {daily.map((d) => {
                  const impH = Math.max(4, Math.round((d.impressions / maxImp) * 96));
                  const clkH = d.clicks > 0 ? Math.max(5, Math.round((d.clicks / maxClk) * 96)) : 0;
                  return (
                    <div
                      key={d.date}
                      title={`${d.date} — ক্লিক: ${d.clicks}, ইম্প্রেশন: ${d.impressions}, CTR: ${d.ctr}%, পজিশন: ${d.position}`}
                      style={{
                        flex: '1 1 8px',
                        minWidth: 6,
                        height: '100%',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                        gap: 1,
                      }}
                    >
                      <div
                        style={{
                          width: '48%',
                          height: `${impH}%`,
                          background: 'rgba(124, 58, 237, 0.35)',
                          borderRadius: '3px 3px 0 0',
                        }}
                      />
                      <div
                        style={{
                          width: '48%',
                          height: `${clkH}%`,
                          background: '#0D7C73',
                          borderRadius: '3px 3px 0 0',
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Device Split */}
          {Array.isArray(data.devices) && data.devices.length > 0 && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {data.devices.map((dev) => {
                const key = String(dev.device || '').toUpperCase();
                const DevIcon = key === 'MOBILE' ? Smartphone : key === 'TABLET' ? Tablet : Monitor;
                const label = key === 'MOBILE' ? 'মোবাইল' : key === 'TABLET' ? 'ট্যাবলেট' : 'ডেস্কটপ';
                return (
                  <div
                    key={key}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 13px',
                      borderRadius: 12,
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: '#0F2942',
                    }}
                  >
                    <DevIcon size={15} color="#0D7C73" />
                    <span>{label}:</span>
                    <span style={{ color: '#0D7C73' }}>{toBn(dev.clicks)} ক্লিক</span>
                    <span style={{ color: '#64748B' }}>({toBn(dev.impressions)} ইম্প্রেশন)</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Top Queries / Top Pages Table */}
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {[
                { id: 'queries', label: `টপ সার্চ কিওয়ার্ড (${toBn(data.queries?.length || 0)})` },
                { id: 'pages', label: `টপ পেজ (${toBn(data.pages?.length || 0)})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 999,
                    border: `1px solid ${activeTab === t.id ? '#0D7C73' : '#CBD5E1'}`,
                    background: activeTab === t.id ? '#0D7C73' : '#FFFFFF',
                    color: activeTab === t.id ? '#FFFFFF' : '#334155',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div style={{ overflowX: 'auto', border: '1px solid #E2E8F0', borderRadius: 12 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', textAlign: 'left' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 700 }}>
                      {activeTab === 'queries' ? 'সার্চ কিওয়ার্ড' : 'পেজ URL'}
                    </th>
                    <th style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right' }}>ক্লিক</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right' }}>ইম্প্রেশন</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right' }}>CTR</th>
                    <th style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right' }}>র‍্যাংক</th>
                  </tr>
                </thead>
                <tbody>
                  {(activeTab === 'queries' ? data.queries || [] : data.pages || []).length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: 20, textAlign: 'center', color: '#64748B' }}>
                        এই সময়কালে কোনো ডেটা পাওয়া যায়নি।
                      </td>
                    </tr>
                  ) : (
                    (activeTab === 'queries' ? data.queries : data.pages).map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '9px 12px', fontWeight: 700, color: '#0F2942', maxWidth: 360, wordBreak: 'break-word' }}>
                          {activeTab === 'queries' ? (
                            row.query
                          ) : (
                            <a
                              href={row.page}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: '#0D7C73', textDecoration: 'none' }}
                            >
                              {shortPath(row.page)}
                            </a>
                          )}
                        </td>
                        <td style={{ padding: '9px 12px', textAlign: 'right', fontWeight: 800, color: '#1D4ED8' }}>
                          {toBn(row.clicks)}
                        </td>
                        <td style={{ padding: '9px 12px', textAlign: 'right', color: '#475569' }}>
                          {toBn(row.impressions)}
                        </td>
                        <td style={{ padding: '9px 12px', textAlign: 'right', color: '#0D7C73', fontWeight: 700 }}>
                          {toBn(row.ctr)}%
                        </td>
                        <td style={{ padding: '9px 12px', textAlign: 'right', fontWeight: 700, color: row.position <= 10 ? '#059669' : '#B45309' }}>
                          #{toBn(row.position)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

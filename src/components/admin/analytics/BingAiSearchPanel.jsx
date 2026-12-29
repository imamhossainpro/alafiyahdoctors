// src/components/admin/analytics/BingAiSearchPanel.jsx
// ==================================================
// 🤖 Live ChatGPT / AI Search Traffic (GA4) + Bing Webmaster & IndexNow Panel
// ==================================================
import { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Globe,
  MousePointerClick,
  Eye,
  Percent,
  Database,
  RefreshCw,
  KeyRound,
  Rocket,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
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

function fmtTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Dhaka',
    });
  } catch {
    return '';
  }
}

export default function BingAiSearchPanel({ hospitalId = 'alafiyah_main' }) {
  const [days, setDays] = useState(28);
  const [bingTab, setBingTab] = useState('queries'); // 'queries' | 'pages'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Bing API Key setup form
  const [showKeyForm, setShowKeyForm] = useState(false);
  const [bingApiKeyInput, setBingApiKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);

  // 1-Click IndexNow Push
  const [pushingIndexNow, setPushingIndexNow] = useState(false);
  const [banner, setBanner] = useState(null); // { type: 'ok' | 'err', text: string }

  const loadData = useCallback(
    async (selectedDays = days) => {
      setLoading(true);
      setError('');
      try {
        const token = await auth.currentUser?.getIdToken?.();
        if (!token) throw new Error('অ্যাডমিন সেশন পাওয়া যায়নি। আবার লগইন করুন।');
        const resp = await fetch('/api/notify-booking', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            action: 'bing_analytics',
            hospitalId,
            days: selectedDays,
          }),
        });
        const json = await resp.json().catch(() => ({}));
        if (!resp.ok || !json?.success) {
          throw new Error(json?.error || 'Bing / AI Search ডেটা লোড করা যায়নি।');
        }
        setData(json);
      } catch (err) {
        setError(err?.message || 'নেটওয়ার্ক ত্রুটি হয়েছে।');
      } finally {
        setLoading(false);
      }
    },
    [days, hospitalId]
  );

  useEffect(() => {
    loadData(days);
  }, [days, loadData]);

  const handleSaveBingKey = async (e) => {
    e.preventDefault();
    if (!bingApiKeyInput.trim()) return;
    setSavingKey(true);
    setBanner(null);
    try {
      const token = await auth.currentUser?.getIdToken?.();
      const resp = await fetch('/api/notify-booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: 'bing_save_key',
          hospitalId,
          bingApiKey: bingApiKeyInput.trim(),
          bingSiteUrl: 'https://doctors.alafiyahhospital.com',
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        setBanner({ type: 'err', text: json?.error || 'Bing API Key সেভ করা যায়নি।' });
        return;
      }
      setBingApiKeyInput('');
      setShowKeyForm(false);
      setBanner({ type: 'ok', text: json.message || '✅ Bing Webmaster API Key যুক্ত হয়েছে!' });
      await loadData(days);
    } catch (err) {
      setBanner({ type: 'err', text: err?.message || 'নেটওয়ার্ক ত্রুটি।' });
    } finally {
      setSavingKey(false);
    }
  };

  const handlePushIndexNow = async () => {
    setPushingIndexNow(true);
    setBanner(null);
    try {
      const token = await auth.currentUser?.getIdToken?.();
      const resp = await fetch('/api/notify-booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: 'indexnow_push',
          hospitalId,
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        setBanner({ type: 'err', text: json?.error || 'IndexNow পুশ ব্যর্থ হয়েছে।' });
        return;
      }
      setBanner({ type: 'ok', text: json.message });
      await loadData(days);
    } catch (err) {
      setBanner({ type: 'err', text: err?.message || 'IndexNow পুশ করা যায়নি।' });
    } finally {
      setPushingIndexNow(false);
    }
  };

  const ai = data?.aiReferrals;
  const bing = data?.bing;
  const hasBing = Boolean(data?.hasBingKey && bing?.configured && !bing?.error);
  const daily = bing?.daily || [];
  const maxImp = Math.max(1, ...daily.map((d) => d.impressions || 0));

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '14px',
        padding: '20px',
        marginTop: '20px',
        boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        <div>
          <h3
            style={{
              margin: 0,
              fontSize: '16.5px',
              fontWeight: '800',
              color: '#0f172a',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Sparkles size={19} color="#0D7C73" />
            ChatGPT / AI Search ও Bing Webmaster পারফরম্যান্স
          </h3>
          <p style={{ margin: '3px 0 0', fontSize: '12.5px', color: '#64748b' }}>
            ChatGPT, Perplexity, Gemini, Claude ও Bing সার্চ থেকে আসা ভিজিটর, কীওয়ার্ড ও IndexNow স্ট্যাটাস
          </p>
        </div>

        <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap', alignItems: 'center' }}>
          {[7, 28, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              style={{
                padding: '5px 11px',
                borderRadius: '8px',
                border: `1.5px solid ${days === d ? '#0D7C73' : '#cbd5e1'}`,
                background: days === d ? '#0D7C73' : '#fff',
                color: days === d ? '#fff' : '#334155',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {toBn(d)} দিন
            </button>
          ))}

          <button
            type="button"
            disabled={pushingIndexNow}
            onClick={handlePushIndexNow}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              border: 'none',
              background: '#0F2942',
              color: '#fff',
              fontSize: '12px',
              fontWeight: '700',
              cursor: pushingIndexNow ? 'wait' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontFamily: 'inherit',
            }}
          >
            {pushingIndexNow ? <Loader2 size={13} className="spin" /> : <Rocket size={13} />}
            {pushingIndexNow ? 'পুশ হচ্ছে...' : 'IndexNow পুশ'}
          </button>

          <button
            type="button"
            onClick={() => setShowKeyForm((p) => !p)}
            style={{
              padding: '6px 11px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              background: '#f8fafc',
              color: '#334155',
              fontSize: '12px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontFamily: 'inherit',
            }}
          >
            <KeyRound size={13} /> {data?.hasBingKey ? 'Bing Key বদলান' : 'Bing Key সেট করুন'}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => loadData(days)}
            style={{
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              background: '#fff',
              color: '#334155',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
            }}
            title="রিফ্রেশ"
          >
            <RefreshCw size={14} className={loading ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          style={{
            padding: '10px 13px',
            borderRadius: '10px',
            marginBottom: '14px',
            background: banner.type === 'ok' ? '#ecfdf5' : '#fef2f2',
            border: `1px solid ${banner.type === 'ok' ? '#a7f3d0' : '#fecaca'}`,
            color: banner.type === 'ok' ? '#065f46' : '#991b1b',
            fontSize: '12.5px',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {banner.type === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{banner.text}</span>
        </div>
      )}

      {error && (
        <div
          style={{
            padding: '10px 13px',
            borderRadius: '10px',
            marginBottom: '14px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            fontSize: '12.5px',
            fontWeight: '700',
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {/* Bing API Key Inline Setup Form */}
      {(showKeyForm || (!loading && data && !data.hasBingKey)) && (
        <form
          onSubmit={handleSaveBingKey}
          style={{
            padding: '14px',
            borderRadius: '12px',
            background: '#f0f9ff',
            border: '1.5px solid #bae6fd',
            marginBottom: '16px',
          }}
        >
          <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0369a1', marginBottom: '4px' }}>
            🔑 Bing Webmaster API Key যুক্ত করুন (মাত্র ১০ সেকেন্ড!)
          </div>
          <div style={{ fontSize: '12px', color: '#334155', marginBottom: '10px', lineHeight: 1.5 }}>
            <a
              href="https://www.bing.com/webmasters"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#0284c7', fontWeight: 700, textDecoration: 'underline' }}
            >
              Bing Webmaster Tools <ExternalLink size={11} style={{ display: 'inline' }} />
            </a>{' '}
            → উপরে ডানপাশে <strong>⚙️ Settings → API Access → API Key</strong> থেকে Key কপি করে নিচে বসিয়ে সেভ করলেই Bing ক্লিক, ইম্প্রেশন ও কীওয়ার্ড এখানে লাইভ দেখাবে!
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input
              type="password"
              value={bingApiKeyInput}
              onChange={(e) => setBingApiKeyInput(e.target.value)}
              placeholder="Bing Webmaster API Key পেস্ট করুন..."
              style={{
                flex: '1 1 260px',
                padding: '8px 11px',
                borderRadius: '8px',
                border: '1.5px solid #7dd3fc',
                fontSize: '13px',
                fontFamily: 'inherit',
                outline: 'none',
              }}
              required
            />
            <button
              type="submit"
              disabled={savingKey}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                background: '#0284c7',
                color: '#fff',
                fontSize: '13px',
                fontWeight: '700',
                cursor: savingKey ? 'wait' : 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {savingKey ? 'যাচাই ও সেভ হচ্ছে...' : '✓ ভেরিফাই ও সেভ করুন'}
            </button>
          </div>
        </form>
      )}

      {/* SECTION 1: 🤖 AI Search & LLM Referrals (Automatic from GA4!) */}
      <div
        style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '14px',
          marginBottom: '16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '10px',
          }}
        >
          <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0F2942' }}>
            🤖 AI Search ও চ্যাটবট রেফারেল ট্রাফিক (গত {toBn(days)} দিন — GA4 লাইভ)
          </div>
          {data?.lastIndexNowPushAt && (
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: '700',
                color: '#0D7C73',
                background: '#f0fdfa',
                border: '1px solid #99f6e4',
                padding: '3px 9px',
                borderRadius: '999px',
              }}
            >
              🚀 IndexNow: {toBn(data.lastIndexNowCount || 288)} পেজ ({fmtTime(data.lastIndexNowPushAt)})
            </span>
          )}
        </div>

        {loading && !data ? (
          <div style={{ padding: '16px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
            লোড হচ্ছে...
          </div>
        ) : ai ? (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: '10px',
                marginBottom: ai.topLandingPages?.length > 0 ? '12px' : 0,
              }}
            >
              {ai.byEngine.map((eng) => (
                <div
                  key={eng.id}
                  style={{
                    background: '#fff',
                    border: '1px solid #e2e8f0',
                    borderTop: `3px solid ${eng.color}`,
                    borderRadius: '10px',
                    padding: '10px 12px',
                  }}
                >
                  <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>
                    {eng.label}
                  </div>
                  <div style={{ fontSize: '20px', fontWeight: '800', color: '#0F2942', marginTop: '3px' }}>
                    {toBn(eng.sessions)}{' '}
                    <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748b' }}>সেশন</span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                    ইউজার: {toBn(eng.users)} • ভিউ: {toBn(eng.views)}
                  </div>
                </div>
              ))}
            </div>

            {ai.topLandingPages?.length > 0 && (
              <div style={{ fontSize: '12px', color: '#334155' }}>
                <div style={{ fontWeight: '700', marginBottom: '6px' }}>
                  🎯 AI Search থেকে রোগীরা যেসব পেজে বেশি ঢুকছেন:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {ai.topLandingPages.map((lp, idx) => (
                    <span
                      key={idx}
                      style={{
                        background: '#fff',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '4px 9px',
                        fontSize: '11.5px',
                        fontWeight: '600',
                      }}
                    >
                      <strong style={{ color: '#0D7C73' }}>{lp.engine}</strong> → {lp.page} ({toBn(lp.sessions)})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div style={{ fontSize: '12.5px', color: '#64748b' }}>
            GA4 কানেক্টেড থাকলে ChatGPT, Perplexity, Bing, Gemini ও Claude থেকে আসা ভিজিটর এখানে অটোমেটিক দেখাবে।
          </div>
        )}
      </div>

      {/* SECTION 2: 🔎 Bing Webmaster Live Stats */}
      {bing?.error && (
        <div
          style={{
            padding: '10px 13px',
            borderRadius: '10px',
            background: '#fffbeb',
            border: '1px solid #fde68a',
            color: '#92400e',
            fontSize: '12.5px',
            fontWeight: '700',
          }}
        >
          ⚠️ {bing.error}
        </div>
      )}

      {hasBing && (
        <div>
          {/* 4 KPI Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '10px',
              marginBottom: '14px',
            }}
          >
            <div style={kpiCard('#eff6ff', '#bfdbfe')}>
              <div style={kpiLabel}><MousePointerClick size={14} color="#0284c7" /> Bing মোট ক্লিক</div>
              <div style={kpiVal('#0369a1')}>{toBn(bing.summary?.totalClicks || 0)}</div>
            </div>
            <div style={kpiCard('#f0fdfa', '#99f6e4')}>
              <div style={kpiLabel}><Eye size={14} color="#0D7C73" /> Bing ইম্প্রেশন</div>
              <div style={kpiVal('#0D7C73')}>{toBn(bing.summary?.totalImpressions || 0)}</div>
            </div>
            <div style={kpiCard('#fefce8', '#fde68a')}>
              <div style={kpiLabel}><Percent size={14} color="#b45309" /> গড় CTR</div>
              <div style={kpiVal('#b45309')}>{toBn(bing.summary?.avgCtr || 0)}%</div>
            </div>
            <div style={kpiCard('#f5f3ff', '#ddd6fe')}>
              <div style={kpiLabel}><Database size={14} color="#6d28d9" /> ইনডেক্সড পেজ</div>
              <div style={kpiVal('#6d28d9')}>{toBn(bing.crawl?.inIndex || 0)}</div>
              {bing.crawl && (
                <div style={{ fontSize: '10.5px', color: '#64748b', marginTop: '2px' }}>
                  ক্রল: {toBn(bing.crawl.crawledPages)} • এরর: {toBn(bing.crawl.crawlErrors)}
                </div>
              )}
            </div>
          </div>

          {/* Daily Trend Mini Bar Chart */}
          {daily.length > 0 && (
            <div
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '12px',
                marginBottom: '14px',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
                📈 Bing ডেইলি ইম্প্রেশন ও ক্লিক ট্রেন্ড
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '72px' }}>
                {daily.map((d) => {
                  const h = Math.max(4, Math.round((d.impressions / maxImp) * 64));
                  return (
                    <div
                      key={d.date}
                      title={`${d.date}: ${d.impressions} ইম্প্রেশন, ${d.clicks} ক্লিক`}
                      style={{
                        flex: 1,
                        height: `${h}px`,
                        background: d.clicks > 0 ? '#0284c7' : '#93c5fd',
                        borderRadius: '3px 3px 0 0',
                        minWidth: '4px',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Queries vs Pages Tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
            <button
              type="button"
              onClick={() => setBingTab('queries')}
              style={subTabBtn(bingTab === 'queries')}
            >
              <Globe size={13} /> টপ Bing কীওয়ার্ড ({toBn(bing.queries?.length || 0)})
            </button>
            <button
              type="button"
              onClick={() => setBingTab('pages')}
              style={subTabBtn(bingTab === 'pages')}
            >
              📄 টপ পেজ ({toBn(bing.pages?.length || 0)})
            </button>
          </div>

          {bingTab === 'queries' && (
            <div style={{ overflowX: 'auto' }}>
              {bing.queries?.length ? (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                      <th style={{ padding: '7px 8px' }}>সার্চ কীওয়ার্ড</th>
                      <th style={{ padding: '7px 8px', textAlign: 'right' }}>ক্লিক</th>
                      <th style={{ padding: '7px 8px', textAlign: 'right' }}>ইম্প্রেশন</th>
                      <th style={{ padding: '7px 8px', textAlign: 'right' }}>CTR</th>
                      <th style={{ padding: '7px 8px', textAlign: 'right' }}>পজিশন</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bing.queries.map((q, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '7px 8px', fontWeight: '700', color: '#0F2942' }}>{q.query}</td>
                        <td style={{ padding: '7px 8px', textAlign: 'right', fontWeight: '700', color: '#0284c7' }}>{toBn(q.clicks)}</td>
                        <td style={{ padding: '7px 8px', textAlign: 'right' }}>{toBn(q.impressions)}</td>
                        <td style={{ padding: '7px 8px', textAlign: 'right' }}>{toBn(q.ctr)}%</td>
                        <td style={{ padding: '7px 8px', textAlign: 'right' }}>{q.position ? toBn(q.position) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ padding: '16px', textAlign: 'center', fontSize: '12.5px', color: '#64748b', background: '#f8fafc', borderRadius: '8px' }}>
                  Bing সদ্য কানেক্ট হয়েছে — ২–৩ দিনের মধ্যে সার্চ কীওয়ার্ড ও ইম্প্রেশন ডেটা এখানে জমা হতে শুরু করবে!
                </div>
              )}
            </div>
          )}

          {bingTab === 'pages' && (
            <div style={{ overflowX: 'auto' }}>
              {bing.pages?.length ? (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                      <th style={{ padding: '7px 8px' }}>পেজ URL</th>
                      <th style={{ padding: '7px 8px', textAlign: 'right' }}>ক্লিক</th>
                      <th style={{ padding: '7px 8px', textAlign: 'right' }}>ইম্প্রেশন</th>
                      <th style={{ padding: '7px 8px', textAlign: 'right' }}>CTR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bing.pages.map((p, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '7px 8px', fontWeight: '600', color: '#0F2942' }}>{shortPath(p.page)}</td>
                        <td style={{ padding: '7px 8px', textAlign: 'right', fontWeight: '700', color: '#0284c7' }}>{toBn(p.clicks)}</td>
                        <td style={{ padding: '7px 8px', textAlign: 'right' }}>{toBn(p.impressions)}</td>
                        <td style={{ padding: '7px 8px', textAlign: 'right' }}>{toBn(p.ctr)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ padding: '16px', textAlign: 'center', fontSize: '12.5px', color: '#64748b', background: '#f8fafc', borderRadius: '8px' }}>
                  নতুন ইনডেক্স হওয়া পেজগুলোর ডেটা ২–৩ দিনের মধ্যে এখানে দেখাবে।
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const kpiCard = (bg, border) => ({
  background: bg,
  border: `1px solid ${border}`,
  borderRadius: '10px',
  padding: '11px 13px',
});

const kpiLabel = {
  fontSize: '11.5px',
  fontWeight: '700',
  color: '#475569',
  display: 'flex',
  alignItems: 'center',
  gap: '5px',
};

const kpiVal = (color) => ({
  fontSize: '21px',
  fontWeight: '800',
  color,
  marginTop: '4px',
});

const subTabBtn = (active) => ({
  padding: '6px 12px',
  borderRadius: '8px',
  border: `1.5px solid ${active ? '#0284c7' : '#cbd5e1'}`,
  background: active ? '#0284c7' : '#fff',
  color: active ? '#fff' : '#334155',
  fontSize: '12px',
  fontWeight: '700',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
  fontFamily: 'inherit',
});

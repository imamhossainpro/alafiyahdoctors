// src/components/admin/analytics/SearchConsolePanel.jsx
// ==================================================
// 🔍 Pro Google Search Console Live SEO Command Center (Admin Analytics)
// ==================================================
// ✅ Period-over-Period Growth Deltas (Clicks, Impressions, CTR, Avg Position)
// ✅ Top 200 Keywords with Linked Page, Search, Filter, Sort & CSV Export
// ✅ Quick Wins & SEO Opportunities (Page 2, Low CTR, Rising & Dropping)
// ✅ Hospital Section Breakdown + Top 100 Pages
// ✅ Countries (BD + Expat), Devices & Google Image Search
// ✅ Live Sitemaps Health + 1-Click Live Google URL Index Inspector
// ==================================================
import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search,
  MousePointerClick,
  Eye,
  Percent,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  ExternalLink,
  Smartphone,
  Monitor,
  Tablet,
  AlertTriangle,
  Copy,
  Check,
  Loader2,
  Download,
  Sparkles,
  Globe,
  FileText,
  Map as MapIcon,
  CheckCircle2,
  XCircle,
  Image as ImageIcon,
  ArrowUpDown,
} from 'lucide-react';
import { auth } from '../../../firebase';

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBn = (n) => String(n ?? '').replace(/\d/g, (d) => BN[Number(d)]);
const DEFAULT_VISIBLE_ROWS = 5;

const TARGET_SEO_KEYWORDS = [
  { keyword: 'চট্টগ্রামে পর্দায় নরমাল ডেলিভারি হাসপাতাল', match: ['নরমাল ডেলিভারি', 'normal delivery', 'porda delivery'], category: 'মাতৃস্বাস্থ্য ও ডেলিভারি', url: 'https://doctors.alafiyahhospital.com/department/gynecology' },
  { keyword: 'মহিলা গাইনি ডাক্তার চট্টগ্রাম', match: ['মহিলা গাইনি', 'গাইনি', 'gynecologist', 'gynae'], category: 'গাইনী বিভাগ', url: 'https://doctors.alafiyahhospital.com/department/gynecology' },
  { keyword: 'আল-আফিয়াহ হসপিটাল বাকলিয়া এক্সেস রোড চট্টগ্রাম', match: ['afiyah', 'afiya', 'আফিয়া', 'আফিয়াহ'], category: 'ব্র্যান্ড ও লোকেশন', url: 'https://doctors.alafiyahhospital.com/' },
  { keyword: 'বাকলিয়া হাসপাতাল ও ডায়াগনস্টিক সেন্টার', match: ['bakalia', 'বাকলিয়া', 'বাকলিয়া'], category: 'লোকাল SEO', url: 'https://doctors.alafiyahhospital.com/chattogram/bakalia' },
  { keyword: 'নবজাতকের এনআইসিইউ চট্টগ্রাম (NICU)', match: ['nicu', 'এনআইসিইউ', 'নবজাতক'], category: 'শিশু ও NICU', url: 'https://doctors.alafiyahhospital.com/department/pediatrics' },
  { keyword: '24/7 emergency hospital Bakalia Chattogram', match: ['emergency', 'ইমার্জেন্সি', 'জরুরি'], category: 'জরুরি বিভাগ', url: 'https://doctors.alafiyahhospital.com/' },
  { keyword: '4D pregnancy USG female sonologist Chattogram', match: ['usg', '4d', 'আল্ট্রাসনো', 'sonologist'], category: 'ডায়াগনস্টিক', url: 'https://doctors.alafiyahhospital.com/diagnostics' },
  { keyword: 'home blood sample collection Chattogram', match: ['home sample', 'হোম স্যাম্পল', 'বাসা থেকে'], category: 'হোম স্যাম্পল', url: 'https://doctors.alafiyahhospital.com/home-sample' },
  { keyword: 'female sunnah hijama center Chattogram', match: ['hijama', 'হিজামা', 'cupping'], category: 'হিজামা ও ফিজিও', url: 'https://doctors.alafiyahhospital.com/physiotherapy-hijama' },
  { keyword: 'pregnancy due date calculator bangla', match: ['pregnancy', 'edd', 'ডেলিভারি ডেট', 'প্রেগন্যান্সি'], category: 'টুল ও ক্যালকুলেটর', url: 'https://doctors.alafiyahhospital.com/pregnancy-calculator' },
  { keyword: 'laparoscopic gallstone surgery Chattogram', match: ['surgery', 'laparoscopic', 'সার্জার', 'পিত্তথলি'], category: 'সার্জারী বিভাগ', url: 'https://doctors.alafiyahhospital.com/department/surgery' },
  { keyword: 'chawkbazar / bahaddarhat / chandgaon hospital', match: ['chawkbazar', 'bahaddarhat', 'chandgaon', 'চকবাজার', 'বহদ্দারহাট', 'চান্দগাঁও'], category: 'এলাকাভিত্তিক SEO', url: 'https://doctors.alafiyahhospital.com/chattogram/chawkbazar' },
];

const COUNTRY_NAMES = {
  BGD: '🇧🇩 বাংলাদেশ',
  SAU: '🇸🇦 সৌদি আরব',
  ARE: '🇦🇪 আরব আমিরাত (UAE)',
  USA: '🇺🇸 যুক্তরাষ্ট্র',
  GBR: '🇬🇧 যুক্তরাজ্য (UK)',
  IND: '🇮🇳 ভারত',
  QAT: '🇶🇦 কাতার',
  OMN: '🇴🇲 ওমান',
  KWT: '🇰🇼 কুয়েত',
  MYS: '🇲🇾 মালয়েশিয়া',
  SGP: '🇸🇬 সিঙ্গাপুর',
  CAN: '🇨🇦 কানাডা',
  AUS: '🇦🇺 অস্ট্রেলিয়া',
  ITA: '🇮🇹 ইতালি',
  BHR: '🇧🇭 বাহরাইন',
};

function shortPath(url = '') {
  try {
    const u = new URL(url);
    return decodeURIComponent(u.pathname || '/');
  } catch {
    return url;
  }
}

function formatIsoBn(iso) {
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

function getRankBadge(pos) {
  if (!pos || pos <= 0) return { label: '—', bg: '#F1F5F9', color: '#64748B' };
  if (pos <= 3) return { label: `🥇 #${toBn(pos)}`, bg: '#FEF3C7', color: '#92400E' };
  if (pos <= 10) return { label: `🟢 #${toBn(pos)}`, bg: '#DCFCE7', color: '#166534' };
  if (pos <= 20) return { label: `🟡 #${toBn(pos)}`, bg: '#FEF9C3', color: '#854D0E' };
  return { label: `#${toBn(pos)}`, bg: '#F1F5F9', color: '#475569' };
}

function DeltaPill({ value, suffix = '%', invertGood = false, labelPrefix = '' }) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return null;
  const num = Number(value);
  if (num === 0) {
    return (
      <span style={{ fontSize: 11, fontWeight: 700, color: '#64748B' }}>
        অপরিবর্তিত
      </span>
    );
  }
  const isGood = invertGood ? num < 0 : num > 0;
  const sign = num > 0 ? '+' : '';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 3,
        fontSize: 11,
        fontWeight: 800,
        padding: '2px 7px',
        borderRadius: 999,
        background: isGood ? '#DCFCE7' : '#FEE2E2',
        color: isGood ? '#166534' : '#991B1B',
        whiteSpace: 'nowrap',
      }}
    >
      {isGood ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
      {labelPrefix}
      {sign}
      {toBn(num)}
      {suffix}
    </span>
  );
}

export default function SearchConsolePanel({ hospitalId = 'alafiyah_main' }) {
  const [days, setDays] = useState(28);
  const [activeTab, setActiveTab] = useState('queries'); // 'queries' | 'opportunities' | 'pages' | 'audience' | 'indexing'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Keyword Table Filters & Sorting
  const [kwSearch, setKwSearch] = useState('');
  const [kwFilter, setKwFilter] = useState('all'); // all | top3 | page1 | page2 | brand | nonbrand
  const [kwSort, setKwSort] = useState({ key: 'clicks', dir: 'desc' });
  const [pageSearch, setPageSearch] = useState('');

  // Expand / Collapse states (max 5 rows shown by default per section)
  const [expandedSections, setExpandedSections] = useState({});
  const isExpanded = (key) => Boolean(expandedSections[key]);
  const toggleSection = (key) =>
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));

  // Live URL Index Inspector
  const [inspectUrl, setInspectUrl] = useState('https://doctors.alafiyahhospital.com/');
  const [inspecting, setInspecting] = useState(false);
  const [inspectResult, setInspectResult] = useState(null);
  const [inspectError, setInspectError] = useState('');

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

  const runUrlInspection = async (targetUrl) => {
    const urlToTest = String(targetUrl ?? inspectUrl).trim();
    if (!urlToTest) return;
    setInspectUrl(urlToTest);
    setActiveTab('indexing');
    setInspecting(true);
    setInspectError('');
    setInspectResult(null);
    try {
      const token = await auth.currentUser?.getIdToken?.();
      if (!token) throw new Error('অ্যাডমিন সেশন পাওয়া যায়নি।');
      const resp = await fetch('/api/notify-booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: 'gsc_inspect_url',
          hospitalId,
          inspectionUrl: urlToTest,
          siteUrl: data?.siteUrl || '',
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        setInspectError(json?.error || 'URL ইনডেক্স স্ট্যাটাস চেক করা যায়নি।');
        return;
      }
      setInspectResult(json);
    } catch (err) {
      setInspectError(err?.message || 'নেটওয়ার্ক ত্রুটি হয়েছে।');
    } finally {
      setInspecting(false);
    }
  };

  const handleCopyEmail = (email) => {
    if (!email) return;
    navigator.clipboard?.writeText(email).then(() => {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    });
  };

  const handleExportCsv = () => {
    const rows = data?.queries || [];
    if (!rows.length) return;
    const headers = ['Keyword', 'Ranking Page', 'Clicks', 'Impressions', 'CTR (%)', 'Avg Position', 'Type', 'Clicks Delta'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csvLines = [
      headers.map(esc).join(','),
      ...rows.map((r) =>
        [
          r.query,
          r.page,
          r.clicks,
          r.impressions,
          r.ctr,
          r.position,
          r.isBrand ? 'Brand' : 'Non-Brand',
          r.clicksDiff,
        ]
          .map(esc)
          .join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `al-afiyah-google-keywords-${days}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleSort = (key) => {
    setKwSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'desc' ? 'asc' : 'desc' }
        : { key, dir: key === 'position' ? 'asc' : 'desc' }
    );
  };

  const filteredQueries = useMemo(() => {
    const list = data?.queries || [];
    const term = kwSearch.trim().toLowerCase();
    const out = list.filter((row) => {
      if (kwFilter === 'top3' && row.position > 3) return false;
      if (kwFilter === 'page1' && (row.position <= 3 || row.position > 10)) return false;
      if (kwFilter === 'page2' && (row.position <= 10 || row.position > 20)) return false;
      if (kwFilter === 'brand' && !row.isBrand) return false;
      if (kwFilter === 'nonbrand' && row.isBrand) return false;
      if (!term) return true;
      return (
        row.query.toLowerCase().includes(term) ||
        shortPath(row.page).toLowerCase().includes(term)
      );
    });
    return [...out].sort((a, b) => {
      const av = Number(a[kwSort.key] ?? 0);
      const bv = Number(b[kwSort.key] ?? 0);
      return kwSort.dir === 'asc' ? av - bv : bv - av;
    });
  }, [data?.queries, kwSearch, kwFilter, kwSort]);

  const filteredPages = useMemo(() => {
    const list = data?.pages || [];
    const term = pageSearch.trim().toLowerCase();
    if (!term) return list;
    return list.filter(
      (p) =>
        shortPath(p.page).toLowerCase().includes(term) ||
        String(p.section || '').toLowerCase().includes(term)
    );
  }, [data?.pages, pageSearch]);

  const targetKeywordStatus = useMemo(() => {
    const liveQueries = data?.queries || [];
    return TARGET_SEO_KEYWORDS.map((target) => {
      const matched = liveQueries.filter((q) => {
        const lower = String(q.query || '').toLowerCase();
        return target.match.some((m) => lower.includes(m.toLowerCase()));
      });
      const totalClicks = matched.reduce((s, r) => s + r.clicks, 0);
      const totalImpressions = matched.reduce((s, r) => s + r.impressions, 0);
      const bestPos =
        matched.length > 0 ? Math.min(...matched.map((r) => r.position || 999)) : null;
      return {
        ...target,
        matchedCount: matched.length,
        topMatchedQuery: matched[0]?.query || '',
        totalClicks,
        totalImpressions,
        bestPos: bestPos && bestPos < 999 ? bestPos : null,
      };
    });
  }, [data?.queries]);

  const rankedTargetCount = targetKeywordStatus.filter((t) => t.matchedCount > 0).length;

  const daily = data?.daily || [];
  const maxImp = Math.max(1, ...daily.map((d) => d.impressions || 0));
  const maxClk = Math.max(1, ...daily.map((d) => d.clicks || 0));

  const buckets = data?.positionBuckets || { top3: 0, page1: 0, page2: 0, beyond: 0 };
  const brand = data?.brandSplit || {
    brandClicks: 0,
    nonBrandClicks: 0,
    brandImpressions: 0,
    nonBrandImpressions: 0,
    brandCount: 0,
    nonBrandCount: 0,
  };
  const totalSplitImp = Math.max(1, brand.brandImpressions + brand.nonBrandImpressions);
  const nonBrandImpPct = Math.round((brand.nonBrandImpressions / totalSplitImp) * 100);
  const brandImpPct = 100 - nonBrandImpPct;

  const opp = data?.opportunities || {
    page2QuickWins: [],
    lowCtrOpportunities: [],
    risingKeywords: [],
    droppingKeywords: [],
  };
  const totalOppCount =
    (opp.page2QuickWins?.length || 0) + (opp.lowCtrOpportunities?.length || 0);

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
              fontSize: 18,
              fontWeight: 800,
              color: '#0F2942',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Search size={19} color="#0D7C73" /> গুগল সার্চ কনসোল (Pro Live SEO Analytics)
          </h3>
          <p style={{ margin: '3px 0 0', fontSize: 12.5, color: '#64748B' }}>
            doctors.alafiyahhospital.com — ২০০+ কীওয়ার্ড, Quick Wins, সেকশন র‍্যাংকিং, দেশ-ডিভাইস, সাইটম্যাপ ও লাইভ ইনডেক্স চেকার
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

          {data?.queries?.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '7px 12px',
                borderRadius: 10,
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#0F2942',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
              title="সব কীওয়ার্ড Excel/CSV ডাউনলোড করুন"
            >
              <Download size={13} /> CSV
            </button>
          )}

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
        <div style={{ textAlign: 'center', padding: '40px 12px', color: '#64748B', fontSize: 14 }}>
          <Loader2 size={26} className="spin" style={{ display: 'inline-block', marginBottom: 8, color: '#0D7C73' }} />
          <div>Google Search Console থেকে প্রো SEO ডেটা লোড হচ্ছে...</div>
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

      {/* Live Pro Data View */}
      {!loading && !error && data && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* 4 KPI Strip with Previous Period Comparison */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: 12 }}>
            {[
              {
                label: 'মোট গুগল ক্লিক',
                val: toBn(data.summary?.totalClicks ?? 0),
                prevLabel: `আগের ${toBn(days)} দিন: ${toBn(data.prevSummary?.totalClicks ?? 0)}`,
                delta: <DeltaPill value={data.deltas?.clicksPct} suffix="%" />,
                color: '#1D4ED8',
                bg: '#EFF6FF',
                Icon: MousePointerClick,
              },
              {
                label: 'মোট ইম্প্রেশন',
                val: toBn(data.summary?.totalImpressions ?? 0),
                prevLabel: `আগের ${toBn(days)} দিন: ${toBn(data.prevSummary?.totalImpressions ?? 0)}`,
                delta: <DeltaPill value={data.deltas?.impressionsPct} suffix="%" />,
                color: '#7C3AED',
                bg: '#F5F3FF',
                Icon: Eye,
              },
              {
                label: 'গড় CTR',
                val: `${toBn(data.summary?.avgCtr ?? 0)}%`,
                prevLabel: `আগের ${toBn(days)} দিন: ${toBn(data.prevSummary?.avgCtr ?? 0)}%`,
                delta: <DeltaPill value={data.deltas?.ctrDiff} suffix="%" />,
                color: '#0D7C73',
                bg: '#ECFDF8',
                Icon: Percent,
              },
              {
                label: 'গড় গুগল পজিশন',
                val: `#${toBn(data.summary?.avgPosition ?? 0)}`,
                prevLabel: `আগের ${toBn(days)} দিন: #${toBn(data.prevSummary?.avgPosition ?? 0)}`,
                delta: <DeltaPill value={data.deltas?.posImproved} suffix=" ধাপ" />,
                color: '#B45309',
                bg: '#FFFBEB',
                Icon: TrendingUp,
              },
            ].map(({ label, val, prevLabel, delta, color, bg, Icon }) => (
              <div
                key={label}
                style={{
                  background: bg,
                  border: '1px solid #E2E8F0',
                  borderRadius: 14,
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>{label}</span>
                  <Icon size={18} color={color} style={{ opacity: 0.85 }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 25, fontWeight: 800, color, lineHeight: 1.1 }}>{val}</span>
                  {delta}
                </div>
                <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>{prevLabel}</div>
              </div>
            ))}
          </div>

          {/* Ranking Distribution + Brand vs Non-Brand Strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
            {/* Rank Buckets */}
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 14, padding: '13px 15px' }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0F2942', marginBottom: 10 }}>
                কীওয়ার্ড র‍্যাংকিং ডিস্ট্রিবিউশন ({toBn(data.queries?.length || 0)}টি কীওয়ার্ড)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {[
                  { id: 'top3', label: '🥇 Top 3', count: buckets.top3, bg: '#FEF3C7', color: '#92400E' },
                  { id: 'page1', label: '🟢 ৪–১০', count: buckets.page1, bg: '#DCFCE7', color: '#166534' },
                  { id: 'page2', label: '🟡 ১১–২০', count: buckets.page2, bg: '#FEF9C3', color: '#854D0E' },
                  { id: 'all', label: '⚪ ২১+', count: buckets.beyond, bg: '#E2E8F0', color: '#475569' },
                ].map((b) => (
                  <button
                    key={b.label}
                    type="button"
                    onClick={() => {
                      setActiveTab('queries');
                      setKwFilter(b.id);
                    }}
                    style={{
                      border: 'none',
                      borderRadius: 10,
                      padding: '8px 6px',
                      background: b.bg,
                      color: b.color,
                      cursor: 'pointer',
                      textAlign: 'center',
                      fontFamily: 'inherit',
                    }}
                    title="ক্লিক করে ফিল্টার করুন"
                  >
                    <div style={{ fontSize: 18, fontWeight: 900, lineHeight: 1.1 }}>{toBn(b.count)}</div>
                    <div style={{ fontSize: 11, fontWeight: 700, marginTop: 2 }}>{b.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Brand vs Non-Brand + Image Search */}
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 14, padding: '13px 15px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, fontWeight: 800, color: '#0F2942' }}>
                <span>নতুন রোগী (Non-Brand) বনাম ব্র্যান্ড সার্চ</span>
                <span style={{ fontSize: 11.5, color: '#0D7C73' }}>
                  নতুন: {toBn(nonBrandImpPct)}% · ব্র্যান্ড: {toBn(brandImpPct)}%
                </span>
              </div>
              <div style={{ height: 10, borderRadius: 999, overflow: 'hidden', display: 'flex', background: '#E2E8F0' }}>
                <div style={{ width: `${nonBrandImpPct}%`, background: '#0D7C73' }} />
                <div style={{ width: `${brandImpPct}%`, background: '#1D4ED8' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 11.5, color: '#475569', fontWeight: 600 }}>
                <span>🟢 নন-ব্র্যান্ড: {toBn(brand.nonBrandClicks)} ক্লিক ({toBn(brand.nonBrandCount)} কীওয়ার্ড)</span>
                <span>🔵 ব্র্যান্ড: {toBn(brand.brandClicks)} ক্লিক ({toBn(brand.brandCount)} কীওয়ার্ড)</span>
              </div>
              {data.imageSummary && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: '#6D28D9', fontWeight: 700, paddingTop: 4, borderTop: '1px dashed #CBD5E1' }}>
                  <ImageIcon size={13} />
                  <span>
                    Google Image Search: {toBn(data.imageSummary.totalClicks)} ক্লিক · {toBn(data.imageSummary.totalImpressions)} ইম্প্রেশন
                  </span>
                </div>
              )}
            </div>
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
                      title={`${d.date} — ক্লিক: ${d.clicks}, ইম্প্রেশন: ${d.impressions}, CTR: ${d.ctr}%, গড় পজিশন: #${d.position}`}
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

          {/* Pro Sub-Navigation Tabs */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', borderBottom: '1px solid #E2E8F0', paddingBottom: 12 }}>
            {[
              { id: 'queries', Icon: Search, label: `কীওয়ার্ড (${toBn(data.queries?.length || 0)})` },
              { id: 'targets', Icon: TrendingUp, label: `টার্গেট SEO (${toBn(rankedTargetCount)}/${toBn(TARGET_SEO_KEYWORDS.length)})` },
              { id: 'opportunities', Icon: Sparkles, label: `Quick Wins ও সুযোগ (${toBn(totalOppCount)})` },
              { id: 'pages', Icon: FileText, label: `পেইজ ও সেকশন (${toBn(data.pages?.length || 0)})` },
              { id: 'audience', Icon: Globe, label: `দেশ ও ডিভাইস (${toBn(data.countries?.length || 0)})` },
              { id: 'indexing', Icon: MapIcon, label: 'সাইটম্যাপ ও ইনডেক্স চেকার' },
            ].map(({ id, Icon, label }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    borderRadius: 999,
                    border: `1px solid ${active ? '#0D7C73' : '#CBD5E1'}`,
                    background: active ? '#0D7C73' : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#334155',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <Icon size={14} />
                  {label}
                </button>
              );
            })}
          </div>

          {/* ===================================================== */}
          {/* TAB 1: TOP 200 KEYWORDS (SEARCH, FILTER, SORT, PAGE)  */}
          {/* ===================================================== */}
          {activeTab === 'queries' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', background: '#F1F5F9', borderRadius: 10, padding: '4px 12px', minWidth: 240, flex: '1 1 240px', maxWidth: 380 }}>
                  <Search size={15} color="#64748B" />
                  <input
                    type="text"
                    value={kwSearch}
                    onChange={(e) => setKwSearch(e.target.value)}
                    placeholder="কীওয়ার্ড বা পেইজ খুঁজুন..."
                    style={{ border: 'none', background: 'transparent', outline: 'none', padding: '7px 8px', fontSize: 13, width: '100%', fontFamily: 'inherit', color: '#0F2942' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {[
                    { id: 'all', label: 'সব' },
                    { id: 'top3', label: '🥇 Top 3' },
                    { id: 'page1', label: '🟢 ৪–১০' },
                    { id: 'page2', label: '🟡 ১১–২০' },
                    { id: 'nonbrand', label: 'নন-ব্র্যান্ড' },
                    { id: 'brand', label: 'ব্র্যান্ড' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setKwFilter(f.id)}
                      style={{
                        padding: '5px 11px',
                        borderRadius: 999,
                        border: `1px solid ${kwFilter === f.id ? '#0F2942' : '#CBD5E1'}`,
                        background: kwFilter === f.id ? '#0F2942' : '#F8FAFC',
                        color: kwFilter === f.id ? '#FFFFFF' : '#334155',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ overflowX: 'auto', border: '1px solid #E2E8F0', borderRadius: 12 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', textAlign: 'left' }}>
                      <th style={{ padding: '10px 12px', fontWeight: 700 }}>কীওয়ার্ড ও র‍্যাংক করা পেইজ</th>
                      {[
                        { key: 'clicks', label: 'ক্লিক' },
                        { key: 'impressions', label: 'ইম্প্রেশন' },
                        { key: 'ctr', label: 'CTR' },
                        { key: 'position', label: 'র‍্যাংক' },
                        { key: 'clicksDiff', label: 'পরিবর্তন' },
                      ].map((col) => (
                        <th
                          key={col.key}
                          onClick={() => toggleSort(col.key)}
                          style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right', cursor: 'pointer', whiteSpace: 'nowrap', userSelect: 'none' }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            {col.label}
                            <ArrowUpDown size={11} color={kwSort.key === col.key ? '#0D7C73' : '#94A3B8'} />
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredQueries.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ padding: 24, textAlign: 'center', color: '#64748B' }}>
                          এই ফিল্টারে কোনো কীওয়ার্ড পাওয়া যায়নি।
                        </td>
                      </tr>
                    ) : (
                      (isExpanded('queries')
                        ? filteredQueries
                        : filteredQueries.slice(0, DEFAULT_VISIBLE_ROWS)
                      ).map((row, i) => {
                        const badge = getRankBadge(row.position);
                        return (
                          <tr key={`${row.query}-${i}`} style={{ borderBottom: '1px solid #F1F5F9' }}>
                            <td style={{ padding: '9px 12px', maxWidth: 370 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                <span style={{ fontWeight: 700, color: '#0F2942', wordBreak: 'break-word' }}>{row.query}</span>
                                {row.isNew && (
                                  <span style={{ fontSize: 10, fontWeight: 800, padding: '1px 6px', borderRadius: 99, background: '#DBEAFE', color: '#1D4ED8' }}>
                                    NEW
                                  </span>
                                )}
                                {row.isBrand && (
                                  <span style={{ fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 99, background: '#F1F5F9', color: '#475569' }}>
                                    Brand
                                  </span>
                                )}
                              </div>
                              {row.page && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
                                  <a
                                    href={row.page}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ fontSize: 11.5, color: '#0D7C73', textDecoration: 'none', wordBreak: 'break-all' }}
                                  >
                                    {shortPath(row.page)}
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => runUrlInspection(row.page)}
                                    style={{
                                      border: 'none',
                                      background: 'transparent',
                                      color: '#64748B',
                                      fontSize: 11,
                                      fontWeight: 700,
                                      cursor: 'pointer',
                                      padding: 0,
                                      textDecoration: 'underline',
                                      fontFamily: 'inherit',
                                    }}
                                  >
                                    ইনডেক্স চেক
                                  </button>
                                </div>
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
                            <td style={{ padding: '9px 12px', textAlign: 'right' }}>
                              <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 999, fontSize: 11.5, fontWeight: 800, background: badge.bg, color: badge.color, whiteSpace: 'nowrap' }}>
                                {badge.label}
                              </span>
                            </td>
                            <td style={{ padding: '9px 12px', textAlign: 'right' }}>
                              <DeltaPill value={row.clicksDiff} suffix="" />
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {filteredQueries.length > DEFAULT_VISIBLE_ROWS && (
                <div style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => toggleSection('queries')}
                    style={{
                      padding: '8px 18px',
                      borderRadius: 999,
                      border: '1px solid #0D7C73',
                      background: isExpanded('queries') ? '#F8FAFC' : '#ECFDF8',
                      color: '#0D7C73',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {isExpanded('queries')
                      ? 'কম দেখান (সর্বোচ্চ ৫ টি)'
                      : `বিস্তারিত দেখান (আরও ${toBn(filteredQueries.length - DEFAULT_VISIBLE_ROWS)} টি কীওয়ার্ড)`}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ===================================================== */}
          {/* TAB 1B: CONFIGURED TARGET SEO KEYWORDS VS LIVE GOOGLE */}
          {/* ===================================================== */}
          {activeTab === 'targets' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ padding: '11px 14px', borderRadius: 12, background: '#F0FDFA', border: '1px solid #99F6E4', fontSize: 12.5, color: '#0F2942', lineHeight: 1.6 }}>
                <strong>কেন সব টার্গেট কীওয়ার্ড সাথে সাথে গুগল সার্চ কনসোলে দেখায় না?</strong> সাইটে কীওয়ার্ড যোগ করার পর গুগল প্রথমে পেইজটি <strong>ইনডেক্স</strong> করে এবং বাস্তব ইউজার ওই শব্দে সার্চ করলে তবেই এখানে ক্লিক/ইম্প্রেশন দেখায়। নিচে আপনার সেট করা মূল কীওয়ার্ডগুলোর বর্তমান অবস্থা দেখুন:
              </div>

              <div style={{ overflowX: 'auto', border: '1px solid #E2E8F0', borderRadius: 12 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', textAlign: 'left' }}>
                      <th style={{ padding: '10px 12px' }}>টার্গেট SEO কীওয়ার্ড</th>
                      <th style={{ padding: '10px 12px' }}>ক্যাটাগরি</th>
                      <th style={{ padding: '10px 12px' }}>গুগল স্ট্যাটাস</th>
                      <th style={{ padding: '10px 12px', textAlign: 'right' }}>ক্লিক / ইম্প্রেশন</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center' }}>ইনডেক্স চেক</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(isExpanded('targets')
                      ? targetKeywordStatus
                      : targetKeywordStatus.slice(0, DEFAULT_VISIBLE_ROWS)
                    ).map((item) => {
                      const ranked = item.matchedCount > 0;
                      const badge = item.bestPos ? getRankBadge(item.bestPos) : null;
                      return (
                        <tr key={item.keyword} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '9px 12px', fontWeight: 700, color: '#0F2942' }}>
                            <div>{item.keyword}</div>
                            {item.topMatchedQuery && (
                              <div style={{ fontSize: 11, color: '#0D7C73', marginTop: 2 }}>
                                ম্যাচড সার্চ: “{item.topMatchedQuery}”
                              </div>
                            )}
                          </td>
                          <td style={{ padding: '9px 12px', fontSize: 12, color: '#475569', whiteSpace: 'nowrap' }}>
                            {item.category}
                          </td>
                          <td style={{ padding: '9px 12px', whiteSpace: 'nowrap' }}>
                            {ranked ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 9px', borderRadius: 99, fontSize: 11.5, fontWeight: 800, background: badge?.bg || '#DCFCE7', color: badge?.color || '#166534' }}>
                                ✓ র‍্যাংকড {badge ? badge.label : ''}
                              </span>
                            ) : (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 9px', borderRadius: 99, fontSize: 11.5, fontWeight: 700, background: '#FEF3C7', color: '#92400E' }}>
                                ⏳ ইম্প্রেশন অপেক্ষায়
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '9px 12px', textAlign: 'right', fontSize: 12.5, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>
                            {ranked ? `${toBn(item.totalClicks)} / ${toBn(item.totalImpressions)}` : '—'}
                          </td>
                          <td style={{ padding: '9px 12px', textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() => runUrlInspection(item.url)}
                              style={{
                                border: '1px solid #CBD5E1',
                                background: '#F8FAFC',
                                color: '#0F2942',
                                borderRadius: 7,
                                padding: '4px 9px',
                                fontSize: 11.5,
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontFamily: 'inherit',
                              }}
                            >
                              চেক করুন
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {targetKeywordStatus.length > DEFAULT_VISIBLE_ROWS && (
                <div style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => toggleSection('targets')}
                    style={{
                      padding: '8px 18px',
                      borderRadius: 999,
                      border: '1px solid #0D7C73',
                      background: isExpanded('targets') ? '#F8FAFC' : '#ECFDF8',
                      color: '#0D7C73',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {isExpanded('targets')
                      ? 'কম দেখান (সর্বোচ্চ ৫ টি)'
                      : `বিস্তারিত দেখান (আরও ${toBn(targetKeywordStatus.length - DEFAULT_VISIBLE_ROWS)} টি টার্গেট কীওয়ার্ড)`}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ===================================================== */}
          {/* TAB 2: QUICK WINS, LOW CTR, RISING & DROPPING         */}
          {/* ===================================================== */}
          {activeTab === 'opportunities' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14 }}>
              {/* Page 2 Quick Wins */}
              <div style={{ border: '1px solid #FDE68A', background: '#FFFBEB', borderRadius: 14, padding: '14px 16px' }}>
                <div style={{ fontWeight: 800, fontSize: 14, color: '#92400E', marginBottom: 4 }}>
                  🎯 ২য় পেইজের Quick Wins (পজিশন ৮–২২)
                </div>
                <p style={{ margin: '0 0 10px', fontSize: 12, color: '#78350F' }}>
                  এই কীওয়ার্ডগুলোতে একটু কনটেন্ট বা ব্লগ অপ্টিমাইজ করলেই দ্রুত গুগলের ১ম পেইজে উঠবে:
                </p>
                {opp.page2QuickWins.length === 0 ? (
                  <div style={{ fontSize: 12.5, color: '#78350F' }}>এখনো কোনো Page 2 Quick Win ডেটা নেই।</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {(isExpanded('page2')
                      ? opp.page2QuickWins
                      : opp.page2QuickWins.slice(0, DEFAULT_VISIBLE_ROWS)
                    ).map((q, idx) => (
                      <div key={idx} style={{ background: '#FFFFFF', border: '1px solid #FDE68A', borderRadius: 10, padding: '8px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#0F2942', wordBreak: 'break-word' }}>{q.query}</div>
                          {q.page && <div style={{ fontSize: 11, color: '#0D7C73' }}>{shortPath(q.page)}</div>}
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0, fontSize: 11.5 }}>
                          <div style={{ fontWeight: 800, color: '#B45309' }}>#{toBn(q.position)}</div>
                          <div style={{ color: '#64748B' }}>{toBn(q.impressions)} ইম্প্রেশন</div>
                        </div>
                      </div>
                    ))}
                    {opp.page2QuickWins.length > DEFAULT_VISIBLE_ROWS && (
                      <button
                        type="button"
                        onClick={() => toggleSection('page2')}
                        style={{ marginTop: 4, border: '1px solid #F59E0B', background: '#FFFFFF', color: '#92400E', borderRadius: 8, padding: '6px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                      >
                        {isExpanded('page2') ? 'কম দেখান (৫ টি)' : `বিস্তারিত দেখান (আরও ${toBn(opp.page2QuickWins.length - DEFAULT_VISIBLE_ROWS)} টি)`}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Low CTR High Impression */}
              <div style={{ border: '1px solid #BFDBFE', background: '#EFF6FF', borderRadius: 14, padding: '14px 16px' }}>
                <div style={{ fontWeight: 800, fontSize: 14, color: '#1E40AF', marginBottom: 4 }}>
                  🧲 বেশি ইম্প্রেশন কিন্তু কম CTR (&lt; ৩.৫%)
                </div>
                <p style={{ margin: '0 0 10px', fontSize: 12, color: '#1E3A8A' }}>
                  গুগলে মানুষ এগুলো দেখছে কিন্তু ক্লিক কম করছে — টাইটেল ও মেটা ডেসক্রিপশন আরও আকর্ষণীয় করুন:
                </p>
                {opp.lowCtrOpportunities.length === 0 ? (
                  <div style={{ fontSize: 12.5, color: '#1E3A8A' }}>সব টপ কীওয়ার্ডের CTR ভালো আছে।</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {(isExpanded('lowctr')
                      ? opp.lowCtrOpportunities
                      : opp.lowCtrOpportunities.slice(0, DEFAULT_VISIBLE_ROWS)
                    ).map((q, idx) => (
                      <div key={idx} style={{ background: '#FFFFFF', border: '1px solid #BFDBFE', borderRadius: 10, padding: '8px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#0F2942', wordBreak: 'break-word' }}>{q.query}</div>
                          {q.page && <div style={{ fontSize: 11, color: '#0D7C73' }}>{shortPath(q.page)}</div>}
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0, fontSize: 11.5 }}>
                          <div style={{ fontWeight: 800, color: '#1D4ED8' }}>CTR {toBn(q.ctr)}%</div>
                          <div style={{ color: '#64748B' }}>{toBn(q.impressions)} ইম্প্রেশন · #{toBn(q.position)}</div>
                        </div>
                      </div>
                    ))}
                    {opp.lowCtrOpportunities.length > DEFAULT_VISIBLE_ROWS && (
                      <button
                        type="button"
                        onClick={() => toggleSection('lowctr')}
                        style={{ marginTop: 4, border: '1px solid #3B82F6', background: '#FFFFFF', color: '#1E40AF', borderRadius: 8, padding: '6px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                      >
                        {isExpanded('lowctr') ? 'কম দেখান (৫ টি)' : `বিস্তারিত দেখান (আরও ${toBn(opp.lowCtrOpportunities.length - DEFAULT_VISIBLE_ROWS)} টি)`}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Rising Keywords */}
              <div style={{ border: '1px solid #BBF7D0', background: '#F0FDF4', borderRadius: 14, padding: '14px 16px' }}>
                <div style={{ fontWeight: 800, fontSize: 14, color: '#166534', marginBottom: 8 }}>
                  🚀 দ্রুত উপরে উঠছে (Rising Keywords)
                </div>
                {opp.risingKeywords.length === 0 ? (
                  <div style={{ fontSize: 12.5, color: '#166534' }}>আগের পিরিয়ডের তুলনায় রাইজিং ডেটা এখনো তৈরি হয়নি।</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {(isExpanded('rising')
                      ? opp.risingKeywords
                      : opp.risingKeywords.slice(0, DEFAULT_VISIBLE_ROWS)
                    ).map((q, idx) => (
                      <div key={idx} style={{ background: '#FFFFFF', border: '1px solid #BBF7D0', borderRadius: 9, padding: '7px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0F2942' }}>{q.query}</span>
                        <span style={{ fontSize: 11.5, fontWeight: 800, color: '#15803D', whiteSpace: 'nowrap' }}>
                          +{toBn(q.clicksDiff)} ক্লিক {q.posDiff > 0 ? `(↑${toBn(q.posDiff)})` : ''}
                        </span>
                      </div>
                    ))}
                    {opp.risingKeywords.length > DEFAULT_VISIBLE_ROWS && (
                      <button
                        type="button"
                        onClick={() => toggleSection('rising')}
                        style={{ marginTop: 4, border: '1px solid #22C55E', background: '#FFFFFF', color: '#166534', borderRadius: 8, padding: '6px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                      >
                        {isExpanded('rising') ? 'কম দেখান (৫ টি)' : `বিস্তারিত দেখান (আরও ${toBn(opp.risingKeywords.length - DEFAULT_VISIBLE_ROWS)} টি)`}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Dropping Keywords */}
              <div style={{ border: '1px solid #FECACA', background: '#FEF2F2', borderRadius: 14, padding: '14px 16px' }}>
                <div style={{ fontWeight: 800, fontSize: 14, color: '#991B1B', marginBottom: 8 }}>
                  📉 র‍্যাংক/ক্লিক কমেছে (নজর দিন)
                </div>
                {opp.droppingKeywords.length === 0 ? (
                  <div style={{ fontSize: 12.5, color: '#991B1B' }}>দারুণ! কোনো বড় ড্রপিং কীওয়ার্ড নেই।</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {(isExpanded('dropping')
                      ? opp.droppingKeywords
                      : opp.droppingKeywords.slice(0, DEFAULT_VISIBLE_ROWS)
                    ).map((q, idx) => (
                      <div key={idx} style={{ background: '#FFFFFF', border: '1px solid #FECACA', borderRadius: 9, padding: '7px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0F2942' }}>{q.query}</span>
                        <span style={{ fontSize: 11.5, fontWeight: 800, color: '#B91C1C', whiteSpace: 'nowrap' }}>
                          {toBn(q.clicksDiff)} ক্লিক {q.posDiff < 0 ? `(↓${toBn(Math.abs(q.posDiff))})` : ''}
                        </span>
                      </div>
                    ))}
                    {opp.droppingKeywords.length > DEFAULT_VISIBLE_ROWS && (
                      <button
                        type="button"
                        onClick={() => toggleSection('dropping')}
                        style={{ marginTop: 4, border: '1px solid #EF4444', background: '#FFFFFF', color: '#991B1B', borderRadius: 8, padding: '6px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                      >
                        {isExpanded('dropping') ? 'কম দেখান (৫ টি)' : `বিস্তারিত দেখান (আরও ${toBn(opp.droppingKeywords.length - DEFAULT_VISIBLE_ROWS)} টি)`}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================================================== */}
          {/* TAB 3: HOSPITAL SECTIONS + TOP 100 PAGES              */}
          {/* ===================================================== */}
          {activeTab === 'pages' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Hospital Section Cards */}
              {Array.isArray(data.sections) && data.sections.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: 10 }}>
                  {data.sections.map((sec) => (
                    <div key={sec.key} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: '12px 14px' }}>
                      <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0F2942' }}>{sec.label}</div>
                      <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{toBn(sec.pagesCount)}টি র‍্যাংকড পেইজ</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 8 }}>
                        <span style={{ fontSize: 18, fontWeight: 800, color: '#0D7C73' }}>{toBn(sec.clicks)} ক্লিক</span>
                        <span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>#{toBn(sec.avgPosition)}</span>
                      </div>
                      <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                        {toBn(sec.impressions)} ইম্প্রেশন · CTR {toBn(sec.ctr)}%
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Page Search */}
              <div style={{ display: 'flex', alignItems: 'center', background: '#F1F5F9', borderRadius: 10, padding: '4px 12px', maxWidth: 380 }}>
                <Search size={15} color="#64748B" />
                <input
                  type="text"
                  value={pageSearch}
                  onChange={(e) => setPageSearch(e.target.value)}
                  placeholder="পেইজ URL বা সেকশন খুঁজুন..."
                  style={{ border: 'none', background: 'transparent', outline: 'none', padding: '7px 8px', fontSize: 13, width: '100%', fontFamily: 'inherit', color: '#0F2942' }}
                />
              </div>

              <div style={{ overflowX: 'auto', border: '1px solid #E2E8F0', borderRadius: 12 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569', textAlign: 'left' }}>
                      <th style={{ padding: '10px 12px' }}>পেইজ URL</th>
                      <th style={{ padding: '10px 12px' }}>সেকশন</th>
                      <th style={{ padding: '10px 12px', textAlign: 'right' }}>ক্লিক</th>
                      <th style={{ padding: '10px 12px', textAlign: 'right' }}>ইম্প্রেশন</th>
                      <th style={{ padding: '10px 12px', textAlign: 'right' }}>CTR</th>
                      <th style={{ padding: '10px 12px', textAlign: 'right' }}>র‍্যাংক</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center' }}>ইনডেক্স</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(isExpanded('pages')
                      ? filteredPages
                      : filteredPages.slice(0, DEFAULT_VISIBLE_ROWS)
                    ).map((row, i) => {
                      const badge = getRankBadge(row.position);
                      return (
                        <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '9px 12px', fontWeight: 700, maxWidth: 320, wordBreak: 'break-all' }}>
                            <a href={row.page} target="_blank" rel="noreferrer" style={{ color: '#0D7C73', textDecoration: 'none' }}>
                              {shortPath(row.page)}
                            </a>
                          </td>
                          <td style={{ padding: '9px 12px', fontSize: 12, color: '#475569', whiteSpace: 'nowrap' }}>{row.section}</td>
                          <td style={{ padding: '9px 12px', textAlign: 'right', fontWeight: 800, color: '#1D4ED8' }}>{toBn(row.clicks)}</td>
                          <td style={{ padding: '9px 12px', textAlign: 'right', color: '#475569' }}>{toBn(row.impressions)}</td>
                          <td style={{ padding: '9px 12px', textAlign: 'right', color: '#0D7C73', fontWeight: 700 }}>{toBn(row.ctr)}%</td>
                          <td style={{ padding: '9px 12px', textAlign: 'right' }}>
                            <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 11.5, fontWeight: 800, background: badge.bg, color: badge.color }}>
                              {badge.label}
                            </span>
                          </td>
                          <td style={{ padding: '9px 12px', textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() => runUrlInspection(row.page)}
                              style={{
                                border: '1px solid #CBD5E1',
                                background: '#F8FAFC',
                                color: '#0F2942',
                                borderRadius: 7,
                                padding: '4px 9px',
                                fontSize: 11.5,
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontFamily: 'inherit',
                              }}
                            >
                              চেক করুন
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredPages.length > DEFAULT_VISIBLE_ROWS && (
                <div style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => toggleSection('pages')}
                    style={{
                      padding: '8px 18px',
                      borderRadius: 999,
                      border: '1px solid #0D7C73',
                      background: isExpanded('pages') ? '#F8FAFC' : '#ECFDF8',
                      color: '#0D7C73',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {isExpanded('pages')
                      ? 'কম দেখান (সর্বোচ্চ ৫ টি)'
                      : `বিস্তারিত দেখান (আরও ${toBn(filteredPages.length - DEFAULT_VISIBLE_ROWS)} টি পেইজ)`}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ===================================================== */}
          {/* TAB 4: COUNTRIES, DEVICES & SEARCH APPEARANCE         */}
          {/* ===================================================== */}
          {activeTab === 'audience' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14 }}>
              {/* Countries Table */}
              <div style={{ border: '1px solid #E2E8F0', borderRadius: 14, overflow: 'hidden' }}>
                <div style={{ padding: '12px 14px', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontWeight: 800, fontSize: 13.5, color: '#0F2942' }}>
                  🌍 দেশ-ভিত্তিক ভিজিটর (বাংলাদেশ ও প্রবাসী)
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left', fontSize: 12 }}>
                      <th style={{ padding: '8px 12px' }}>দেশ</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>ক্লিক</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>ইম্প্রেশন</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>পজিশন</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.countries || []).length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ padding: 18, textAlign: 'center', color: '#64748B' }}>কোনো দেশের ডেটা নেই।</td>
                      </tr>
                    ) : (
                      (isExpanded('countries')
                        ? data.countries
                        : data.countries.slice(0, DEFAULT_VISIBLE_ROWS)
                      ).map((c) => (
                        <tr key={c.country} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '8px 12px', fontWeight: 700, color: '#0F2942' }}>
                            {COUNTRY_NAMES[c.country] || c.country}
                          </td>
                          <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 800, color: '#1D4ED8' }}>{toBn(c.clicks)}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'right', color: '#475569' }}>{toBn(c.impressions)}</td>
                          <td style={{ padding: '8px 12px', textAlign: 'right', color: '#0D7C73', fontWeight: 700 }}>#{toBn(c.position)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                {(data.countries || []).length > DEFAULT_VISIBLE_ROWS && (
                  <div style={{ padding: '10px 12px', textAlign: 'center', borderTop: '1px solid #F1F5F9' }}>
                    <button
                      type="button"
                      onClick={() => toggleSection('countries')}
                      style={{
                        border: '1px solid #0D7C73',
                        background: '#ECFDF8',
                        color: '#0D7C73',
                        borderRadius: 999,
                        padding: '5px 14px',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {isExpanded('countries')
                        ? 'কম দেখান (সর্বোচ্চ ৫ টি)'
                        : `বিস্তারিত দেখান (আরও ${toBn(data.countries.length - DEFAULT_VISIBLE_ROWS)} টি দেশ)`}
                    </button>
                  </div>
                )}
              </div>

              {/* Devices + Rich Results */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ border: '1px solid #E2E8F0', borderRadius: 14, padding: '14px 16px', background: '#F8FAFC' }}>
                  <div style={{ fontWeight: 800, fontSize: 13.5, color: '#0F2942', marginBottom: 10 }}>
                    📱 ডিভাইস অনুযায়ী পারফরম্যান্স
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(data.devices || []).map((dev) => {
                      const key = String(dev.device || '').toUpperCase();
                      const DevIcon = key === 'MOBILE' ? Smartphone : key === 'TABLET' ? Tablet : Monitor;
                      const label = key === 'MOBILE' ? 'মোবাইল' : key === 'TABLET' ? 'ট্যাবলেট' : 'ডেস্কটপ';
                      return (
                        <div key={key} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 10, padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 700, color: '#0F2942', fontSize: 13 }}>
                            <DevIcon size={16} color="#0D7C73" /> {label}
                          </span>
                          <span style={{ fontSize: 12.5, fontWeight: 700, color: '#334155' }}>
                            <strong style={{ color: '#0D7C73' }}>{toBn(dev.clicks)}</strong> ক্লিক · {toBn(dev.impressions)} ইম্প্রেশন · #{toBn(dev.position)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {Array.isArray(data.searchAppearances) && data.searchAppearances.length > 0 && (
                  <div style={{ border: '1px solid #E2E8F0', borderRadius: 14, padding: '14px 16px', background: '#FFFFFF' }}>
                    <div style={{ fontWeight: 800, fontSize: 13.5, color: '#0F2942', marginBottom: 8 }}>
                      ✨ রিচ রেজাল্ট ও সার্চ অ্যাপিয়ারেন্স
                    </div>
                    {data.searchAppearances.map((a) => (
                      <div key={a.type} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #F1F5F9', fontSize: 12.5 }}>
                        <span style={{ fontWeight: 700, color: '#334155' }}>{a.type}</span>
                        <span style={{ color: '#0D7C73', fontWeight: 700 }}>{toBn(a.clicks)} ক্লিক ({toBn(a.impressions)} ইম্প্রেশন)</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================================================== */}
          {/* TAB 5: SITEMAPS HEALTH + LIVE URL INDEX INSPECTOR     */}
          {/* ===================================================== */}
          {activeTab === 'indexing' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Live URL Index Checker */}
              <div style={{ background: '#F0FDFA', border: '1.5px solid #99F6E4', borderRadius: 14, padding: '16px 18px' }}>
                <div style={{ fontWeight: 800, fontSize: 14.5, color: '#0F2942', marginBottom: 4 }}>
                  🔎 লাইভ Google URL ইনডেক্স চেকার
                </div>
                <p style={{ margin: '0 0 12px', fontSize: 12.5, color: '#475569' }}>
                  আপনার সাইটের যেকোনো পেইজ বা ব্লগ লিংক দিয়ে ১ ক্লিকে দেখুন গুগলে ইনডেক্স হয়েছে কি না ও শেষ কবে Googlebot ক্রল করেছে:
                </p>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    value={inspectUrl}
                    onChange={(e) => setInspectUrl(e.target.value)}
                    placeholder="https://doctors.alafiyahhospital.com/..."
                    style={{
                      flex: '1 1 280px',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: 13,
                      color: '#0F2942',
                      fontFamily: 'inherit',
                      outline: 'none',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => runUrlInspection(inspectUrl)}
                    disabled={inspecting}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '10px 18px',
                      borderRadius: 10,
                      border: 'none',
                      background: '#0D7C73',
                      color: '#FFFFFF',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: inspecting ? 'wait' : 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {inspecting ? <Loader2 size={15} className="spin" /> : <Search size={15} />}
                    {inspecting ? 'চেক হচ্ছে...' : 'ইনডেক্স চেক করুন'}
                  </button>
                </div>

                {/* Quick Preset URLs */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                  {[
                    { label: 'হোমপেইজ', path: 'https://doctors.alafiyahhospital.com/' },
                    { label: 'ডাক্তার তালিকা', path: 'https://doctors.alafiyahhospital.com/doctors' },
                    { label: 'ল্যাব টেস্ট', path: 'https://doctors.alafiyahhospital.com/tests' },
                    { label: 'স্বাস্থ্য ব্লগ', path: 'https://doctors.alafiyahhospital.com/health-tips' },
                    { label: 'প্রেগন্যান্সি ক্যালকুলেটর', path: 'https://doctors.alafiyahhospital.com/pregnancy-calculator' },
                  ].map((q) => (
                    <button
                      key={q.path}
                      type="button"
                      onClick={() => runUrlInspection(q.path)}
                      style={{
                        border: '1px solid #99F6E4',
                        background: '#FFFFFF',
                        color: '#0F766E',
                        borderRadius: 999,
                        padding: '4px 10px',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>

                {inspectError && (
                  <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 10, background: '#FEF2F2', border: '1px solid #FECACA', color: '#991B1B', fontSize: 12.5, fontWeight: 700 }}>
                    ⚠️ {inspectError}
                  </div>
                )}

                {inspectResult?.result && (() => {
                  const r = inspectResult.result;
                  const isPass = r.verdict === 'PASS';
                  return (
                    <div style={{ marginTop: 12, padding: '14px 16px', borderRadius: 12, background: '#FFFFFF', border: `1.5px solid ${isPass ? '#86EFAC' : '#FDBA74'}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 14, fontWeight: 800, color: isPass ? '#166534' : '#9A3412' }}>
                          {isPass ? <CheckCircle2 size={18} color="#16A34A" /> : <XCircle size={18} color="#EA580C" />}
                          {isPass ? 'গুগলে ইনডেক্স করা আছে! (Indexed)' : 'এখনো গুগলে ইনডেক্স হয়নি'}
                        </span>
                        {r.inspectionResultLink && (
                          <a href={r.inspectionResultLink} target="_blank" rel="noreferrer" style={{ fontSize: 12, fontWeight: 700, color: '#0D7C73', textDecoration: 'none' }}>
                            GSC-তে দেখুন ↗
                          </a>
                        )}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, fontSize: 12.5 }}>
                        <div><span style={{ color: '#64748B' }}>কভারেজ স্ট্যাটাস:</span><br /><strong style={{ color: '#0F2942' }}>{r.coverageState || '—'}</strong></div>
                        <div><span style={{ color: '#64748B' }}>শেষ Googlebot ক্রল:</span><br /><strong style={{ color: '#0F2942' }}>{formatIsoBn(r.lastCrawlTime)}</strong></div>
                        <div><span style={{ color: '#64748B' }}>ক্রলার:</span><br /><strong style={{ color: '#0F2942' }}>{r.crawledAs || '—'} · {r.pageFetchState || '—'}</strong></div>
                        <div><span style={{ color: '#64748B' }}>Robots.txt:</span><br /><strong style={{ color: '#0F2942' }}>{r.robotsTxtState || '—'}</strong></div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Sitemaps Status */}
              <div style={{ border: '1px solid #E2E8F0', borderRadius: 14, overflow: 'hidden' }}>
                <div style={{ padding: '12px 14px', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontWeight: 800, fontSize: 13.5, color: '#0F2942' }}>
                  🗺️ জমা দেওয়া Sitemaps স্ট্যাটাস ({toBn(data.sitemaps?.length || 0)})
                </div>
                {(data.sitemaps || []).length === 0 ? (
                  <div style={{ padding: 18, fontSize: 13, color: '#64748B' }}>কোনো সাইটম্যাপ ডেটা পাওয়া যায়নি।</div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left', fontSize: 12 }}>
                          <th style={{ padding: '9px 12px' }}>Sitemap URL</th>
                          <th style={{ padding: '9px 12px', textAlign: 'right' }}>জমা (Submitted)</th>
                          <th style={{ padding: '9px 12px', textAlign: 'right' }}>এরর / ওয়ার্নিং</th>
                          <th style={{ padding: '9px 12px' }}>শেষ Google ক্রল</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.sitemaps.map((sm) => (
                          <tr key={sm.path} style={{ borderBottom: '1px solid #F1F5F9' }}>
                            <td style={{ padding: '9px 12px', fontWeight: 700, color: '#0D7C73' }}>
                              <a href={sm.path} target="_blank" rel="noreferrer" style={{ color: '#0D7C73', textDecoration: 'none' }}>
                                {sm.path}
                              </a>
                            </td>
                            <td style={{ padding: '9px 12px', textAlign: 'right', fontWeight: 800, color: '#0F2942' }}>
                              {toBn(sm.submitted)}
                            </td>
                            <td style={{ padding: '9px 12px', textAlign: 'right' }}>
                              <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 11.5, fontWeight: 700, background: sm.errors > 0 ? '#FEE2E2' : '#DCFCE7', color: sm.errors > 0 ? '#991B1B' : '#166534' }}>
                                {sm.errors > 0 ? `${toBn(sm.errors)} এরর` : '✓ কোনো এরর নেই'}
                              </span>
                            </td>
                            <td style={{ padding: '9px 12px', fontSize: 12, color: '#475569' }}>
                              {formatIsoBn(sm.lastDownloaded)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

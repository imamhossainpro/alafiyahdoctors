// src/components/admin/analytics/HeatmapClarityPanel.jsx
// ==================================================
// 🔥 Built-in Live Visual Heatmap + Microsoft Clarity Insights Panel
// ==================================================
// ✅ Zero-config visual click & scroll heatmap directly inside Admin Dashboard
// ✅ Same-origin live page preview with synchronized HTML5 thermal canvas overlay
// ✅ Mobile (390px) & Desktop (1200px) viewport modes + Scroll Fold Overlay
// ✅ Top clicked buttons/elements + Dead Click detection
// ✅ Optional Microsoft Clarity Data Export API (3-hour Firestore cache) + 1-click Clarity links
// ==================================================
import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Flame,
  MousePointerClick,
  Smartphone,
  Monitor,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Loader2,
  KeyRound,
  Eye,
  Layers,
  ArrowDownToLine,
  Sparkles,
  AlertTriangle,
  Clock,
  Activity,
} from 'lucide-react';
import { auth } from '../../../firebase';

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBn = (n) => String(n ?? '').replace(/\d/g, (d) => BN[Number(d)]);

const CLARITY_PROJECT_ID = '102nxvkxsom';
const DEFAULT_PUBLIC_PATHS = [
  '/',
  '/booking',
  '/all-doctors',
  '/services',
  '/diagnostics',
  '/tests',
  '/pregnancy-calculator',
];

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

function fmtSeconds(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  if (s >= 60) {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${toBn(m)}মি ${toBn(rem)}সে`;
  }
  return `${toBn(s)} সেকেন্ড`;
}

// Build 256-entry thermal RGBA color ramp (transparent -> blue -> cyan -> green -> yellow -> red)
function buildColorPalette() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0.0, 'rgba(0, 0, 255, 0)');
  grad.addColorStop(0.22, 'rgba(37, 99, 235, 0.72)');
  grad.addColorStop(0.45, 'rgba(6, 182, 212, 0.82)');
  grad.addColorStop(0.65, 'rgba(34, 197, 94, 0.88)');
  grad.addColorStop(0.82, 'rgba(250, 204, 21, 0.94)');
  grad.addColorStop(1.0, 'rgba(239, 68, 68, 1)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 1);
  return ctx.getImageData(0, 0, 256, 1).data;
}

// Render thermal heatmap onto canvas from 50x100 normalized click grid
function renderThermalHeatmap(canvas, gridObj, width, height, intensity = 0.75) {
  if (!canvas || width <= 0 || height <= 0) return;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);

  const entries = Object.entries(gridObj || {});
  if (entries.length === 0) return;

  let maxCount = 0;
  const points = [];
  for (const [key, rawCount] of entries) {
    const count = Number(rawCount) || 0;
    if (count <= 0) continue;
    const parts = key.split('_');
    const gx = Number(parts[0]);
    const gy = Number(parts[1]);
    if (Number.isNaN(gx) || Number.isNaN(gy)) continue;
    if (count > maxCount) maxCount = count;
    points.push({
      x: ((gx + 0.5) / 50) * width,
      y: ((gy + 0.5) / 100) * height,
      count,
    });
  }
  if (points.length === 0 || maxCount <= 0) return;

  // Step 1: Draw grayscale alpha intensity map
  const radius = Math.max(22, Math.min(46, Math.round(width * 0.055)));
  for (const pt of points) {
    const weight = Math.max(0.18, Math.min(1, Math.pow(pt.count / maxCount, 0.65)));
    const alpha = Math.min(1, weight * (0.45 + intensity * 0.55));
    const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, radius);
    grad.addColorStop(0, `rgba(0, 0, 0, ${alpha})`);
    grad.addColorStop(0.55, `rgba(0, 0, 0, ${alpha * 0.45})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Step 2: Colorize alpha channel using thermal palette
  const palette = buildColorPalette();
  const img = ctx.getImageData(0, 0, width, height);
  const pixels = img.data;
  const maxOpacity = Math.min(0.92, Math.max(0.25, intensity));
  for (let i = 3; i < pixels.length; i += 4) {
    const a = pixels[i];
    if (a < 8) {
      pixels[i] = 0;
      continue;
    }
    const pIdx = a * 4;
    pixels[i - 3] = palette[pIdx];
    pixels[i - 2] = palette[pIdx + 1];
    pixels[i - 1] = palette[pIdx + 2];
    pixels[i] = Math.round(Math.min(255, a * maxOpacity * 1.15));
  }
  ctx.putImageData(img, 0, 0);
}

export default function HeatmapClarityPanel({ hospitalId = 'alafiyah_main' }) {
  const [days, setDays] = useState(14);
  const [activeTab, setActiveTab] = useState('visual'); // 'visual' | 'elements' | 'clarity'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Visual Heatmap Viewer states
  const [selectedPath, setSelectedPath] = useState('/');
  const [deviceView, setDeviceView] = useState('mobile'); // 'mobile' | 'desktop'
  const [overlayMode, setOverlayMode] = useState('clicks'); // 'clicks' | 'scroll'
  const [intensity, setIntensity] = useState(0.8);
  const [showLivePreview, setShowLivePreview] = useState(true);
  const [iframeMeta, setIframeMeta] = useState({ key: '', height: 0, loaded: false });
  const canvasRef = useRef(null);
  const iframeRef = useRef(null);

  // Clarity API states
  const [clarityData, setClarityData] = useState(null);
  const [clarityCachedAt, setClarityCachedAt] = useState(null);
  const [hasClarityToken, setHasClarityToken] = useState(false);
  const [clarityLoading, setClarityLoading] = useState(false);
  const [showClarityForm, setShowClarityForm] = useState(false);
  const [clarityTokenInput, setClarityTokenInput] = useState('');
  const [savingToken, setSavingToken] = useState(false);
  const [banner, setBanner] = useState(null);

  const fetchHeatmapPayload = useCallback(
    async (selectedDays) => {
      const token = await auth.currentUser?.getIdToken?.();
      if (!token) throw new Error('অ্যাডমিন সেশন পাওয়া যায়নি। আবার লগইন করুন।');

      const resp = await fetch('/api/notify-booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: 'heatmap_analytics',
          hospitalId,
          days: selectedDays,
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        throw new Error(json?.error || 'হিটম্যাপ ডেটা লোড করা যায়নি।');
      }
      return json;
    },
    [hospitalId]
  );

  const applyHeatmapPayload = useCallback((json) => {
    setData(json);
    setHasClarityToken(Boolean(json?.clarity?.hasToken));
    if (json?.clarity?.cachedData) {
      setClarityData(json.clarity.cachedData);
      setClarityCachedAt(json.clarity.cachedAt || null);
    }
    if (Array.isArray(json.pages) && json.pages.length > 0) {
      setSelectedPath((prev) => {
        const exists = json.pages.some((p) => p.path === prev);
        return exists ? prev : json.pages[0].path;
      });
    }
  }, []);

  const loadHeatmapData = useCallback(
    async (selectedDays = days) => {
      setLoading(true);
      setError('');
      try {
        const json = await fetchHeatmapPayload(selectedDays);
        applyHeatmapPayload(json);
      } catch (err) {
        setError(err?.message || 'নেটওয়ার্ক ত্রুটি হয়েছে।');
      } finally {
        setLoading(false);
      }
    },
    [days, fetchHeatmapPayload, applyHeatmapPayload]
  );

  useEffect(() => {
    let cancelled = false;
    fetchHeatmapPayload(days)
      .then((json) => {
        if (cancelled) return;
        setError('');
        applyHeatmapPayload(json);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || 'নেটওয়ার্ক ত্রুটি হয়েছে।');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [days, fetchHeatmapPayload, applyHeatmapPayload]);

  const refreshClarityInsights = async (forceRefresh = false) => {
    setClarityLoading(true);
    setBanner(null);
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
          action: 'clarity_analytics',
          hospitalId,
          forceRefresh,
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        throw new Error(json?.error || 'Clarity ডেটা আনা যায়নি।');
      }
      setHasClarityToken(Boolean(json.hasToken));
      if (json.data) {
        setClarityData(json.data);
        setClarityCachedAt(json.cachedAt || null);
      }
      if (json.warning) {
        setBanner({ type: 'warn', text: json.warning });
      } else if (forceRefresh) {
        setBanner({ type: 'ok', text: '✅ Microsoft Clarity লাইভ ইনসাইটস আপডেট হয়েছে!' });
      }
    } catch (err) {
      setBanner({ type: 'err', text: err?.message || 'Clarity রিফ্রেশ ব্যর্থ হয়েছে।' });
    } finally {
      setClarityLoading(false);
    }
  };

  const handleSaveClarityToken = async (e) => {
    e.preventDefault();
    if (!clarityTokenInput.trim()) return;
    setSavingToken(true);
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
          action: 'clarity_save_token',
          hospitalId,
          clarityApiToken: clarityTokenInput.trim(),
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        throw new Error(json?.error || 'Clarity API Token সেভ করা যায়নি।');
      }
      setHasClarityToken(true);
      setClarityData(json.data || null);
      setClarityCachedAt(json.cachedAt || null);
      setClarityTokenInput('');
      setShowClarityForm(false);
      setBanner({ type: 'ok', text: json.message || '✅ Clarity API কানেক্ট হয়েছে!' });
    } catch (err) {
      setBanner({ type: 'err', text: err?.message || 'Token যাচাই করা যায়নি।' });
    } finally {
      setSavingToken(false);
    }
  };

  const trackedPages = useMemo(() => data?.pages || [], [data]);
  const selectedPageData = useMemo(
    () => trackedPages.find((p) => p.path === selectedPath) || null,
    [trackedPages, selectedPath]
  );

  // Build dropdown options (tracked pages + default key public pages)
  const pageOptions = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const p of trackedPages) {
      seen.add(p.path);
      list.push({ path: p.path, clicks: p.clicks?.total || 0, visits: p.visits?.total || 0 });
    }
    for (const fallback of DEFAULT_PUBLIC_PATHS) {
      if (!seen.has(fallback)) {
        list.push({ path: fallback, clicks: 0, visits: 0 });
      }
    }
    return list;
  }, [trackedPages]);

  const activeGrid = useMemo(() => {
    if (!selectedPageData?.grid) return {};
    return deviceView === 'desktop' ? selectedPageData.grid.d || {} : selectedPageData.grid.m || {};
  }, [selectedPageData, deviceView]);

  const activeClickCount = useMemo(() => {
    return Object.values(activeGrid).reduce((sum, v) => sum + (Number(v) || 0), 0);
  }, [activeGrid]);

  // Viewport geometry for the live heatmap frame
  const iframeKey = `${selectedPath}::${deviceView}`;
  const measuredIframeHeight = iframeMeta.key === iframeKey ? iframeMeta.height : 0;
  const iframeLoaded = iframeMeta.key === iframeKey && iframeMeta.loaded;
  const isDesktopPreview = deviceView === 'desktop';
  const viewportWidth = isDesktopPreview ? 1160 : 390;
  const fallbackDocH = isDesktopPreview
    ? selectedPageData?.avgDocH?.desktop || 2200
    : selectedPageData?.avgDocH?.mobile || 2600;
  const stageHeight = Math.min(6000, Math.max(900, measuredIframeHeight || fallbackDocH));

  // Sync iframe document scrollHeight (same-origin)
  const syncIframeHeight = useCallback(
    (targetKey) => {
      try {
        const doc = iframeRef.current?.contentDocument;
        if (!doc) return;
        const h = Math.max(
          doc.documentElement?.scrollHeight || 0,
          doc.body?.scrollHeight || 0
        );
        if (h > 400) {
          setIframeMeta({ key: targetKey, height: Math.min(6000, h), loaded: true });
        }
      } catch {
        // Cross-origin fallback uses avgDocH
      }
    },
    []
  );

  const handleIframeLoad = () => {
    const currentKey = iframeKey;
    setIframeMeta((prev) => ({
      key: currentKey,
      height: prev.key === currentKey ? prev.height : 0,
      loaded: true,
    }));
    syncIframeHeight(currentKey);
    window.setTimeout(() => syncIframeHeight(currentKey), 900);
    window.setTimeout(() => syncIframeHeight(currentKey), 2200);
  };

  // Redraw canvas whenever grid, geometry, mode, or intensity changes
  useEffect(() => {
    if (activeTab !== 'visual' || overlayMode !== 'clicks') return;
    renderThermalHeatmap(canvasRef.current, activeGrid, viewportWidth, stageHeight, intensity);
  }, [activeTab, overlayMode, activeGrid, viewportWidth, stageHeight, intensity, iframeLoaded]);

  const summary = data?.summary || {};
  const previewUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const sep = selectedPath.includes('?') ? '&' : '?';
    return `${window.location.origin}${selectedPath}${sep}heatmap_preview=1`;
  }, [selectedPath]);

  const pageVisits = selectedPageData?.visits?.total || 0;
  const scrollMetrics = useMemo(() => {
    const sc = selectedPageData?.scroll || {};
    const denom = Math.max(1, pageVisits);
    return [
      { key: 's25', label: '২৫% স্ক্রল (প্রথম ফোল্ডের নিচে)', count: sc.s25 || 0, pct: pageVisits > 0 ? Math.min(100, Math.round(((sc.s25 || 0) / denom) * 100)) : 0, color: '#0284c7' },
      { key: 's50', label: '৫০% স্ক্রল (পেজের মাঝামাঝি)', count: sc.s50 || 0, pct: pageVisits > 0 ? Math.min(100, Math.round(((sc.s50 || 0) / denom) * 100)) : 0, color: '#0d9488' },
      { key: 's75', label: '৭৫% স্ক্রল (গভীরভাবে পড়েছে)', count: sc.s75 || 0, pct: pageVisits > 0 ? Math.min(100, Math.round(((sc.s75 || 0) / denom) * 100)) : 0, color: '#d97706' },
      { key: 's90', label: '৯০%+ স্ক্রল (একদম নিচ পর্যন্ত)', count: sc.s90 || 0, pct: pageVisits > 0 ? Math.min(100, Math.round(((sc.s90 || 0) / denom) * 100)) : 0, color: '#dc2626' },
    ];
  }, [selectedPageData, pageVisits]);

  // Styles
  const card = {
    background: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    padding: '20px',
    marginTop: '20px',
    boxShadow: '0 2px 10px rgba(15,23,42,0.04)',
  };

  const pillBtn = (active) => ({
    padding: '6px 12px',
    borderRadius: '999px',
    border: active ? '1px solid #ea580c' : '1px solid #e2e8f0',
    background: active ? '#fff7ed' : '#fff',
    color: active ? '#c2410c' : '#475569',
    fontSize: '12px',
    fontWeight: 700,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
  });

  const subTabBtn = (active) => ({
    padding: '8px 14px',
    borderRadius: '10px',
    border: active ? '1px solid #1c5fa8' : '1px solid #e2e8f0',
    background: active ? '#eff6ff' : '#f8fafc',
    color: active ? '#1d4ed8' : '#475569',
    fontSize: '12.5px',
    fontWeight: 700,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
  });

  const kpiBox = {
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '12px 14px',
  };

  return (
    <section style={card}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <Flame size={20} color="#ea580c" />
            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>
              লাইভ ভিজ্যুয়াল হিটম্যাপ ও Microsoft Clarity
            </h3>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                background: '#dcfce7',
                color: '#166534',
                padding: '2px 8px',
                borderRadius: '999px',
              }}
            >
              ● সক্রিয়
            </span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: '#64748b' }}>
            ভিজিটররা আপনার ওয়েবসাইটের কোথায় ক্লিক করছে, কতদূর স্ক্রল করছে ও কোন বাটনে বেশি রেসপন্স আসছে — সরাসরি এখানেই দেখুন।
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {[7, 14, 30].map((d) => (
            <button key={d} type="button" onClick={() => setDays(d)} style={pillBtn(days === d)}>
              {toBn(d)} দিন
            </button>
          ))}

          <a
            href={`https://clarity.microsoft.com/projects/view/${CLARITY_PROJECT_ID}/dashboard`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '6px 12px',
              borderRadius: '999px',
              border: '1px solid #bfdbfe',
              background: '#eff6ff',
              color: '#1d4ed8',
              fontSize: '12px',
              fontWeight: 700,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            Clarity ড্যাশবোর্ড <ExternalLink size={12} />
          </a>

          <button
            type="button"
            onClick={() => loadHeatmapData(days)}
            disabled={loading}
            style={{
              padding: '6px 12px',
              borderRadius: '999px',
              border: '1px solid #cbd5e1',
              background: '#fff',
              color: '#0f172a',
              fontSize: '12px',
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            {loading ? <Loader2 size={13} className="spin" /> : <RefreshCw size={13} />}
            রিফ্রেশ
          </button>
        </div>
      </div>

      {/* Error / Status Banner */}
      {error && (
        <div
          style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            borderRadius: '10px',
            padding: '10px 14px',
            marginBottom: '14px',
            fontSize: '12.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <AlertCircle size={15} /> {error}
        </div>
      )}

      {banner && (
        <div
          style={{
            background: banner.type === 'ok' ? '#f0fdf4' : banner.type === 'warn' ? '#fffbeb' : '#fef2f2',
            border: `1px solid ${banner.type === 'ok' ? '#bbf7d0' : banner.type === 'warn' ? '#fde68a' : '#fecaca'}`,
            color: banner.type === 'ok' ? '#166534' : banner.type === 'warn' ? '#92400e' : '#991b1b',
            borderRadius: '10px',
            padding: '10px 14px',
            marginBottom: '14px',
            fontSize: '12.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {banner.type === 'ok' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
          {banner.text}
        </div>
      )}

      {/* Top KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        <div style={kpiBox}>
          <div style={{ fontSize: '11.5px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Eye size={13} color="#0284c7" /> ট্র্যাকড ভিজিট ({toBn(days)} দিন)
          </div>
          <div style={{ fontSize: '22px', fontWeight: 800, color: '#0369a1', marginTop: '4px' }}>
            {toBn(summary.totalVisits || 0)}
          </div>
          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
            📱 {toBn(summary.mobileVisits || 0)} • 🖥️ {toBn(summary.desktopVisits || 0)}
          </div>
        </div>

        <div style={kpiBox}>
          <div style={{ fontSize: '11.5px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <MousePointerClick size={13} color="#ea580c" /> মোট ক্লিক রেকর্ড
          </div>
          <div style={{ fontSize: '22px', fontWeight: 800, color: '#c2410c', marginTop: '4px' }}>
            {toBn(summary.totalClicks || 0)}
          </div>
          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
            ট্র্যাকড পেজ: {toBn(summary.trackedPages || 0)}টি
          </div>
        </div>

        <div style={kpiBox}>
          <div style={{ fontSize: '11.5px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <ArrowDownToLine size={13} color="#0d9488" /> ৫০%+ স্ক্রল রিচ
          </div>
          <div style={{ fontSize: '22px', fontWeight: 800, color: '#0f766e', marginTop: '4px' }}>
            {toBn(summary.avgScroll50Pct || 0)}%
          </div>
          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
            অর্ধেকের বেশি পেজ পড়েছে
          </div>
        </div>

        <div style={kpiBox}>
          <div style={{ fontSize: '11.5px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <AlertTriangle size={13} color="#d97706" /> ডেড ক্লিক (অকার্যকর)
          </div>
          <div style={{ fontSize: '22px', fontWeight: 800, color: '#b45309', marginTop: '4px' }}>
            {toBn(summary.totalDeadClicks || 0)}
          </div>
          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
            বাটন ছাড়া জায়গায় ক্লিক
          </div>
        </div>
      </div>

      {/* Main Sub-Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <button type="button" onClick={() => setActiveTab('visual')} style={subTabBtn(activeTab === 'visual')}>
          <Flame size={14} /> ভিজ্যুয়াল হিটম্যাপ
        </button>
        <button type="button" onClick={() => setActiveTab('elements')} style={subTabBtn(activeTab === 'elements')}>
          <MousePointerClick size={14} /> টপ ক্লিকড বাটন ও স্ক্রল
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('clarity');
            if (hasClarityToken && !clarityData && !clarityLoading) {
              refreshClarityInsights(false);
            }
          }}
          style={subTabBtn(activeTab === 'clarity')}
        >
          <Sparkles size={14} /> Microsoft Clarity রিপোর্ট
        </button>
      </div>

      {/* ================================================= */}
      {/* TAB 1: LIVE VISUAL HEATMAP OVERLAY                */}
      {/* ================================================= */}
      {activeTab === 'visual' && (
        <div>
          {/* Toolbar */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '12px',
              marginBottom: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <label style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>পেজ:</label>
              <select
                value={selectedPath}
                onChange={(e) => setSelectedPath(e.target.value)}
                style={{
                  padding: '6px 10px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#fff',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: '#0f172a',
                  maxWidth: '280px',
                }}
              >
                {pageOptions.map((opt) => (
                  <option key={opt.path} value={opt.path}>
                    {opt.path} ({toBn(opt.clicks)} ক্লিক • {toBn(opt.visits)} ভিজিট)
                  </option>
                ))}
              </select>

              <div style={{ display: 'inline-flex', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => setDeviceView('mobile')}
                  style={pillBtn(deviceView === 'mobile')}
                >
                  <Smartphone size={13} /> মোবাইল ({toBn(selectedPageData?.clicks?.mobile || 0)})
                </button>
                <button
                  type="button"
                  onClick={() => setDeviceView('desktop')}
                  style={pillBtn(deviceView === 'desktop')}
                >
                  <Monitor size={13} /> ডেস্কটপ ({toBn(selectedPageData?.clicks?.desktop || 0)})
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'inline-flex', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => setOverlayMode('clicks')}
                  style={pillBtn(overlayMode === 'clicks')}
                >
                  <Flame size={13} /> ক্লিক ম্যাপ
                </button>
                <button
                  type="button"
                  onClick={() => setOverlayMode('scroll')}
                  style={pillBtn(overlayMode === 'scroll')}
                >
                  <Layers size={13} /> স্ক্রল ম্যাপ
                </button>
              </div>

              {overlayMode === 'clicks' && (
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '11.5px',
                    color: '#475569',
                    fontWeight: 600,
                  }}
                >
                  গাঢ়ত্ব:
                  <input
                    type="range"
                    min="0.3"
                    max="1"
                    step="0.05"
                    value={intensity}
                    onChange={(e) => setIntensity(Number(e.target.value))}
                    style={{ width: '76px', accentColor: '#ea580c' }}
                  />
                </label>
              )}

              <button
                type="button"
                onClick={() => setShowLivePreview((v) => !v)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#fff',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  color: '#334155',
                  cursor: 'pointer',
                }}
              >
                {showLivePreview ? 'পেজ প্রিভিউ লুকান' : 'লাইভ পেজ দেখান'}
              </button>
            </div>
          </div>

          {/* Info Strip & Color Legend */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '10px',
              fontSize: '12px',
              color: '#475569',
            }}
          >
            <div>
              <strong>{selectedPath}</strong> — এই ভিউয়ে মোট{' '}
              <strong style={{ color: '#c2410c' }}>{toBn(activeClickCount)}</strong>টি ক্লিক ও{' '}
              <strong style={{ color: '#0369a1' }}>{toBn(pageVisits)}</strong>টি ভিজিট।
              {activeClickCount === 0 && (
                <span style={{ color: '#b45309', marginLeft: '6px' }}>
                  (নতুন ডিপ্লয়ের পর ভিজিটররা এই পেজে ক্লিক করলেই রঙিন হটস্পট দেখা যাবে)
                </span>
              )}
            </div>

            {overlayMode === 'clicks' && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px' }}>
                <span>কম</span>
                <div
                  style={{
                    width: '110px',
                    height: '10px',
                    borderRadius: '999px',
                    background: 'linear-gradient(90deg, #2563eb, #06b6d4, #22c55e, #facc15, #ef4444)',
                  }}
                />
                <span>বেশি হটস্পট</span>
              </div>
            )}
          </div>

          {/* Interactive Scrollable Heatmap Stage */}
          <div
            style={{
              background: '#0f172a',
              borderRadius: '14px',
              padding: isDesktopPreview ? '12px' : '16px 10px',
              border: '1px solid #1e293b',
              overflowX: 'auto',
            }}
          >
            <div
              style={{
                width: `${viewportWidth}px`,
                maxHeight: '640px',
                overflowY: 'auto',
                margin: '0 auto',
                borderRadius: isDesktopPreview ? '10px' : '24px',
                border: isDesktopPreview ? '2px solid #334155' : '6px solid #334155',
                background: '#ffffff',
                position: 'relative',
                boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  width: `${viewportWidth}px`,
                  height: `${stageHeight}px`,
                  background: showLivePreview ? '#fff' : '#f1f5f9',
                }}
              >
                {/* Live Same-Origin Page Preview */}
                {showLivePreview && previewUrl && (
                  <iframe
                    ref={iframeRef}
                    title={`Heatmap Preview ${selectedPath}`}
                    src={previewUrl}
                    onLoad={handleIframeLoad}
                    scrolling="no"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: `${viewportWidth}px`,
                      height: `${stageHeight}px`,
                      border: 'none',
                      pointerEvents: 'none',
                      display: 'block',
                      opacity: overlayMode === 'scroll' ? 0.85 : 0.96,
                    }}
                  />
                )}

                {/* Thermal Click Heatmap Canvas Overlay */}
                {overlayMode === 'clicks' && (
                  <canvas
                    ref={canvasRef}
                    width={viewportWidth}
                    height={stageHeight}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: `${viewportWidth}px`,
                      height: `${stageHeight}px`,
                      pointerEvents: 'none',
                      zIndex: 5,
                    }}
                  />
                )}

                {/* Scroll Depth Fold Overlay */}
                {overlayMode === 'scroll' && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      pointerEvents: 'none',
                      zIndex: 6,
                    }}
                  >
                    {[
                      { top: '0%', height: '25%', bg: 'rgba(220, 38, 38, 0.22)', label: '০% – ২৫% (উপরের অংশ)', pct: 100 },
                      { top: '25%', height: '25%', bg: 'rgba(245, 158, 11, 0.22)', label: '২৫% – ৫০% স্ক্রল', pct: scrollMetrics[0].pct },
                      { top: '50%', height: '25%', bg: 'rgba(13, 148, 136, 0.22)', label: '৫০% – ৭৫% স্ক্রল', pct: scrollMetrics[1].pct },
                      { top: '75%', height: '15%', bg: 'rgba(37, 99, 235, 0.24)', label: '৭৫% – ৯০% স্ক্রল', pct: scrollMetrics[2].pct },
                      { top: '90%', height: '10%', bg: 'rgba(30, 41, 59, 0.34)', label: '৯০%+ (ফুটার)', pct: scrollMetrics[3].pct },
                    ].map((band) => (
                      <div
                        key={band.label}
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          top: band.top,
                          height: band.height,
                          background: band.bg,
                          borderTop: '2px dashed rgba(15, 23, 42, 0.65)',
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          padding: '8px 12px',
                        }}
                      >
                        <span
                          style={{
                            background: 'rgba(15, 23, 42, 0.86)',
                            color: '#fff',
                            fontSize: '12px',
                            fontWeight: 700,
                            padding: '4px 10px',
                            borderRadius: '999px',
                          }}
                        >
                          {band.label} — {toBn(band.pct)}% ইউজার এখানে পৌঁছেছে
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div
              style={{
                textAlign: 'center',
                fontSize: '11px',
                color: '#94a3b8',
                marginTop: '8px',
              }}
            >
              ↑ ফ্রেমের ভেতরে নিচে স্ক্রল করে পুরো পেজের হিটম্যাপ ও স্ক্রল ডেপথ দেখুন
            </div>
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* TAB 2: TOP CLICKED ELEMENTS & SCROLL FUNNEL       */}
      {/* ================================================= */}
      {activeTab === 'elements' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Page selector bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155' }}>পেজ সিলেক্ট করুন:</span>
            <select
              value={selectedPath}
              onChange={(e) => setSelectedPath(e.target.value)}
              style={{
                padding: '6px 10px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: '#fff',
                fontSize: '12.5px',
                fontWeight: 600,
              }}
            >
              {pageOptions.map((opt) => (
                <option key={opt.path} value={opt.path}>
                  {opt.path} ({toBn(opt.clicks)} ক্লিক)
                </option>
              ))}
            </select>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
              gap: '16px',
            }}
          >
            {/* Scroll Depth Funnel */}
            <div style={kpiBox}>
              <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>
                📉 স্ক্রল ডেপথ ফানেল ({selectedPath})
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {scrollMetrics.map((m) => (
                  <div key={m.key}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '12px',
                        marginBottom: '4px',
                        color: '#334155',
                      }}
                    >
                      <span>{m.label}</span>
                      <strong>
                        {toBn(m.pct)}% ({toBn(m.count)} ভিজিট)
                      </strong>
                    </div>
                    <div
                      style={{
                        height: '9px',
                        background: '#e2e8f0',
                        borderRadius: '999px',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${m.pct}%`,
                          height: '100%',
                          background: m.color,
                          borderRadius: '999px',
                          transition: 'width 0.4s ease',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Clicked Elements */}
            <div style={kpiBox}>
              <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>
                🖱️ সবচেয়ে বেশি ক্লিক হওয়া বাটন ও অংশ ({selectedPath})
              </h4>
              {selectedPageData?.elements?.length ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto' }}>
                  {selectedPageData.elements.map((el, idx) => (
                    <div
                      key={`${el.tag}-${el.label}-${idx}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 10px',
                        background: '#fff',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            color: '#0f172a',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          title={el.label}
                        >
                          {toBn(idx + 1)}. {el.label}
                        </div>
                        <div style={{ fontSize: '10.5px', color: '#64748b', marginTop: '2px' }}>
                          &lt;{el.tag}&gt;
                          {el.deadCount > 0 && (
                            <span style={{ color: '#b45309', marginLeft: '6px', fontWeight: 700 }}>
                              ⚠️ ডেড ক্লিক: {toBn(el.deadCount)}
                            </span>
                          )}
                        </div>
                      </div>
                      <span
                        style={{
                          background: '#fff7ed',
                          color: '#c2410c',
                          fontWeight: 800,
                          padding: '3px 9px',
                          borderRadius: '999px',
                          fontSize: '12px',
                          flexShrink: 0,
                        }}
                      >
                        {toBn(el.count)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
                  এই পেজে এখনো ক্লিক ডেটা জমা হয়নি। ভিজিটররা বাটনে ক্লিক করলেই তালিকা এখানে চলে আসবে।
                </p>
              )}
            </div>
          </div>

          {/* All Tracked Pages Table */}
          <div style={kpiBox}>
            <h4 style={{ margin: '0 0 10px', fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>
              📄 সকল ট্র্যাকড পেজ (ক্লিক করলে হিটম্যাপ খুলবে)
            </h4>
            {trackedPages.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #cbd5e1', color: '#475569', textAlign: 'left' }}>
                      <th style={{ padding: '8px' }}>পেজ URL</th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>ভিজিট</th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>মোট ক্লিক</th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>মোবাইল / ডেস্কটপ ক্লিক</th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>৫০%+ স্ক্রল</th>
                      <th style={{ padding: '8px', textAlign: 'right' }}>হিটম্যাপ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trackedPages.map((p) => {
                      const s50Pct = p.visits?.total
                        ? Math.min(100, Math.round(((p.scroll?.s50 || 0) / p.visits.total) * 100))
                        : 0;
                      return (
                        <tr key={p.path} style={{ borderBottom: '1px solid #e2e8f0' }}>
                          <td style={{ padding: '8px', fontWeight: 700, color: '#0f172a' }}>{p.path}</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>{toBn(p.visits?.total || 0)}</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 700, color: '#c2410c' }}>
                            {toBn(p.clicks?.total || 0)}
                          </td>
                          <td style={{ padding: '8px', textAlign: 'right', color: '#64748b' }}>
                            📱 {toBn(p.clicks?.mobile || 0)} / 🖥️ {toBn(p.clicks?.desktop || 0)}
                          </td>
                          <td style={{ padding: '8px', textAlign: 'right', color: '#0f766e', fontWeight: 700 }}>
                            {toBn(s50Pct)}%
                          </td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPath(p.path);
                                setActiveTab('visual');
                              }}
                              style={{
                                padding: '4px 10px',
                                borderRadius: '6px',
                                border: '1px solid #fdba74',
                                background: '#fff7ed',
                                color: '#c2410c',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              দেখুন 🔥
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
                এখনো কোনো পাবলিক ভিজিট রেকর্ড হয়নি। লাইভ সাইট ভিজিট করার কয়েক সেকেন্ডের মধ্যেই এখানে পেজগুলো যুক্ত হয়ে যাবে।
              </p>
            )}
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* TAB 3: MICROSOFT CLARITY LIVE INSIGHTS            */}
      {/* ================================================= */}
      {activeTab === 'clarity' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Direct Quick Links to Clarity Videos & Heatmaps */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              background: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '12px',
              padding: '12px 14px',
            }}
          >
            <div>
              <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#1e3a8a' }}>
                Microsoft Clarity প্রজেক্ট যুক্ত আছে (ID: <code>{CLARITY_PROJECT_ID}</code>)
              </div>
              <div style={{ fontSize: '12px', color: '#1d4ed8', marginTop: '2px' }}>
                ভিডিও সেশন রেকর্ডিং ও অ্যাডভান্সড হিটম্যাপ দেখতে নিচের বাটন ব্যবহার করুন, অথবা Clarity API Token দিয়ে এখানেই সামারি দেখুন।
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <a
                href={`https://clarity.microsoft.com/projects/view/${CLARITY_PROJECT_ID}/impressions`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: '7px 12px',
                  borderRadius: '8px',
                  background: '#1d4ed8',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                🎬 ভিডিও রেকর্ডিং <ExternalLink size={12} />
              </a>
              <a
                href={`https://clarity.microsoft.com/projects/view/${CLARITY_PROJECT_ID}/heatmaps`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: '7px 12px',
                  borderRadius: '8px',
                  background: '#fff',
                  border: '1px solid #93c5fd',
                  color: '#1d4ed8',
                  fontSize: '12px',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                🔥 Clarity হিটম্যাপ <ExternalLink size={12} />
              </a>
              <button
                type="button"
                onClick={() => setShowClarityForm((v) => !v)}
                style={{
                  padding: '7px 12px',
                  borderRadius: '8px',
                  background: '#fff',
                  border: '1px solid #cbd5e1',
                  color: '#334155',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <KeyRound size={13} /> {hasClarityToken ? 'API Token বদলান' : 'Clarity API কানেক্ট করুন'}
              </button>
            </div>
          </div>

          {/* Clarity API Token Setup Form */}
          {(showClarityForm || !hasClarityToken) && (
            <form
              onSubmit={handleSaveClarityToken}
              style={{
                background: '#f8fafc',
                border: '1px dashed #94a3b8',
                borderRadius: '12px',
                padding: '14px',
              }}
            >
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>
                🔑 Microsoft Clarity Data Export API Token যুক্ত করুন (ঐচ্ছিক)
              </div>
              <p style={{ margin: '0 0 10px', fontSize: '12px', color: '#475569', lineHeight: 1.55 }}>
                ১.{' '}
                <a
                  href={`https://clarity.microsoft.com/projects/view/${CLARITY_PROJECT_ID}/settings?tab=dataExport`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#1d4ed8', fontWeight: 700 }}
                >
                  Clarity Settings → Data Export
                </a>{' '}
                পেজে যান → <strong>Generate new API token</strong> ক্লিক করুন।
                <br />
                ২. টোকেনটি কপি করে নিচে পেস্ট করে সেভ করুন (সার্ভারে ৩ ঘণ্টার স্মার্ট ক্যাশ থাকবে যাতে ফ্রি কোটা কখনো শেষ না হয়)।
              </p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <input
                  type="password"
                  value={clarityTokenInput}
                  onChange={(e) => setClarityTokenInput(e.target.value)}
                  placeholder="Clarity API Token পেস্ট করুন..."
                  style={{
                    flex: '1 1 260px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12.5px',
                  }}
                />
                <button
                  type="submit"
                  disabled={savingToken || !clarityTokenInput.trim()}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    background: savingToken ? '#94a3b8' : '#1c5fa8',
                    color: '#fff',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: savingToken ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  {savingToken ? <Loader2 size={14} className="spin" /> : <CheckCircle2 size={14} />}
                  যাচাই ও সেভ করুন
                </button>
              </div>
            </form>
          )}

          {/* Clarity Live Insights Data */}
          {hasClarityToken && (
            <div style={kpiBox}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginBottom: '12px',
                }}
              >
                <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Activity size={15} color="#1d4ed8" /> Clarity লাইভ ইনসাইটস (সর্বশেষ ৩ দিন)
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {clarityCachedAt && (
                    <span style={{ fontSize: '11px', color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={11} /> আপডেট: {fmtTime(clarityCachedAt)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => refreshClarityInsights(true)}
                    disabled={clarityLoading}
                    style={{
                      padding: '5px 10px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      background: '#fff',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: clarityLoading ? 'not-allowed' : 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    {clarityLoading ? <Loader2 size={12} className="spin" /> : <RefreshCw size={12} />}
                    Clarity রিফ্রেশ
                  </button>
                </div>
              </div>

              {clarityData?.summary ? (
                <>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
                      gap: '10px',
                      marginBottom: '14px',
                    }}
                  >
                    {[
                      { label: 'মোট সেশন', val: toBn(clarityData.summary.totalSessions || 0), color: '#0369a1' },
                      { label: 'ইউনিক ইউজার', val: toBn(clarityData.summary.distinctUsers || 0), color: '#0f766e' },
                      { label: 'গড় স্ক্রল ডেপথ', val: `${toBn(clarityData.summary.avgScrollDepth || 0)}%`, color: '#1d4ed8' },
                      { label: 'গড় অ্যাক্টিভ সময়', val: fmtSeconds(clarityData.summary.activeTimeAvg || 0), color: '#6d28d9' },
                      { label: 'ডেড ক্লিক', val: toBn(clarityData.summary.deadClicks || 0), color: '#b45309' },
                      { label: 'রেজ ক্লিক (বিরক্ত)', val: toBn(clarityData.summary.rageClicks || 0), color: '#dc2626' },
                    ].map((item) => (
                      <div
                        key={item.label}
                        style={{
                          background: '#fff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '10px',
                          padding: '10px 12px',
                        }}
                      >
                        <div style={{ fontSize: '11px', color: '#64748b' }}>{item.label}</div>
                        <div style={{ fontSize: '18px', fontWeight: 800, color: item.color, marginTop: '3px' }}>
                          {item.val}
                        </div>
                      </div>
                    ))}
                  </div>

                  {clarityData.popularPages?.length > 0 && (
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                        জনপ্রিয় পেজসমূহ (Clarity):
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        {clarityData.popularPages.slice(0, 8).map((pg, i) => (
                          <div
                            key={`${pg.url}-${i}`}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: '12px',
                              padding: '6px 10px',
                              background: '#fff',
                              borderRadius: '7px',
                              border: '1px solid #e2e8f0',
                            }}
                          >
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: '10px' }}>
                              {pg.url}
                            </span>
                            <strong style={{ color: '#0369a1', flexShrink: 0 }}>{toBn(pg.visits)} ভিজিট</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p style={{ margin: 0, fontSize: '12.5px', color: '#64748b' }}>
                  Clarity ডেটা লোড করতে উপরের <strong>Clarity রিফ্রেশ</strong> বাটনে ক্লিক করুন।
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

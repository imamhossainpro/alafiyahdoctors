// src/components/pregnancy/FoodSafetyGuideCard.jsx
// ==================================================
// 🥗 গর্ভাবস্থায় “কী খাবেন / কী খাবেন না” — ৩৪০+ খাবারের ইনস্ট্যান্ট অফলাইন সার্চ গাইড
// ==================================================
import { useState, useMemo } from 'react';
import { Search, CheckCircle2, AlertTriangle, XCircle, X } from 'lucide-react';
import {
  PREGNANCY_FOOD_DATABASE,
  FOOD_CATEGORIES,
  TOTAL_FOOD_COUNT,
} from '../../data/pregnancyFoodDatabase';

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBn = (v) => String(v ?? '').replace(/\d/g, (d) => BN[Number(d)]);

const QUICK_CHIPS = ['আনারস', 'পেঁপে', 'ইলিশ', 'শুঁটকি', 'মেজবানি', 'খেজুর', 'কফি', 'কলিজা', 'ফুচকা'];

const STATUS_META = {
  safe: {
    label: 'নিরাপদ',
    bg: '#ECFDF5',
    border: '#A7F3D0',
    color: '#065F46',
    badgeBg: '#D1FAE5',
    Icon: CheckCircle2,
  },
  caution: {
    label: 'সতর্কতা / পরিমিত',
    bg: '#FFFBEB',
    border: '#FDE68A',
    color: '#92400E',
    badgeBg: '#FEF3C7',
    Icon: AlertTriangle,
  },
  avoid: {
    label: 'এড়িয়ে চলুন',
    bg: '#FEF2F2',
    border: '#FECACA',
    color: '#991B1B',
    badgeBg: '#FEE2E2',
    Icon: XCircle,
  },
};

export default function FoodSafetyGuideCard() {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'safe' | 'caution' | 'avoid'
  const [visibleCount, setVisibleCount] = useState(12);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PREGNANCY_FOOD_DATABASE.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = `${item.name} ${item.keywords} ${item.summary} ${item.detail}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [query, categoryFilter, statusFilter]);

  const visibleItems = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - visibleCount);

  return (
    <div className="pc-card" style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: 19, color: '#0F2942', margin: 0, fontWeight: 800 }}>
            🥗 কী খাবেন / কী খাবেন না?
          </h2>
          <p style={{ fontSize: 13.5, color: '#64748B', margin: '3px 0 0' }}>
            {toBn(TOTAL_FOOD_COUNT)}+ বাংলাদেশি ও চট্টগ্রামের খাবার — বাংলা বা ইংরেজিতে খুঁজুন
          </p>
        </div>
        <span
          style={{
            fontSize: 12,
            fontWeight: 800,
            color: '#0D7C73',
            background: '#ECFDF8',
            border: '1px solid #A7F3D0',
            padding: '4px 10px',
            borderRadius: 999,
          }}
        >
          অফলাইনেও চলে
        </span>
      </div>

      {/* Search Input */}
      <div style={{ position: 'relative', marginBottom: 10 }}>
        <Search
          size={17}
          color="#64748B"
          style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisibleCount(16);
          }}
          placeholder="খাবারের নাম লিখুন (যেমন: ইলিশ, শুঁটকি, মেজবানি, পেঁপে, chia)..."
          aria-label="খাবারের নিরাপত্তা খুঁজুন"
          style={{
            width: '100%',
            padding: '11px 38px 11px 40px',
            borderRadius: 13,
            border: '1.5px solid #CBD5E1',
            fontSize: 14.5,
            fontFamily: 'inherit',
            color: '#0F2942',
            background: '#F8FAFC',
            boxSizing: 'border-box',
          }}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setVisibleCount(12);
            }}
            aria-label="সার্চ মুছুন"
            style={{
              position: 'absolute',
              right: 9,
              top: '50%',
              transform: 'translateY(-50%)',
              border: 'none',
              background: '#E2E8F0',
              color: '#334155',
              width: 24,
              height: 24,
              borderRadius: 999,
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Quick Search Chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
        {QUICK_CHIPS.map((chip) => {
          const active = query.trim() === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setQuery(active ? '' : chip);
                setCategoryFilter('all');
                setVisibleCount(16);
              }}
              style={{
                border: `1px solid ${active ? '#0D7C73' : '#E2E8F0'}`,
                background: active ? '#0D7C73' : '#FFFFFF',
                color: active ? '#FFFFFF' : '#334155',
                borderRadius: 999,
                padding: '5px 11px',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {chip}
            </button>
          );
        })}
      </div>

      {/* Category Filter Strip */}
      <div
        style={{
          display: 'flex',
          gap: 6,
          overflowX: 'auto',
          paddingBottom: 8,
          marginBottom: 8,
          scrollbarWidth: 'none',
        }}
      >
        {FOOD_CATEGORIES.map((cat) => {
          const active = categoryFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategoryFilter(cat.id);
                setVisibleCount(14);
              }}
              style={{
                border: `1px solid ${active ? '#0D7C73' : '#CBD5E1'}`,
                background: active ? '#ECFDF8' : '#FFFFFF',
                color: active ? '#0D7C73' : '#475569',
                borderRadius: 10,
                padding: '6px 12px',
                fontSize: 13,
                fontWeight: 800,
                cursor: 'pointer',
                fontFamily: 'inherit',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Status Filter Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            { key: 'all', label: `সব (${toBn(filtered.length)})` },
            { key: 'safe', label: '✅ নিরাপদ' },
            { key: 'caution', label: '⚠️ সতর্কতা' },
            { key: 'avoid', label: '⛔ এড়িয়ে চলুন' },
          ].map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.key);
                  setVisibleCount(14);
                }}
                style={{
                  border: `1px solid ${active ? '#0F2942' : '#E2E8F0'}`,
                  background: active ? '#0F2942' : '#F8FAFC',
                  color: active ? '#FFFFFF' : '#475569',
                  borderRadius: 10,
                  padding: '6px 11px',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results List */}
      {visibleItems.length === 0 ? (
        <div
          style={{
            padding: '18px 14px',
            borderRadius: 14,
            background: '#F8FAFC',
            border: '1px dashed #CBD5E1',
            textAlign: 'center',
            fontSize: 13.5,
            color: '#475569',
            lineHeight: 1.6,
          }}
        >
          “<strong>{query}</strong>” নামে তালিকায় কোনো খাবার পাওয়া যায়নি।<br />
          অন্য বানানে বা ইংরেজিতে (যেমন: ilish, shutki, pepe) খুঁজে দেখুন; ডায়াবেটিস বা অ্যালার্জি থাকলে গাইনী ডাক্তারের পরামর্শ নিন।
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {visibleItems.map((item) => {
            const meta = STATUS_META[item.status] || STATUS_META.caution;
            const StatusIcon = meta.Icon;
            return (
              <div
                key={item.id}
                style={{
                  padding: '13px 14px',
                  borderRadius: 14,
                  background: meta.bg,
                  border: `1px solid ${meta.border}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 16, color: '#0F2942', fontWeight: 800 }}>
                    {item.name}
                  </strong>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 12,
                      fontWeight: 800,
                      color: meta.color,
                      background: meta.badgeBg,
                      padding: '3px 9px',
                      borderRadius: 999,
                    }}
                  >
                    <StatusIcon size={13} /> {meta.label}
                  </span>
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 800, color: meta.color, marginTop: 4 }}>
                  {item.trimester}
                </div>
                <div style={{ fontSize: 14, color: '#1E293B', fontWeight: 700, marginTop: 5, lineHeight: 1.48 }}>
                  {item.summary}
                </div>
                <div style={{ fontSize: 13, color: '#475569', marginTop: 4, lineHeight: 1.55 }}>
                  {item.detail}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Load More Button */}
      {remaining > 0 && (
        <button
          type="button"
          onClick={() => setVisibleCount((prev) => prev + 20)}
          style={{
            marginTop: 12,
            width: '100%',
            padding: '11px 14px',
            borderRadius: 12,
            border: '1.5px solid #99F6E4',
            background: '#ECFDF8',
            color: '#0D7C73',
            fontSize: 14,
            fontWeight: 800,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          আরো খাবার দেখুন (আরো {toBn(remaining)}টি আছে) ↓
        </button>
      )}
    </div>
  );
}

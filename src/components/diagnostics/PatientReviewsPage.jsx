// src/components/diagnostics/PatientReviewsPage.jsx
// ==================================================
// ⭐ Premium Masonry Patient Reviews & Testimonials Wall (/reviews)
// ==================================================
// ✅ True CSS Columns Masonry — handles ANY image size/aspect ratio cleanly (no cropping!)
// ✅ Apple Glassmorphism Filter Dock & Full-Resolution Lightbox Viewer (Next/Prev/Keyboard)
// ✅ Synced live with Admin Dashboard uploads + verified patient text reviews
// ==================================================
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  ChevronRight,
  ChevronLeft,
  X,
  ZoomIn,
  ShieldCheck,
  CalendarPlus,
  MessageCircle,
  ExternalLink,
  Sparkles,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';
import DiagnosticLayout from './DiagnosticLayout';
import { useHospital } from '../../context/HospitalContext';
import {
  getReviewGallery,
  REVIEW_CATEGORIES,
  REVIEW_SOURCES,
  getReviewCategoryLabel,
  getReviewSourceMeta,
} from '../../services/reviewGalleryService';
import { GOOGLE_REVIEW_URL, WHATSAPP_NUMBER } from '../../data/seoGrowthData';
import { applyPageSEO } from '../../utils/seoMeta';
import './seoGrowthPages.css';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBn(val) {
  return String(val ?? '').replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export default function PatientReviewsPage() {
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || 'alafiyah_main';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [lightboxIdx, setLightboxIdx] = useState(-1);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    applyPageSEO({
      title: 'রোগীদের আসল রিভিউ ও মতামত গ্যালারি | আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, চট্টগ্রাম',
      description:
        'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারে চিকিৎসা নেওয়া সন্তুষ্ট রোগীদের আসল রিভিউ, গুগল ও ফেসবুক ফিডব্যাক এবং অভিজ্ঞতার গ্যালারি।',
      path: '/reviews',
      keywords:
        'al afiyah hospital reviews chattogram, bakalia hospital patient feedback, আল-আফিয়াহ হসপিটাল রিভিউ চট্টগ্রাম',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'রোগীদের আসল রিভিউ গ্যালারি — আল-আফিয়াহ হসপিটাল',
          url: 'https://doctors.alafiyahhospital.com/reviews',
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'হোম', item: 'https://doctors.alafiyahhospital.com/' },
            { '@type': 'ListItem', position: 2, name: 'রোগীদের রিভিউ', item: 'https://doctors.alafiyahhospital.com/reviews' },
          ],
        },
      ],
    });
  }, []);

  useEffect(() => {
    let active = true;
    getReviewGallery(hospitalId)
      .then((list) => {
        if (!active) return;
        setItems(list.filter((it) => it.visible !== false));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hospitalId]);

  const categoryCounts = useMemo(() => {
    const map = { all: items.length };
    items.forEach((it) => {
      const cat = it.category || 'general';
      map[cat] = (map[cat] || 0) + 1;
    });
    return map;
  }, [items]);

  const visibleCategories = useMemo(
    () => REVIEW_CATEGORIES.filter((c) => c.id === 'all' || (categoryCounts[c.id] || 0) > 0),
    [categoryCounts]
  );

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return items;
    return items.filter((it) => (it.category || 'general') === activeCategory);
  }, [items, activeCategory]);

  const closeLightbox = useCallback(() => setLightboxIdx(-1), []);
  const showPrev = useCallback(() => {
    setLightboxIdx((i) => (i <= 0 ? filteredItems.length - 1 : i - 1));
  }, [filteredItems.length]);
  const showNext = useCallback(() => {
    setLightboxIdx((i) => (i >= filteredItems.length - 1 ? 0 : i + 1));
  }, [filteredItems.length]);

  useEffect(() => {
    if (lightboxIdx < 0) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') showPrev();
      else if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxIdx, closeLightbox, showPrev, showNext]);

  const activeLightboxItem = lightboxIdx >= 0 ? filteredItems[lightboxIdx] : null;

  const avgRating = useMemo(() => {
    if (items.length === 0) return '5.0';
    const sum = items.reduce((acc, it) => acc + (Number(it.rating) || 5), 0);
    return (sum / items.length).toFixed(1);
  }, [items]);

  const sourceBreakdown = useMemo(() => {
    const counts = {};
    items.forEach((it) => {
      const key = it.source || 'facebook';
      counts[key] = (counts[key] || 0) + 1;
    });
    return REVIEW_SOURCES.map((src) => ({
      ...src,
      count: counts[src.id] || 0,
    })).filter((src) => src.count > 0);
  }, [items]);

  const whatsappReviewUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'আসসালামু আলাইকুম! আমি আল-আফিয়াহ হসপিটালের সেবা সম্পর্কে আমার মতামত/রিভিউ জানাতে চাই।'
  )}`;

  return (
    <DiagnosticLayout>
      <div className="sg-page rev-wall-page">
        <style>{`
          .rev-hero {
            position: relative;
            overflow: hidden;
            padding: 34px 0 42px;
            background:
              radial-gradient(620px 320px at 88% 18%, rgba(13, 124, 115, 0.12), transparent 68%),
              radial-gradient(480px 280px at 10% 85%, rgba(18, 54, 106, 0.08), transparent 66%),
              linear-gradient(180deg, #F5FBFA 0%, #FFFFFF 100%);
            border-bottom: 1px solid #E2E8F0;
          }
          .rev-hero-grid {
            display: grid;
            grid-template-columns: minmax(0, 1.25fr) minmax(300px, 0.85fr);
            gap: 32px;
            align-items: center;
            margin-top: 10px;
          }
          .rev-hero-title {
            font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
            font-size: clamp(28px, 3.6vw, 42px);
            font-weight: 800;
            line-height: 1.24;
            color: #0F172A;
            margin: 12px 0 12px;
            letter-spacing: 0;
          }
          .rev-hero-title span {
            color: #0D7C73;
          }
          .rev-hero-sub {
            font-size: 15.5px;
            line-height: 1.72;
            color: #475569;
            max-width: 580px;
            margin: 0 0 22px;
          }
          .rev-cta-row {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 10px;
          }
          .rev-btn-primary {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 11px 22px;
            border-radius: 999px;
            background: linear-gradient(135deg, #0D7C73 0%, #0F968B 100%);
            color: #FFFFFF;
            font-size: 14.5px;
            font-weight: 700;
            text-decoration: none;
            border: 1px solid rgba(255, 255, 255, 0.25);
            box-shadow: 0 10px 24px -8px rgba(13, 124, 115, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.3);
            transition: transform 0.18s ease, box-shadow 0.18s ease;
          }
          .rev-btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 14px 28px -8px rgba(13, 124, 115, 0.62);
          }
          .rev-btn-glass {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 10.5px 18px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.88);
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
            color: #12366A;
            font-size: 14px;
            font-weight: 700;
            text-decoration: none;
            border: 1px solid #CBD5E1;
            box-shadow: 0 4px 14px -6px rgba(15, 23, 42, 0.1);
            transition: border-color 0.18s ease, background 0.18s ease, transform 0.18s ease;
          }
          .rev-btn-glass:hover {
            border-color: #0D7C73;
            background: #FFFFFF;
            transform: translateY(-1px);
          }
          .rev-btn-wa {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 7px;
            padding: 10.5px 16px;
            border-radius: 999px;
            background: #ECFDF5;
            color: #15803D;
            font-size: 14px;
            font-weight: 700;
            text-decoration: none;
            border: 1px solid #BBF7D0;
            transition: background 0.18s ease, transform 0.18s ease;
          }
          .rev-btn-wa:hover {
            background: #DCFCE7;
            transform: translateY(-1px);
          }

          /* Apple Glassmorphism Trust & Rating Card (Right Column) */
          .rev-trust-glass {
            position: relative;
            background: rgba(255, 255, 255, 0.82);
            backdrop-filter: blur(24px) saturate(185%);
            -webkit-backdrop-filter: blur(24px) saturate(185%);
            border: 1px solid rgba(255, 255, 255, 0.95);
            border-radius: 24px;
            padding: 22px 24px;
            box-shadow:
              0 20px 44px -18px rgba(13, 124, 115, 0.22),
              0 4px 16px -6px rgba(15, 23, 42, 0.08),
              inset 0 1px 0 rgba(255, 255, 255, 0.95);
            outline: 1px solid rgba(203, 213, 225, 0.55);
          }
          .rev-score-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            padding-bottom: 16px;
            border-bottom: 1px solid #E2E8F0;
          }
          .rev-score-big {
            display: flex;
            align-items: baseline;
            gap: 4px;
            line-height: 1;
          }
          .rev-score-num {
            font-family: "Tiro Bangla", 'Hind Siliguri', sans-serif;
            font-size: 46px;
            font-weight: 800;
            color: #0F172A;
            letter-spacing: 0;
          }
          .rev-score-out {
            font-size: 16px;
            font-weight: 700;
            color: #64748B;
          }
          .rev-verified-tag {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            padding: 5px 11px;
            border-radius: 999px;
            background: #ECFDF5;
            border: 1px solid #A7F3D0;
            color: #047857;
            font-size: 12px;
            font-weight: 700;
            white-space: nowrap;
          }
          .rev-trust-stats {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin: 14px 0;
          }
          .rev-src-chip {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 5px 11px;
            border-radius: 999px;
            font-size: 12.5px;
            font-weight: 700;
          }
          .rev-trust-foot {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 10px 13px;
            border-radius: 14px;
            background: #F8FAFC;
            border: 1px solid #E2E8F0;
            font-size: 12.5px;
            color: #334155;
            font-weight: 600;
          }

          /* Filter Dock */
          .rev-filter-dock {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 12px;
            padding: 10px 14px;
            border-radius: 20px;
            background: rgba(255, 255, 255, 0.88);
            backdrop-filter: blur(20px) saturate(180%);
            -webkit-backdrop-filter: blur(20px) saturate(180%);
            border: 1px solid rgba(226, 232, 240, 0.92);
            box-shadow: 0 12px 30px -12px rgba(15, 23, 42, 0.08), inset 0 1px 0 #ffffff;
            margin-bottom: 26px;
          }
          .rev-filter-pills {
            display: flex;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
          }
          .rev-filter-btn {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 7px 14px;
            border-radius: 999px;
            border: 1px solid #E2E8F0;
            background: #FFFFFF;
            color: #334155;
            font-size: 13.5px;
            font-weight: 700;
            cursor: pointer;
            white-space: nowrap;
            transition: all 0.16s ease;
          }
          .rev-filter-btn:hover {
            border-color: #0D7C73;
            color: #0D7C73;
          }
          .rev-filter-btn--active {
            background: #0D7C73;
            border-color: #0D7C73;
            color: #FFFFFF;
            box-shadow: 0 6px 16px -6px rgba(13, 124, 115, 0.5);
          }
          .rev-filter-btn--active:hover {
            color: #FFFFFF;
          }
          .rev-filter-count {
            font-size: 11.5px;
            padding: 1px 7px;
            border-radius: 999px;
            background: rgba(15, 23, 42, 0.07);
          }
          .rev-filter-btn--active .rev-filter-count {
            background: rgba(255, 255, 255, 0.22);
            color: #FFFFFF;
          }

          .rev-masonry {
            column-count: 3;
            column-gap: 20px;
          }
          @media (max-width: 992px) {
            .rev-hero-grid {
              grid-template-columns: 1fr;
              gap: 22px;
            }
            .rev-masonry {
              column-count: 2;
              column-gap: 16px;
            }
          }
          @media (max-width: 640px) {
            .rev-hero {
              padding: 22px 0 28px;
            }
            .rev-hero-sub {
              font-size: 14.5px;
            }
            .rev-cta-row {
              flex-direction: column;
              align-items: stretch;
            }
            .rev-trust-glass {
              padding: 18px;
              border-radius: 20px;
            }
            .rev-score-num {
              font-size: 38px;
            }
            .rev-filter-dock {
              padding: 10px;
              border-radius: 16px;
            }
            .rev-filter-pills {
              flex-wrap: nowrap;
              overflow-x: auto;
              width: 100%;
              padding-bottom: 2px;
              -webkit-overflow-scrolling: touch;
              scrollbar-width: none;
            }
            .rev-filter-pills::-webkit-scrollbar {
              display: none;
            }
            .rev-masonry {
              column-count: 1;
            }
            .rev-zoom-pill {
              opacity: 0.92;
            }
            .rev-nav-circle {
              width: 38px;
              height: 38px;
            }
          }
          .rev-tile {
            break-inside: avoid;
            -webkit-column-break-inside: avoid;
            page-break-inside: avoid;
            margin-bottom: 20px;
            background: #FFFFFF;
            border: 1px solid rgba(226, 232, 240, 0.9);
            border-radius: 18px;
            overflow: hidden;
            box-shadow: 0 6px 22px -10px rgba(15, 23, 42, 0.08);
            transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
            cursor: pointer;
            display: flex;
            flex-direction: column;
          }
          .rev-tile:hover {
            transform: translateY(-4px);
            border-color: #0D7C73;
            box-shadow: 0 18px 36px -14px rgba(13, 124, 115, 0.22);
          }
          .rev-img-stage {
            position: relative;
            background: #F8FAFC;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .rev-img-stage img {
            width: 100%;
            height: auto;
            display: block;
            object-fit: contain;
            transition: transform 0.28s ease;
          }
          .rev-tile:hover .rev-img-stage img {
            transform: scale(1.015);
          }
          .rev-zoom-pill {
            position: absolute;
            right: 12px;
            bottom: 12px;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            padding: 6px 11px;
            border-radius: 999px;
            background: rgba(15, 23, 42, 0.74);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            color: #FFFFFF;
            font-size: 12px;
            font-weight: 700;
            opacity: 0;
            transition: opacity 0.18s ease;
          }
          .rev-tile:hover .rev-zoom-pill {
            opacity: 1;
          }
          .rev-tile-meta {
            padding: 13px 16px 14px;
            border-top: 1px solid #F1F5F9;
            display: flex;
            flex-direction: column;
            gap: 8px;
          }
          .rev-lightbox-overlay {
            position: fixed;
            inset: 0;
            z-index: 10000;
            background: rgba(9, 17, 31, 0.84);
            backdrop-filter: blur(18px) saturate(160%);
            -webkit-backdrop-filter: blur(18px) saturate(160%);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
          }
          .rev-lightbox-box {
            position: relative;
            max-width: min(940px, 96vw);
            max-height: 92vh;
            background: rgba(255, 255, 255, 0.96);
            border: 1px solid rgba(255, 255, 255, 0.9);
            border-radius: 22px;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);
          }
          .rev-lightbox-media {
            background: #0F172A;
            display: flex;
            align-items: center;
            justify-content: center;
            max-height: 74vh;
            overflow: auto;
          }
          .rev-lightbox-media img {
            max-width: 100%;
            max-height: 74vh;
            width: auto;
            height: auto;
            object-fit: contain;
            display: block;
          }
          .rev-nav-circle {
            position: fixed;
            top: 50%;
            transform: translateY(-50%);
            width: 46px;
            height: 46px;
            border-radius: 50%;
            border: 1px solid rgba(255, 255, 255, 0.35);
            background: rgba(15, 23, 42, 0.65);
            backdrop-filter: blur(12px);
            color: #FFFFFF;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            z-index: 10002;
          }
          .rev-nav-circle:hover {
            background: #0D7C73;
          }
        `}</style>

        {/* Balanced 2-Column Editorial + Apple Glassmorphism Hero */}
        <section className="rev-hero">
          <div className="af-wrap">
            <nav className="sg-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">হোম</Link>
              <ChevronRight size={14} />
              <span>রোগীদের রিভিউ ও অভিজ্ঞতা</span>
            </nav>

            <div className="rev-hero-grid">
              {/* Left Column: Editorial Headline + Clear CTA Hierarchy */}
              <div>
                <div className="sg-glass-pill">
                  <Sparkles size={14} />
                  <span>সন্তুষ্ট রোগী ও পরিবারের ভালোবাসা</span>
                </div>

                <h1 className="rev-hero-title">
                  রোগীদের আসল রিভিউ ও <span>আস্থার গ্যালারি</span>
                </h1>

                <p className="rev-hero-sub">
                  আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, বাকলিয়া এক্সেস রোড, চট্টগ্রামে চিকিৎসা, অপারেশন, ডেলিভারি, NICU ও ডায়াগনস্টিক সেবা নেওয়া রোগী ও স্বজনদের সরাসরি অভিজ্ঞতা ও মতামত।
                </p>

                <div className="rev-cta-row">
                  <Link to="/booking" className="rev-btn-primary">
                    <CalendarPlus size={16} /> অনলাইনে ডাক্তার সিরিয়াল নিন
                  </Link>
                  <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noreferrer" className="rev-btn-glass">
                    <Star size={15} fill="#F59E0B" color="#F59E0B" /> Google-এ রিভিউ দিন <ExternalLink size={13} />
                  </a>
                  <a href={whatsappReviewUrl} target="_blank" rel="noreferrer" className="rev-btn-wa">
                    <MessageCircle size={15} /> WhatsApp-এ মতামত
                  </a>
                </div>
              </div>

              {/* Right Column: Apple Glassmorphism Trust & Rating Card */}
              <div className="rev-trust-glass">
                <div className="rev-score-row">
                  <div>
                    <div className="rev-score-big">
                      <span className="rev-score-num">{toBn(avgRating)}</span>
                      <span className="rev-score-out">/ ৫.০</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 6 }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} size={16} fill="#F59E0B" color="#F59E0B" />
                      ))}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span className="rev-verified-tag">
                      <ShieldCheck size={14} /> ১০০% আসল রিভিউ
                    </span>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#12366A', marginTop: 8 }}>
                      মোট {toBn(items.length)}টি ভেরিফায়েড ছবি
                    </div>
                    <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                      সন্তুষ্ট রোগী ও স্বজনদের মতামত
                    </div>
                  </div>
                </div>

                {sourceBreakdown.length > 0 && (
                  <div className="rev-trust-stats">
                    {sourceBreakdown.map((src) => (
                      <span
                        key={src.id}
                        className="rev-src-chip"
                        style={{ color: src.color, background: src.bg }}
                      >
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            background: src.color,
                            display: 'inline-block',
                          }}
                        />
                        {src.label}: {toBn(src.count)}
                      </span>
                    ))}
                  </div>
                )}

                <div className="rev-trust-foot">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ZoomIn size={15} color="#0D7C73" />
                    যেকোনো রিভিউয়ে ক্লিক করে বড় করে পড়ুন
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Filter Dock + True Masonry Wall */}
        <section className="sg-section">
          <div className="af-wrap">
            {visibleCategories.length > 1 && (
              <div className="rev-filter-dock">
                <div className="rev-filter-pills">
                  {visibleCategories.map((cat) => {
                    const isActive = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCategory(cat.id)}
                        className={`rev-filter-btn ${isActive ? 'rev-filter-btn--active' : ''}`}
                      >
                        <span>{cat.label}</span>
                        <span className="rev-filter-count">{toBn(categoryCounts[cat.id] || 0)}</span>
                      </button>
                    );
                  })}
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: '#64748B', whiteSpace: 'nowrap' }}>
                  দেখানো হচ্ছে: {toBn(filteredItems.length)}টি রিভিউ
                </span>
              </div>
            )}

            {loading ? (
              <div className="sg-card" style={{ textAlign: 'center', padding: 56, color: '#64748B' }}>
                <Loader2 size={28} className="animate-spin" style={{ display: 'inline-block', marginBottom: 10 }} />
                <div>রোগীদের রিভিউ গ্যালারি লোড হচ্ছে...</div>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="sg-card" style={{ textAlign: 'center', padding: '56px 24px' }}>
                <div className="sg-icon-badge" style={{ margin: '0 auto 14px', width: 52, height: 52 }}>
                  <ImageIcon size={26} />
                </div>
                <h2 style={{ fontSize: 20, color: '#12366A', marginBottom: 8 }}>
                  শীঘ্রই এখানে রোগীদের আসল রিভিউ গ্যালারি যুক্ত হচ্ছে
                </h2>
                <p style={{ fontSize: 14.5, color: '#64748B', maxWidth: 480, margin: '0 auto 20px' }}>
                  আপনি কি আল-আফিয়াহ হসপিটালে সেবা নিয়েছেন? আপনার মূল্যবান অভিজ্ঞতা Google Maps-এ শেয়ার করে অন্য রোগীদের সাহায্য করুন।
                </p>
                <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noreferrer" className="sg-btn sg-btn--teal">
                  <Star size={16} /> Google-এ ৫★ রিভিউ দিন
                </a>
              </div>
            ) : (
              <div className="rev-masonry">
                {filteredItems.map((item, idx) => {
                  const srcMeta = getReviewSourceMeta(item.source);
                  const stars = Math.min(5, Math.max(1, Number(item.rating) || 5));
                  return (
                    <article
                      key={item.id}
                      className="rev-tile"
                      onClick={() => setLightboxIdx(idx)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setLightboxIdx(idx);
                        }
                      }}
                    >
                      <div className="rev-img-stage">
                        <img
                          src={item.imageUrl}
                          alt={item.caption || item.patientName || 'আল-আফিয়াহ হসপিটাল রোগীর রিভিউ'}
                          loading="lazy"
                        />
                        <span className="rev-zoom-pill">
                          <ZoomIn size={13} /> বড় করে দেখুন
                        </span>
                      </div>

                      <div className="rev-tile-meta">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span
                            style={{
                              fontSize: 11.5,
                              fontWeight: 700,
                              color: srcMeta.color,
                              background: srcMeta.bg,
                              padding: '3px 9px',
                              borderRadius: 999,
                            }}
                          >
                            {srcMeta.label}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                            {Array.from({ length: stars }).map((_, sIdx) => (
                              <Star key={sIdx} size={13} fill="#F59E0B" color="#F59E0B" />
                            ))}
                          </span>
                        </div>

                        {item.caption && (
                          <p style={{ fontSize: 14, color: '#1E293B', lineHeight: 1.55, fontWeight: 600, margin: 0 }}>
                            {item.caption}
                          </p>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#64748B' }}>
                          <span style={{ fontWeight: 700, color: '#12366A' }}>
                            {item.patientName || 'ভেরিফায়েড রোগী'}
                          </span>
                          <span>{getReviewCategoryLabel(item.category)}</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Full-Resolution Apple Glassmorphism Lightbox */}
        {activeLightboxItem && (
          <div
            className="rev-lightbox-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="রিভিউ বড় ছবি"
            onClick={closeLightbox}
          >
            {filteredItems.length > 1 && (
              <>
                <button
                  type="button"
                  className="rev-nav-circle"
                  style={{ left: 16 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    showPrev();
                  }}
                  aria-label="আগের রিভিউ"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  className="rev-nav-circle"
                  style={{ right: 16 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    showNext();
                  }}
                  aria-label="পরের রিভিউ"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}

            <div className="rev-lightbox-box" onClick={(e) => e.stopPropagation()}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 18px',
                  borderBottom: '1px solid #E2E8F0',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 15, color: '#12366A' }}>
                    {activeLightboxItem.patientName || 'সন্তুষ্ট রোগীর রিভিউ'}
                  </strong>
                  <span style={{ fontSize: 12.5, color: '#0D7C73', fontWeight: 700 }}>
                    {getReviewCategoryLabel(activeLightboxItem.category)}
                  </span>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#64748B',
                      background: '#F1F5F9',
                      padding: '2px 9px',
                      borderRadius: 999,
                    }}
                  >
                    {toBn(lightboxIdx + 1)} / {toBn(filteredItems.length)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="বন্ধ করুন"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    border: 'none',
                    background: '#F1F5F9',
                    color: '#334155',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="rev-lightbox-media">
                <img
                  src={activeLightboxItem.imageUrl}
                  alt={activeLightboxItem.caption || 'রোগীর রিভিউ'}
                />
              </div>

              {activeLightboxItem.caption && (
                <div style={{ padding: '12px 18px', fontSize: 14.5, color: '#1E293B', lineHeight: 1.6, background: '#FFFFFF' }}>
                  {activeLightboxItem.caption}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DiagnosticLayout>
  );
}

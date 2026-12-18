// src/components/diagnostics/HealthBlogPage.jsx
// ==================================================
// 📢 Al-Afiyah Bengali Health Tips Blog & Medical Camp Notices (/blog)
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowLeft,
  ArrowRight,
  Megaphone,
  BookOpen,
  Clock,
  Calendar,
  MapPin,
  PhoneCall,
} from 'lucide-react';
import DiagnosticLayout from './DiagnosticLayout';
import { BLOG_CATEGORIES, DEFAULT_HEALTH_POSTS, getHealthPostCover } from '../../data/healthBlogData';
import { getPublishedHealthPosts } from '../../services/blogService';
import { applyPageSEO } from '../../utils/seoMeta';

export default function HealthBlogPage() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState(DEFAULT_HEALTH_POSTS);
  const [activeCat, setActiveCat] = useState('all');
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    applyPageSEO({
      title: 'বাংলা হেলথ টিপস, রোগ সচেতনতা ও মেডিকেল ক্যাম্প নোটিশ | আল-আফিয়াহ হসপিটাল',
      description:
        'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালের সহজ বাংলায় স্বাস্থ্য পরামর্শ (ডেঙ্গু, থাইরয়েড, ফ্যাটি লিভার, ডায়াবেটিস, গর্ভাবস্থা) এবং ফ্রি মেডিকেল ক্যাম্পের নোটিশ।',
      path: '/blog',
      keywords:
        'bangla health tips chattogram, medical camp bakalia, dengue thyroid diabetes guide bangla, আল-আফিয়াহ হেলথ ব্লগ',
    });

    getPublishedHealthPosts()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) setPosts(list);
      })
      .catch(() => {});
  }, []);

  const activeCamp = useMemo(
    () => posts.find((p) => p.type === 'camp' || p.type === 'notice') || null,
    [posts]
  );

  const filteredPosts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return posts.filter((p) => {
      if (activeCat === 'camp' && p.type !== 'camp' && p.type !== 'notice') return false;
      if (activeCat !== 'all' && activeCat !== 'camp' && p.category !== activeCat) return false;
      if (q) {
        const hay = `${p.title} ${p.excerpt} ${p.category} ${p.keywords || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, activeCat, searchText]);

  return (
    <DiagnosticLayout>
      {/* Clean Light Editorial Hero */}
      <section className="af-hero af-hero--compact">
        <div className="af-wrap">
          <div style={{ marginBottom: 18 }}>
            <button
              type="button"
              className="af-back-pill"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
            >
              <ArrowLeft size={14} /> পিছনে যান
            </button>
          </div>

          <div className="af-badge" style={{ marginBottom: 14 }}>
            <BookOpen size={14} color="#0d9488" />
            <span>আল-আফিয়াহ স্বাস্থ্য সচেতনতা ও নোটিশ বোর্ড</span>
          </div>

          <h1 style={{ fontSize: 'clamp(26px, 3.8vw, 40px)', lineHeight: 1.24, marginBottom: 10 }}>
            বাংলা <span>হেলথ টিপস</span> ও মেডিকেল ক্যাম্প নোটিশ
          </h1>
          <p className="af-hero-lead" style={{ maxWidth: 700 }}>
            ডেঙ্গু, থাইরয়েড, ডায়াবেটিস, ফ্যাটি লিভার ও মাতৃ-স্বাস্থ্য নিয়ে সহজ বাংলায় নির্ভরযোগ্য গাইড এবং আল-আফিয়াহ হসপিটালের ফ্রি মেডিকেল ক্যাম্পের সর্বশেষ আপডেট।
          </p>

          <div className="af-search-pill" style={{ maxWidth: 560, marginTop: 22 }}>
            <div className="af-search-input-row">
              <Search size={18} color="#64748b" style={{ flexShrink: 0 }} />
              <input
                type="text"
                placeholder="যেকোনো বিষয় খুঁজুন (যেমন: ডেঙ্গু, থাইরয়েড, ডায়াবেটিস, ক্যাম্প)..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="af-wrap" style={{ paddingTop: 28, paddingBottom: 84 }}>
        {/* Featured Medical Camp / Hospital Notice Spotlight */}
        {activeCamp && activeCat === 'all' && !searchText.trim() && (
          <section
            style={{
              marginBottom: 32,
              background: 'linear-gradient(135deg, #0f172a 0%, #1c5fa8 58%, #0d9488 100%)',
              color: '#ffffff',
              borderRadius: 24,
              padding: '24px 20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
              gap: 20,
              alignItems: 'center',
              boxShadow: '0 18px 40px -16px rgba(15, 23, 42, 0.35)',
            }}
          >
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.16)',
                  color: '#ccfbf1',
                  fontSize: 12.5,
                  fontWeight: 700,
                  marginBottom: 12,
                }}
              >
                <Megaphone size={14} /> {activeCamp.type === 'camp' ? 'মেডিকেল ক্যাম্প নোটিশ' : 'জরুরি নোটিশ'}
              </span>
              <h2 style={{ color: '#ffffff', fontSize: 'clamp(20px, 2.5vw, 26px)', lineHeight: 1.32, marginBottom: 10 }}>
                {activeCamp.title}
              </h2>
              <p style={{ fontSize: 14.5, color: 'rgba(241,245,249,0.9)', lineHeight: 1.65 }}>
                {activeCamp.excerpt}
              </p>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 18,
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              {activeCamp.campDate && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600 }}>
                  <Calendar size={16} color="#5eead4" /> {activeCamp.campDate}
                  {activeCamp.campTime ? ` · ${activeCamp.campTime}` : ''}
                </div>
              )}
              {activeCamp.campVenue && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13.5, color: '#e2e8f0' }}>
                  <MapPin size={16} color="#5eead4" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{activeCamp.campVenue}</span>
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
                <Link
                  to={`/blog/${activeCamp.slug}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '10px 16px',
                    borderRadius: 11,
                    background: '#ffffff',
                    color: '#0f172a',
                    fontSize: 13.5,
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  বিস্তারিত দেখুন <ArrowRight size={14} />
                </Link>
                <a
                  href="tel:01886776512"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '10px 16px',
                    borderRadius: 11,
                    background: 'rgba(255,255,255,0.16)',
                    border: '1px solid rgba(255,255,255,0.3)',
                    color: '#ffffff',
                    fontSize: 13.5,
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  <PhoneCall size={14} /> ০১৮৮৬-৭৭৬৫১২
                </a>
              </div>
            </div>
          </section>
        )}

        {/* Category Tabs */}
        <div className="af-tabs">
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`af-tab ${activeCat === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCat(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Articles Grid (With 16:9 Cover Images) */}
        {filteredPosts.length === 0 ? (
          <div className="af-panel" style={{ padding: 48, textAlign: 'center', color: '#64748b' }}>
            এই ক্যাটাগরি বা সার্চে কোনো আর্টিকেল পাওয়া যায়নি।
          </div>
        ) : (
          <div className="af-svc-grid">
            {filteredPosts.map((post) => {
              const isCamp = post.type === 'camp' || post.type === 'notice';
              const coverSrc = getHealthPostCover(post);
              return (
                <Link key={post.slug} to={`/blog/${post.slug}`} className="af-blog-card">
                  <div className="af-blog-card-media">
                    <img
                      src={coverSrc}
                      alt={post.title}
                      loading="lazy"
                      decoding="async"
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: 12,
                        left: 12,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '4px 10px',
                        borderRadius: 999,
                        fontSize: 11.5,
                        fontWeight: 700,
                        background: isCamp ? 'rgba(254, 243, 199, 0.95)' : 'rgba(255, 255, 255, 0.94)',
                        color: isCamp ? '#b45309' : '#1c5fa8',
                        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.14)',
                      }}
                    >
                      {isCamp ? <Megaphone size={12} /> : <BookOpen size={12} />}
                      {post.category}
                    </span>

                    <span
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '4px 9px',
                        borderRadius: 999,
                        fontSize: 11.5,
                        fontWeight: 700,
                        background: 'rgba(15, 23, 42, 0.72)',
                        color: '#ffffff',
                      }}
                    >
                      <Clock size={11} /> {post.readTime || '৩ মিনিট'}
                    </span>
                  </div>

                  <div className="af-blog-card-body">
                    <div>
                      <h2 style={{ fontSize: 17.5, lineHeight: 1.38, color: '#0f172a', marginBottom: 8 }}>
                        {post.title}
                      </h2>

                      <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.65 }}>
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="af-svc-foot">
                      <span style={{ fontSize: 12.5, color: '#64748b', fontWeight: 600 }}>
                        {post.campDate || post.publishedAt}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#0d9488', fontWeight: 700 }}>
                        বিস্তারিত পড়ুন <ArrowRight size={15} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </DiagnosticLayout>
  );
}

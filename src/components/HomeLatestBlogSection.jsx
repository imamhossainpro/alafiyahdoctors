// src/components/HomeLatestBlogSection.jsx
// ==================================================
// 📖 Home Page Latest Health Guide & Awareness Section
// ==================================================
// ✅ Sits cleanly between the Doctors Panel Board and the Footer Map
// ✅ Magazine Split layout: 1 Featured latest post + 3 Compact side cards
// ✅ Auto-updates from Firestore healthPosts (with instant seed fallback)
// ✅ Strictly .no-print & data-html2canvas-ignore — NEVER appears in Print/PDF/PNG
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, BookOpen, Megaphone } from 'lucide-react';
import { DEFAULT_HEALTH_POSTS, getHealthPostCover } from '../data/healthBlogData';
import { getPublishedHealthPosts } from '../services/blogService';

function getCategoryStyle(post) {
  const cat = String(post?.category || '');
  if (post?.type === 'camp' || post?.type === 'notice') {
    return { bg: '#fef3c7', color: '#92400e', border: '#fde68a' };
  }
  if (cat.includes('মাতৃ') || cat.includes('শিশু')) {
    return { bg: '#fdf2f8', color: '#be185d', border: '#fbcfe8' };
  }
  if (cat.includes('ডায়াবেটিস') || cat.includes('হার্ট')) {
    return { bg: '#f0fdfa', color: '#0f766e', border: '#99f6e4' };
  }
  if (cat.includes('ডায়াগনস্টিক')) {
    return { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' };
  }
  return { bg: '#eef8f7', color: '#07547b', border: '#bde3e0' };
}

export default function HomeLatestBlogSection() {
  const [posts, setPosts] = useState(DEFAULT_HEALTH_POSTS);

  useEffect(() => {
    let active = true;
    getPublishedHealthPosts()
      .then((list) => {
        if (active && Array.isArray(list) && list.length > 0) {
          setPosts(list);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const latestPosts = useMemo(() => posts.slice(0, 4), [posts]);

  if (latestPosts.length === 0) return null;

  const featured = latestPosts[0];
  const sidePosts = latestPosts.slice(1, 4);
  const featStyle = getCategoryStyle(featured);
  const isFeatCamp = featured.type === 'camp' || featured.type === 'notice';

  return (
    <section
      className="af-home-blog-wrap no-print"
      data-html2canvas-ignore="true"
      aria-labelledby="home-blog-heading"
    >
      <style>{`
        .af-home-blog-wrap {
          width: 100%;
          max-width: 1440px;
          margin: 0 auto;
          padding: 10px 16px 42px;
          box-sizing: border-box;
          font-family: "Tiro Bangla", 'Noto Sans Bengali', 'Hind Siliguri', Georgia, serif;
        }
        .af-home-blog-inner {
          width: 100%;
          max-width: 1408px;
          margin: 0 auto;
          background: #ffffff;
          border: 1px solid rgba(6, 32, 47, 0.10);
          border-radius: 24px;
          padding: 28px 28px 30px;
          box-shadow: 0 12px 32px -18px rgba(3, 21, 38, 0.14);
        }
        .af-home-blog-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 22px;
          padding-bottom: 16px;
          border-bottom: 1px solid rgba(6, 32, 47, 0.08);
        }
        .af-home-blog-title {
          margin: 0;
          font-size: clamp(22px, 2.5vw, 30px);
          font-weight: 700;
          color: #06202f;
          line-height: 1.28;
        }
        .af-home-blog-sub {
          margin: 5px 0 0;
          font-size: 15px;
          color: #475569;
          line-height: 1.55;
        }
        .af-home-blog-all-btn {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 18px;
          border-radius: 999px;
          background: #06202f;
          color: #d3f498;
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
          transition: background-color 0.18s ease, color 0.18s ease;
        }
        .af-home-blog-all-btn:hover {
          background: #07547b;
          color: #ffffff;
        }
        .af-home-blog-all-btn:focus-visible {
          outline: 2px solid #07547b;
          outline-offset: 2px;
        }

        /* Magazine Split Grid (Mathematically balanced so every 16:9 cover shows 100% uncropped) */
        .af-home-blog-grid {
          display: grid;
          grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.12fr);
          gap: 18px;
          align-items: stretch;
        }

        /* Featured Left Card */
        .af-hb-featured {
          display: flex;
          flex-direction: column;
          background: #f8fbfb;
          border: 1px solid rgba(6, 32, 47, 0.10);
          border-radius: 18px;
          overflow: hidden;
          text-decoration: none;
          color: #06202f;
          transition: border-color 0.18s ease, box-shadow 0.18s ease;
        }
        .af-hb-featured:hover {
          border-color: #07547b;
          box-shadow: 0 14px 32px -14px rgba(3, 21, 38, 0.18);
        }
        .af-hb-featured:focus-visible {
          outline: 2px solid #07547b;
          outline-offset: 2px;
        }
        .af-hb-featured-media {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          background: #e2f1f0;
          overflow: hidden;
        }
        .af-hb-featured-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.3s ease;
        }
        .af-hb-featured:hover .af-hb-featured-media img {
          transform: scale(1.03);
        }
        .af-hb-cat-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 11px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 700;
          line-height: 1.2;
          width: fit-content;
        }
        .af-hb-featured-body {
          padding: 14px 18px 16px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          flex: 1;
          gap: 8px;
        }
        .af-hb-featured-title {
          margin: 8px 0 6px;
          font-size: clamp(18px, 1.8vw, 22px);
          font-weight: 700;
          color: #06202f;
          line-height: 1.38;
        }
        .af-hb-featured-excerpt {
          margin: 0;
          font-size: 14.5px;
          color: #475569;
          line-height: 1.62;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .af-hb-meta-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding-top: 12px;
          border-top: 1px solid rgba(6, 32, 47, 0.08);
          font-size: 13px;
          color: #475569;
        }
        .af-hb-read-cta {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 13.5px;
          font-weight: 700;
          color: #07547b;
        }

        /* Side 3 Full-Bleed Edge-to-Edge 16:9 Cards */
        .af-hb-side-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
          justify-content: space-between;
        }
        .af-hb-side-card {
          display: flex;
          align-items: stretch;
          gap: 0;
          padding: 0;
          background: #f8fbfb;
          border: 1px solid rgba(6, 32, 47, 0.10);
          border-radius: 16px;
          overflow: hidden;
          text-decoration: none;
          color: #06202f;
          flex: 1;
          transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
        }
        .af-hb-side-card:hover {
          background: #ffffff;
          border-color: #07547b;
          box-shadow: 0 10px 24px -12px rgba(3, 21, 38, 0.16);
        }
        .af-hb-side-card:focus-visible {
          outline: 2px solid #07547b;
          outline-offset: 2px;
        }
        .af-hb-side-thumb {
          height: 100%;
          width: auto;
          aspect-ratio: 16 / 9;
          max-width: 50%;
          border-radius: 0;
          overflow: hidden;
          background: #f8fbfb;
          flex-shrink: 0;
          align-self: stretch;
          display: flex;
        }
        .af-hb-side-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: left center;
          display: block;
          transition: transform 0.25s ease;
        }
        .af-hb-side-card:hover .af-hb-side-thumb img {
          transform: scale(1.03);
        }
        .af-hb-side-body {
          min-width: 0;
          flex: 1;
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 8px;
        }
        .af-hb-side-title {
          margin: 6px 0 0;
          font-size: 16px;
          font-weight: 700;
          color: #06202f;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .af-hb-side-foot {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 12.5px;
          color: #475569;
        }

        @media (max-width: 1120px) {
          .af-home-blog-grid {
            grid-template-columns: 1fr;
          }
          .af-hb-side-thumb {
            width: 260px;
            min-width: 260px;
            height: auto;
          }
        }
        @media (max-width: 640px) {
          .af-home-blog-wrap {
            padding: 8px 12px 28px;
          }
          .af-home-blog-inner {
            padding: 18px 14px 20px;
            border-radius: 18px;
          }
          .af-hb-side-card {
            flex-direction: column;
            padding: 0;
          }
          .af-hb-side-thumb {
            width: 100%;
            min-width: 100%;
            aspect-ratio: 16 / 9;
          }
          .af-hb-side-body {
            padding: 12px 14px 14px;
          }
          .af-hb-side-title {
            font-size: 15.5px;
          }
        }
      `}</style>

      <div className="af-home-blog-inner">
        <div className="af-home-blog-head">
          <div>
            <h2 id="home-blog-heading" className="af-home-blog-title">
              আল-আফিয়াহ স্বাস্থ্য গাইড ও সচেতনতা
            </h2>
            <p className="af-home-blog-sub">
              রোগ প্রতিরোধ, পরীক্ষার প্রস্তুতি এবং মা ও শিশুর যত্নে নির্ভরযোগ্য পরামর্শ
            </p>
          </div>
          <Link to="/blog" className="af-home-blog-all-btn">
            <span>সব গাইড দেখুন</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="af-home-blog-grid">
          {/* Left: Featured Latest Post */}
          <Link to={`/blog/${featured.slug}`} className="af-hb-featured">
            <div className="af-hb-featured-media">
              <img
                src={getHealthPostCover(featured)}
                alt={featured.title}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="af-hb-featured-body">
              <div>
                <span
                  className="af-hb-cat-pill"
                  style={{
                    background: featStyle.bg,
                    color: featStyle.color,
                    border: `1px solid ${featStyle.border}`,
                  }}
                >
                  {isFeatCamp ? (
                    <Megaphone size={12} aria-hidden="true" />
                  ) : (
                    <BookOpen size={12} aria-hidden="true" />
                  )}
                  <span>{featured.category}</span>
                </span>
                <h3 className="af-hb-featured-title">{featured.title}</h3>
                <p className="af-hb-featured-excerpt">{featured.excerpt}</p>
              </div>

              <div className="af-hb-meta-row">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Clock size={13} aria-hidden="true" />
                  <span>{featured.readTime || '৩ মিনিট'}</span>
                </span>
                <span className="af-hb-read-cta">
                  <span>সম্পূর্ণ পড়ুন</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
            </div>
          </Link>

          {/* Right: 3 Compact Side Posts */}
          <div className="af-hb-side-list">
            {sidePosts.map((post) => {
              const st = getCategoryStyle(post);
              const isCamp = post.type === 'camp' || post.type === 'notice';
              return (
                <Link key={post.slug} to={`/blog/${post.slug}`} className="af-hb-side-card">
                  <div className="af-hb-side-thumb">
                    <img
                      src={getHealthPostCover(post)}
                      alt={post.title}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="af-hb-side-body">
                    <div>
                      <span
                        className="af-hb-cat-pill"
                        style={{
                          background: st.bg,
                          color: st.color,
                          border: `1px solid ${st.border}`,
                          padding: '2px 9px',
                          fontSize: 11.5,
                        }}
                      >
                        {isCamp ? (
                          <Megaphone size={11} aria-hidden="true" />
                        ) : (
                          <BookOpen size={11} aria-hidden="true" />
                        )}
                        <span>{post.category}</span>
                      </span>
                      <h3 className="af-hb-side-title">{post.title}</h3>
                    </div>

                    <div className="af-hb-side-foot">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} aria-hidden="true" />
                        <span>{post.readTime || '৩ মিনিট'}</span>
                      </span>
                      <span className="af-hb-read-cta" style={{ fontSize: 13 }}>
                        <span>পড়ুন</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

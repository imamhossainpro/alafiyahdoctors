// src/components/diagnostics/HealthBlogDetailPage.jsx
// ==================================================
// 📖 Individual Bengali Health Tip / Medical Camp Notice Page (/blog/:slug)
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Share2,
  PhoneCall,
  CalendarPlus,
  FlaskConical,
  CheckCircle2,
  Megaphone,
  BookOpen,
  MessageCircle,
} from 'lucide-react';
import DiagnosticLayout from './DiagnosticLayout';
import LinkedPhoneText from '../ui/LinkedPhoneText';
import { DEFAULT_HEALTH_POSTS, getHealthPostCover } from '../../data/healthBlogData';
import { getServiceBySlug } from '../../data/diagnosticsData';
import { getPublishedHealthPosts } from '../../services/blogService';
import { applyPageSEO } from '../../utils/seoMeta';

export default function HealthBlogDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [posts, setPosts] = useState(DEFAULT_HEALTH_POSTS);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  useEffect(() => {
    getPublishedHealthPosts()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) setPosts(list);
      })
      .catch(() => {});
  }, []);

  const post = useMemo(
    () => posts.find((p) => p.slug === slug) || null,
    [posts, slug]
  );

  const relatedService = useMemo(
    () => (post?.relatedServiceSlug ? getServiceBySlug(post.relatedServiceSlug) : null),
    [post]
  );

  const relatedPosts = useMemo(
    () => posts.filter((p) => p.slug !== slug).slice(0, 3),
    [posts, slug]
  );

  useEffect(() => {
    if (!post) return;
    const url = `https://doctors.alafiyahhospital.com/blog/${post.slug}`;
    applyPageSEO({
      title: `${post.title} | আল-আফিয়াহ হসপিটাল, চট্টগ্রাম`,
      description: post.excerpt,
      path: `/blog/${post.slug}`,
      image: post.imageUrl || undefined,
      keywords: post.keywords || 'bangla health tips chattogram, al-afiyah hospital bakalia',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': post.type === 'camp' ? 'Event' : 'Article',
            headline: post.title,
            name: post.title,
            description: post.excerpt,
            image: [post.imageUrl, post.realPhotoUrl]
              .filter(Boolean)
              .map((img) =>
                /^https?:\/\//i.test(img)
                  ? img
                  : `https://doctors.alafiyahhospital.com${img.startsWith('/') ? img : `/${img}`}`
              ),
            datePublished: post.publishedAt,
            inLanguage: 'bn-BD',
            author: {
              '@type': 'Organization',
              name: post.authorName || 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিঃ',
            },
            publisher: {
              '@type': 'Organization',
              name: 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিঃ',
              url: 'https://doctors.alafiyahhospital.com',
              logo: { '@type': 'ImageObject', url: 'https://doctors.alafiyahhospital.com/pwa-512x512.png' },
            },
            mainEntityOfPage: url,
          },
          ...(Array.isArray(post.faqs) && post.faqs.length > 0
            ? [
                {
                  '@type': 'FAQPage',
                  mainEntity: post.faqs.map((f) => ({
                    '@type': 'Question',
                    name: f.q,
                    acceptedAnswer: { '@type': 'Answer', text: f.a },
                  })),
                },
              ]
            : []),
        ],
      },
    });
  }, [post]);

  const handleShare = async () => {
    const url = `https://doctors.alafiyahhospital.com/blog/${post?.slug || ''}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: post?.title || '', text: post?.excerpt || '', url });
        return;
      } catch {
        // fallback copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('লিংকটি কপি করুন:', url);
    }
  };

  if (!post) {
    return (
      <DiagnosticLayout>
        <div className="af-wrap" style={{ padding: '80px 24px', textAlign: 'center' }}>
          <h2 style={{ fontSize: 24, marginBottom: 10 }}>আর্টিকেলটি পাওয়া যায়নি</h2>
          <p style={{ color: '#64748b', marginBottom: 22 }}>
            অনুগ্রহ করে সকল হেলথ টিপস ও মেডিকেল ক্যাম্প তালিকা দেখুন।
          </p>
          <button type="button" className="af-btn-primary" onClick={() => navigate('/blog')}>
            সকল পোস্ট দেখুন
          </button>
        </div>
      </DiagnosticLayout>
    );
  }

  const isCamp = post.type === 'camp' || post.type === 'notice';
  const blocks = String(post.content || '').split(/\n{2,}/);

  return (
    <DiagnosticLayout>
      {/* Editorial Article Header */}
      <section className="af-hero af-hero--compact">
        <div className="af-wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
            <button type="button" className="af-back-pill" onClick={() => navigate('/blog')}>
              <ArrowLeft size={14} /> সকল হেলথ টিপস ও ক্যাম্প
            </button>
            <button type="button" className="af-btn-outline" onClick={handleShare} style={{ padding: '7px 14px', fontSize: 13.5 }}>
              <Share2 size={14} /> {copied ? 'লিংক কপি হয়েছে!' : 'শেয়ার করুন'}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 12px',
                borderRadius: 999,
                fontSize: 12.5,
                fontWeight: 700,
                background: isCamp ? '#fef3c7' : '#eef5fc',
                color: isCamp ? '#b45309' : '#1c5fa8',
              }}
            >
              {isCamp ? <Megaphone size={13} /> : <BookOpen size={13} />}
              {post.category}
            </span>
            <span style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>
              {post.authorName || 'আল-আফিয়াহ মেডিকেল ডেস্ক'}
            </span>
            <span style={{ fontSize: 13, color: '#64748b' }}>• {post.publishedAt}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#0f766e', fontWeight: 600 }}>
              <Clock size={13} /> {post.readTime || '৩ মিনিট'}
            </span>
          </div>

          <h1 style={{ fontSize: 'clamp(24px, 3.6vw, 38px)', lineHeight: 1.28, maxWidth: 860, marginBottom: 12 }}>
            {post.title}
          </h1>
          <p className="af-hero-lead" style={{ maxWidth: 780 }}>
            {post.excerpt}
          </p>
        </div>
      </section>

      <div className="af-wrap">
        <div className="af-detail-workspace">
          {/* Left Article Body */}
          <article className="af-panel af-panel--pad" style={{ padding: '30px 28px' }}>
            <div
              style={{
                width: '100%',
                aspectRatio: '16 / 9',
                borderRadius: 16,
                overflow: 'hidden',
                marginBottom: 22,
                border: '1px solid #e2e8f0',
                background: '#f1f5f9',
              }}
            >
              <img
                src={getHealthPostCover(post)}
                alt={post.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>
            {isCamp && (post.campDate || post.campVenue) && (
              <div
                style={{
                  marginBottom: 24,
                  padding: 18,
                  borderRadius: 16,
                  background: '#eef5fc',
                  border: '1px solid #c8def5',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <strong style={{ fontSize: 15.5, color: '#1c5fa8' }}>ক্যাম্প / ইভেন্টের সময় ও স্থান</strong>
                {post.campDate && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14.5, color: '#0f172a', fontWeight: 600 }}>
                    <Calendar size={16} color="#1c5fa8" /> {post.campDate}
                    {post.campTime ? ` (${post.campTime})` : ''}
                  </div>
                )}
                {post.campVenue && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#334155' }}>
                    <MapPin size={16} color="#0d9488" /> {post.campVenue}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, fontSize: 16, color: '#1e293b', lineHeight: 1.85 }}>
              {blocks.map((block, idx) => {
                const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
                const isBulletBlock = lines.length > 0 && lines.every((l) => l.startsWith('- '));

                if (isBulletBlock) {
                  return (
                    <ul
                      key={idx}
                      style={{
                        listStyle: 'none',
                        padding: '14px 18px',
                        margin: 0,
                        borderRadius: 14,
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      {lines.map((line, i) => (
                        <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 15, lineHeight: 1.7 }}>
                          <CheckCircle2 size={17} color="#0d9488" style={{ flexShrink: 0, marginTop: 4 }} />
                          <span><LinkedPhoneText text={line.slice(2)} /></span>
                        </li>
                      ))}
                    </ul>
                  );
                }

                // Heading + bullets inside same block
                if (lines.length > 1 && lines.slice(1).every((l) => l.startsWith('- '))) {
                  return (
                    <div key={idx}>
                      <h2 style={{ fontSize: 19, color: '#0f172a', marginBottom: 10 }}>{lines[0]}</h2>
                      <ul
                        style={{
                          listStyle: 'none',
                          padding: '14px 18px',
                          margin: 0,
                          borderRadius: 14,
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 9,
                        }}
                      >
                        {lines.slice(1).map((line, i) => (
                          <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 15, lineHeight: 1.7 }}>
                            <CheckCircle2 size={17} color="#0d9488" style={{ flexShrink: 0, marginTop: 4 }} />
                            <span>{line.slice(2)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                }

                // Short heading line + body paragraph
                if (lines.length > 1 && lines[0].length < 95 && lines[0].endsWith(':')) {
                  return (
                    <div key={idx}>
                      <h2 style={{ fontSize: 19, color: '#1c5fa8', marginBottom: 6 }}>{lines[0]}</h2>
                      <p style={{ margin: 0 }}><LinkedPhoneText text={lines.slice(1).join(' ')} /></p>
                    </div>
                  );
                }

                return (
                  <p key={idx} style={{ margin: 0, whiteSpace: 'pre-line' }}>
                    <LinkedPhoneText text={block} />
                  </p>
                );
              })}
            </div>

            {post.realPhotoUrl && (
              <figure
                style={{
                  margin: '26px 0 0',
                  borderRadius: 16,
                  overflow: 'hidden',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                }}
              >
                <img
                  src={post.realPhotoUrl}
                  alt={post.realPhotoCaption || post.title}
                  loading="lazy"
                  style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
                />
                {post.realPhotoCaption && (
                  <figcaption
                    style={{
                      padding: '10px 14px',
                      fontSize: 13,
                      color: '#334155',
                      fontWeight: 600,
                      borderTop: '1px solid #e2e8f0',
                    }}
                  >
                    🏥 {post.realPhotoCaption}
                  </figcaption>
                )}
              </figure>
            )}

            {Array.isArray(post.faqs) && post.faqs.length > 0 && (
              <section
                style={{
                  marginTop: 28,
                  padding: '18px 20px',
                  borderRadius: 16,
                  background: '#f0fdfa',
                  border: '1px solid #99f6e4',
                }}
              >
                <h2 style={{ fontSize: 19, color: '#0F2942', margin: '0 0 14px' }}>
                  ❓ সাধারণ প্রশ্নোত্তর (FAQ)
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {post.faqs.map((f, i) => (
                    <div
                      key={i}
                      style={{
                        background: '#ffffff',
                        borderRadius: 12,
                        padding: '13px 15px',
                        border: '1px solid #ccfbf1',
                      }}
                    >
                      <h3 style={{ margin: '0 0 6px', fontSize: 15.5, color: '#0D7C73' }}>{f.q}</h3>
                      <p style={{ margin: 0, fontSize: 14.5, color: '#334155', lineHeight: 1.7 }}><LinkedPhoneText text={f.a} /></p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div
              style={{
                marginTop: 28,
                padding: '14px 16px',
                borderRadius: 12,
                background: '#fffbeb',
                border: '1px solid #fde68a',
                fontSize: 13.5,
                color: '#92400e',
                lineHeight: 1.65,
              }}
            >
              <strong>সতর্কতা:</strong> এই লেখাটি সাধারণ স্বাস্থ্য সচেতনতার জন্য। যেকোনো রোগের চিকিৎসা বা ওষুধের জন্য অবশ্যই অভিজ্ঞ বিশেষজ্ঞ ডাক্তারের পরামর্শ নিন।
            </div>
          </article>

          {/* Right Sticky Conversion Sidebar */}
          <aside className="af-sidebar">
            <div className="af-panel af-panel--pad" style={{ padding: 22 }}>
              <h3 style={{ fontSize: 18, marginBottom: 6 }}>ডাক্তারের পরামর্শ বা পরীক্ষা দরকার?</h3>
              <p style={{ fontSize: 13.5, color: '#64748b', lineHeight: 1.65, marginBottom: 16 }}>
                <LinkedPhoneText text="আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে ১ মিনিটে বিশেষজ্ঞ ডাক্তারের সিরিয়াল বা ডায়াগনস্টিক টেস্ট বুক করুন।" />
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Link to="/booking" className="af-btn-primary" style={{ width: '100%', padding: '12px 16px' }}>
                  <CalendarPlus size={16} /> ডাক্তার সিরিয়াল নিন
                </Link>

                {relatedService && (
                  <Link
                    to={`/diagnostics/${relatedService.slug}`}
                    className="af-btn-emerald"
                    style={{ width: '100%', padding: '11px 16px' }}
                  >
                    <FlaskConical size={16} /> {relatedService.nameEn} দেখুন
                  </Link>
                )}

                <a
                  href={`https://wa.me/8801886776512?text=${encodeURIComponent(
                    `আসসালামু আলাইকুম! "${post.title}" পড়ে আমি আল-আফিয়াহ হসপিটালে পরামর্শ/পরীক্ষা সম্পর্কে জানতে চাই।`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: '100%',
                    padding: '10.5px 14px',
                    borderRadius: 11,
                    background: '#f0fdf4',
                    border: '1px solid #bbf7d0',
                    color: '#15803d',
                    fontSize: 14,
                    fontWeight: 700,
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 7,
                  }}
                >
                  <MessageCircle size={16} /> WhatsApp-এ জিজ্ঞাসা করুন
                </a>

                <a
                  href="tel:01886776512"
                  style={{
                    padding: '11px 14px',
                    borderRadius: 12,
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    textDecoration: 'none',
                    color: '#0f172a',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13, color: '#475569', fontWeight: 600 }}>
                    <PhoneCall size={14} color="#1c5fa8" /> হটলাইন
                  </span>
                  <strong style={{ fontSize: 14, color: '#1c5fa8' }}>০১৮৮৬-৭৭৬৫১২</strong>
                </a>
              </div>
            </div>

            {relatedPosts.length > 0 && (
              <div className="af-panel" style={{ padding: 20 }}>
                <h3 style={{ fontSize: 16, marginBottom: 12 }}>আরও স্বাস্থ্য পরামর্শ</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {relatedPosts.map((rp) => (
                    <Link
                      key={rp.slug}
                      to={`/blog/${rp.slug}`}
                      style={{
                        display: 'block',
                        padding: '10px 12px',
                        borderRadius: 12,
                        background: '#f8fafc',
                        border: '1px solid #edf2f7',
                        textDecoration: 'none',
                      }}
                    >
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a', lineHeight: 1.4 }}>
                        {rp.title}
                      </div>
                      <div style={{ fontSize: 12, color: '#0d9488', fontWeight: 600, marginTop: 4, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        পড়ুন <ArrowRight size={12} />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </DiagnosticLayout>
  );
}

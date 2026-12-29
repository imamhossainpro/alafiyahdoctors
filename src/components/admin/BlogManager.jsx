// src/components/admin/BlogManager.jsx
// ==================================================
// 📢 Admin CMS — Bengali Health Tips Blog & Medical Camp Notices
// ==================================================
import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Plus,
  RefreshCw,
  ExternalLink,
  Edit3,
  Trash2,
  Save,
  X,
  Search,
  Megaphone,
  BookOpen,
  Calendar,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { BLOG_CATEGORIES, getHealthPostCover } from '../../data/healthBlogData';
import { DIAGNOSTIC_SERVICES } from '../../data/diagnosticsData';
import SmartImageUploader from './SmartImageUploader';
import {
  getAllHealthPostsAdmin,
  saveHealthPost,
  deleteHealthPost,
  slugifyBlogTitle,
} from '../../services/blogService';

const EMPTY_FORM = {
  slug: '',
  type: 'article',
  category: 'স্বাস্থ্য পরামর্শ',
  title: '',
  imageUrl: '',
  excerpt: '',
  content: '',
  readTime: '৩ মিনিট',
  publishedAt: new Date().toISOString().slice(0, 10),
  authorName: 'আল-আফিয়াহ মেডিকেল ডেস্ক',
  relatedServiceSlug: '',
  campDate: '',
  campTime: '',
  campVenue: 'আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম',
  keywords: '',
  featured: false,
  published: true,
};

const CATEGORY_OPTIONS = BLOG_CATEGORIES.filter((c) => c.id !== 'all');

export default function BlogManager({ hospitalId = 'alafiyah_main', user }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filterType, setFilterType] = useState('all'); // all | article | camp | draft
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(false);
  const [editingIsExisting, setEditingIsExisting] = useState(false);
  const [showOptimizerTool, setShowOptimizerTool] = useState(false);
  const [optimizerDemoUrl, setOptimizerDemoUrl] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugLocked, setSlugLocked] = useState(false);
  const [notice, setNotice] = useState(null); // { type: 'success' | 'error', text: string }

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllHealthPostsAdmin(hospitalId);
      setPosts(data);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err?.message || 'ব্লগ পোস্ট লোড করা যায়নি।',
      });
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    let mounted = true;
    getAllHealthPostsAdmin(hospitalId)
      .then((data) => {
        if (mounted) setPosts(data);
      })
      .catch((err) => {
        if (mounted) {
          setNotice({
            type: 'error',
            text: err?.message || 'ব্লগ পোস্ট লোড করা যায়নি।',
          });
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [hospitalId]);

  const stats = useMemo(() => {
    const total = posts.length;
    const publishedCount = posts.filter((p) => p.published !== false).length;
    const campsCount = posts.filter((p) => p.type === 'camp' || p.type === 'notice').length;
    const articlesCount = posts.filter((p) => p.type !== 'camp' && p.type !== 'notice').length;
    return { total, publishedCount, campsCount, articlesCount };
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (filterType === 'article' && (p.type === 'camp' || p.type === 'notice')) return false;
      if (filterType === 'camp' && p.type !== 'camp' && p.type !== 'notice') return false;
      if (filterType === 'draft' && p.published !== false) return false;
      if (!q) return true;
      return (
        String(p.title || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q) ||
        String(p.slug || '').toLowerCase().includes(q) ||
        String(p.keywords || '').toLowerCase().includes(q)
      );
    });
  }, [posts, filterType, search]);

  const openNewPost = (presetType = 'article') => {
    setNotice(null);
    setEditingIsExisting(false);
    setSlugLocked(false);
    setForm({
      ...EMPTY_FORM,
      type: presetType,
      category: presetType === 'camp' || presetType === 'notice' ? 'মেডিকেল ক্যাম্প ও নোটিশ' : 'স্বাস্থ্য পরামর্শ',
      publishedAt: new Date().toISOString().slice(0, 10),
      authorName: user?.name || 'আল-আফিয়াহ মেডিকেল ডেস্ক',
      featured: presetType === 'camp',
    });
    setEditing(true);
  };

  const openEditPost = (post) => {
    setNotice(null);
    setEditingIsExisting(true);
    setSlugLocked(true);
    setForm({
      slug: post.slug || '',
      type: post.type || 'article',
      category: post.category || 'স্বাস্থ্য পরামর্শ',
      title: post.title || '',
      imageUrl: post.imageUrl || '',
      excerpt: post.excerpt || '',
      content: post.content || '',
      readTime: post.readTime || '৩ মিনিট',
      publishedAt: post.publishedAt || new Date().toISOString().slice(0, 10),
      authorName: post.authorName || 'আল-আফিয়াহ মেডিকেল ডেস্ক',
      relatedServiceSlug: post.relatedServiceSlug || '',
      campDate: post.campDate || '',
      campTime: post.campTime || '',
      campVenue: post.campVenue || 'আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম',
      keywords: post.keywords || '',
      featured: Boolean(post.featured),
      published: post.published !== false,
    });
    setEditing(true);
  };

  const handleFieldChange = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'type') {
        if ((value === 'camp' || value === 'notice') && prev.category === 'স্বাস্থ্য পরামর্শ') {
          next.category = 'মেডিকেল ক্যাম্প ও নোটিশ';
        }
      }
      if (field === 'title' && !slugLocked && !editingIsExisting) {
        const auto = slugifyBlogTitle(value);
        if (!auto.startsWith('health-tip-')) {
          next.slug = auto;
        }
      }
      return next;
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setNotice(null);
    setSaving(true);
    try {
      const saved = await saveHealthPost(hospitalId, form, user);
      setNotice({
        type: 'success',
        text: `পোস্ট সংরক্ষিত হয়েছে! পাবলিক লিংক: /blog/${saved.slug}`,
      });
      setEditing(false);
      await loadPosts();
    } catch (err) {
      const msg = String(err?.message || '');
      const isPerm = msg.toLowerCase().includes('permission') || err?.code === 'permission-denied';
      setNotice({
        type: 'error',
        text: isPerm
          ? 'Firestore Permission Error: Firebase Console-এ নতুন firestore.rules (healthPosts) পাবলিশ করুন।'
          : msg || 'পোস্ট সংরক্ষণ করা যায়নি।',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (post) => {
    setNotice(null);
    try {
      await saveHealthPost(
        hospitalId,
        { ...post, published: post.published === false },
        user
      );
      setNotice({
        type: 'success',
        text: post.published === false ? 'পোস্টটি প্রকাশিত হয়েছে।' : 'পোস্টটি ড্রাফটে (লুকানো) রাখা হয়েছে।',
      });
      await loadPosts();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err?.message || 'স্ট্যাটাস আপডেট করা যায়নি।',
      });
    }
  };

  const handleDelete = async (post) => {
    if (post.isSeed) {
      setNotice({
        type: 'error',
        text: 'এটি ডিফল্ট SEO স্টার্টার পোস্ট। লুকাতে চাইলে "ড্রাফট করুন" বাটনে ক্লিক করুন অথবা এডিট করে পরিবর্তন করুন।',
      });
      return;
    }
    if (!window.confirm(`"${post.title}" পোস্টটি কি নিশ্চিতভাবে মুছে ফেলবেন?`)) return;
    setNotice(null);
    try {
      await deleteHealthPost(hospitalId, post.slug);
      setNotice({ type: 'success', text: 'পোস্টটি মুছে ফেলা হয়েছে।' });
      await loadPosts();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err?.message || 'পোস্ট মুছে ফেলা যায়নি।',
      });
    }
  };

  const isCampOrNotice = form.type === 'camp' || form.type === 'notice';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header Bar */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '14px',
          padding: '18px 20px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Megaphone size={20} color="#0d9488" />
            বাংলা হেলথ টিপস ব্লগ ও মেডিকেল ক্যাম্প নোটিশ
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
            প্রতিটি পোস্ট গুগল SEO (Article/Event Schema + Sitemap) সাপোর্টসহ প্রকাশিত হয়।
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <a
            href="/blog"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 13px',
              borderRadius: '9px',
              border: '1px solid #cbd5e1',
              background: '#f8fafc',
              color: '#0f172a',
              fontSize: '13px',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            পাবলিক ব্লগ <ExternalLink size={14} />
          </a>

          <button
            type="button"
            onClick={loadPosts}
            disabled={loading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 12px',
              borderRadius: '9px',
              border: '1px solid #cbd5e1',
              background: '#fff',
              color: '#334155',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <RefreshCw size={14} /> রিফ্রেশ
          </button>

          <button
            type="button"
            onClick={() => setShowOptimizerTool((v) => !v)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 13px',
              borderRadius: '9px',
              border: '1px solid #99f6e4',
              background: showOptimizerTool ? '#0f766e' : '#f0fdfa',
              color: showOptimizerTool ? '#ffffff' : '#0f766e',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <Sparkles size={14} /> ছবি অপটিমাইজার
          </button>

          <button
            type="button"
            onClick={() => openNewPost('camp')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '9px',
              border: 'none',
              background: '#d97706',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <Calendar size={14} /> + ক্যাম্প / নোটিশ
          </button>

          <button
            type="button"
            onClick={() => openNewPost('article')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '9px',
              border: 'none',
              background: '#0d9488',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <Plus size={15} /> নতুন হেলথ টিপস
          </button>
        </div>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '10px',
            border: `1px solid ${notice.type === 'success' ? '#86efac' : '#fca5a5'}`,
            background: notice.type === 'success' ? '#f0fdf4' : '#fef2f2',
            color: notice.type === 'success' ? '#166534' : '#991b1b',
            fontSize: '13.5px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            {notice.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
            {notice.text}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'inherit' }}
            aria-label="বন্ধ করুন"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Standalone TinyPNG-style Image Optimizer Drawer */}
      {showOptimizerTool && (
        <div
          style={{
            background: '#ffffff',
            border: '2px solid #0d9488',
            borderRadius: '14px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <strong style={{ fontSize: 15, color: '#0f172a', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={16} color="#0d9488" /> স্মার্ট ইমেজ অপটিমাইজার (TinyPNG-স্টাইল WebP কম্প্রেসর)
            </strong>
            <button
              type="button"
              onClick={() => setShowOptimizerTool(false)}
              style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, width: 30, height: 30, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={15} />
            </button>
          </div>
          <SmartImageUploader
            value={optimizerDemoUrl}
            onChange={setOptimizerDemoUrl}
            defaultPreset="blog"
            label="যেকোনো বড় ছবি অপটিমাইজ ও আপলোড করে লিংক / ফাইল নিন"
          />
        </div>
      )}

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
        {[
          { label: 'মোট পোস্ট', value: stats.total, color: '#0f172a', bg: '#f8fafc' },
          { label: 'প্রকাশিত (লাইভ)', value: stats.publishedCount, color: '#0f766e', bg: '#f0fdfa' },
          { label: 'স্বাস্থ্য পরামর্শ', value: stats.articlesCount, color: '#1d4ed8', bg: '#eff6ff' },
          { label: 'মেডিকেল ক্যাম্প ও নোটিশ', value: stats.campsCount, color: '#b45309', bg: '#fffbeb' },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              background: s.bg,
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '14px 16px',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>{s.label}</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: s.color, marginTop: '4px' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Editor Form Panel */}
      {editing && (
        <form
          onSubmit={handleSave}
          style={{
            background: '#ffffff',
            border: '2px solid #0d9488',
            borderRadius: '14px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            boxShadow: '0 10px 28px rgba(15, 23, 42, 0.08)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Edit3 size={17} color="#0d9488" />
              {editingIsExisting ? 'পোস্ট এডিট করুন' : 'নতুন পোস্ট / ক্যাম্প নোটিশ তৈরি করুন'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(false)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '6px 12px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                cursor: 'pointer',
                fontSize: '12.5px',
                fontWeight: 600,
                fontFamily: 'inherit',
              }}
            >
              <X size={14} /> বাতিল
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div>
              <label style={labelStyle}>পোস্টের ধরন *</label>
              <select
                value={form.type}
                onChange={(e) => handleFieldChange('type', e.target.value)}
                style={inputStyle}
              >
                <option value="article">📘 স্বাস্থ্য পরামর্শ (Health Tip)</option>
                <option value="camp">🏕️ ফ্রি / বিশেষ মেডিকেল ক্যাম্প</option>
                <option value="notice">📢 হাসপাতাল নোটিশ / ঘোষণা</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>ক্যাটাগরি *</label>
              <select
                value={form.category}
                onChange={(e) => handleFieldChange('category', e.target.value)}
                style={inputStyle}
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.id} value={c.label}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>প্রকাশের তারিখ</label>
              <input
                type="date"
                value={form.publishedAt}
                onChange={(e) => handleFieldChange('publishedAt', e.target.value)}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>পড়ার সময়</label>
              <input
                type="text"
                value={form.readTime}
                onChange={(e) => handleFieldChange('readTime', e.target.value)}
                placeholder="যেমন: ৩ মিনিট"
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>শিরোনাম (বাংলায় লিখুন — গুগল সার্চের জন্য স্পষ্ট রাখুন) *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              placeholder="যেমন: ডেঙ্গু জ্বর হলে কখন কোন রক্ত পরীক্ষা (NS1, CBC) করাবেন?"
              style={inputStyle}
            />
          </div>

          <SmartImageUploader
            value={form.imageUrl}
            onChange={(url) => handleFieldChange('imageUrl', url)}
            defaultPreset="blog"
            label="পোস্ট / ক্যাম্পের কভার ছবি (অটো TinyPNG WebP অপটিমাইজেশন)"
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
            <div>
              <label style={labelStyle}>
                SEO URL Slug (ইংরেজি অক্ষর ও হাইফেন, যেমন: dengue-blood-test-guide)
              </label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="text"
                  value={form.slug}
                  disabled={editingIsExisting}
                  onChange={(e) => {
                    setSlugLocked(true);
                    handleFieldChange('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                  }}
                  placeholder="auto-generated-slug"
                  style={{
                    ...inputStyle,
                    background: editingIsExisting ? '#f1f5f9' : '#fff',
                  }}
                />
                {!editingIsExisting && (
                  <button
                    type="button"
                    onClick={() => {
                      setSlugLocked(true);
                      handleFieldChange('slug', slugifyBlogTitle(form.title));
                    }}
                    style={{
                      padding: '8px 11px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      fontFamily: 'inherit',
                    }}
                  >
                    অটো
                  </button>
                )}
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '4px' }}>
                লিংক: <code>/blog/{form.slug || 'auto-slug'}</code>
              </div>
            </div>

            <div>
              <label style={labelStyle}>সম্পর্কিত ডায়াগনস্টিক সেবা (ঐচ্ছিক — কনভার্সন লিংক)</label>
              <select
                value={form.relatedServiceSlug}
                onChange={(e) => handleFieldChange('relatedServiceSlug', e.target.value)}
                style={inputStyle}
              >
                <option value="">-- কোনোটি নয় --</option>
                {DIAGNOSTIC_SERVICES.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.nameBn} ({s.nameEn})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isCampOrNotice && (
            <div
              style={{
                background: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: '12px',
                padding: '14px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: '12px',
              }}
            >
              <div>
                <label style={labelStyle}>🏕️ ক্যাম্পের তারিখ</label>
                <input
                  type="text"
                  value={form.campDate}
                  onChange={(e) => handleFieldChange('campDate', e.target.value)}
                  placeholder="যেমন: প্রতি শুক্রবার / ২০ ডিসেম্বর ২০২৬"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>⏰ সময়</label>
                <input
                  type="text"
                  value={form.campTime}
                  onChange={(e) => handleFieldChange('campTime', e.target.value)}
                  placeholder="যেমন: সকাল ৯:০০ – দুপুর ১:০০"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>📍 স্থান</label>
                <input
                  type="text"
                  value={form.campVenue}
                  onChange={(e) => handleFieldChange('campVenue', e.target.value)}
                  placeholder="আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম"
                  style={inputStyle}
                />
              </div>
            </div>
          )}

          <div>
            <label style={labelStyle}>সংক্ষিপ্ত বিবরণ / সারাংশ (Google Meta Description — ২ লাইন)</label>
            <textarea
              rows={2}
              value={form.excerpt}
              onChange={(e) => handleFieldChange('excerpt', e.target.value)}
              placeholder="রোগীরা গুগলে সার্চ করলে এই সংক্ষিপ্ত বিবরণ দেখতে পাবে..."
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>

          <div>
            <label style={labelStyle}>
              বিস্তারিত লেখা * (নতুন প্যারাগ্রাফের জন্য ফাঁকা লাইন দিন, বুলেট পয়েন্টের জন্য লাইনের শুরুতে <code>- </code> লিখুন)
            </label>
            <textarea
              required
              rows={10}
              value={form.content}
              onChange={(e) => handleFieldChange('content', e.target.value)}
              placeholder={`উদাহরণ:\nপ্রথম প্যারাগ্রাফ এখানে লিখুন...\n\nলক্ষণসমূহ:\n- প্রথম লক্ষণ\n- দ্বিতীয় লক্ষণ`}
              style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.7 }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
            <div>
              <label style={labelStyle}>লেখক / মেডিকেল ডেস্ক</label>
              <input
                type="text"
                value={form.authorName}
                onChange={(e) => handleFieldChange('authorName', e.target.value)}
                placeholder="আল-আফিয়াহ মেডিকেল ডেস্ক"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Google SEO কীওয়ার্ড (কমা দিয়ে আলাদা করুন)</label>
              <input
                type="text"
                value={form.keywords}
                onChange={(e) => handleFieldChange('keywords', e.target.value)}
                placeholder="dengue test chattogram, cbc test bakalia, ডেঙ্গু পরীক্ষা"
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', alignItems: 'center', paddingTop: '4px' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: 600, color: '#0f172a', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => handleFieldChange('published', e.target.checked)}
              />
              পাবলিকলি প্রকাশিত রাখুন (ওয়েবসাইট ও গুগলে দেখাবে)
            </label>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: 600, color: '#b45309', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => handleFieldChange('featured', e.target.checked)}
              />
              <Sparkles size={15} /> ফিচার্ড / উপরে পিন করুন
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid #e2e8f0', paddingTop: '14px' }}>
            <button
              type="button"
              onClick={() => setEditing(false)}
              style={{
                padding: '10px 16px',
                borderRadius: '9px',
                border: '1px solid #cbd5e1',
                background: '#fff',
                color: '#334155',
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '10px 20px',
                borderRadius: '9px',
                border: 'none',
                background: saving ? '#94a3b8' : '#0d9488',
                color: '#fff',
                fontWeight: 700,
                cursor: saving ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <Save size={15} /> {saving ? 'সংরক্ষণ হচ্ছে...' : 'পোস্ট পাবলিশ / সেভ করুন'}
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div
        style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '12px 14px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {[
            { id: 'all', label: `সব (${posts.length})` },
            { id: 'article', label: `স্বাস্থ্য পরামর্শ (${stats.articlesCount})` },
            { id: 'camp', label: `ক্যাম্প ও নোটিশ (${stats.campsCount})` },
            { id: 'draft', label: `ড্রাফট (${posts.length - stats.publishedCount})` },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterType(f.id)}
              style={{
                padding: '6px 12px',
                borderRadius: '999px',
                border: '1px solid',
                borderColor: filterType === f.id ? '#0d9488' : '#cbd5e1',
                background: filterType === f.id ? '#0d9488' : '#fff',
                color: filterType === f.id ? '#fff' : '#334155',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: '220px', flex: '0 1 280px' }}>
          <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="পোস্ট বা কীওয়ার্ড খুঁজুন..."
            style={{ ...inputStyle, paddingLeft: '32px', fontSize: '13px' }}
          />
        </div>
      </div>

      {/* Posts List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {loading ? (
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '40px', textAlign: 'center', color: '#64748b' }}>
            পোস্ট লোড হচ্ছে...
          </div>
        ) : filteredPosts.length === 0 ? (
          <div style={{ background: '#fff', border: '1px dashed #cbd5e1', borderRadius: '12px', padding: '40px', textAlign: 'center', color: '#64748b' }}>
            কোনো পোস্ট পাওয়া যায়নি। উপরের "নতুন হেলথ টিপস" বা "+ ক্যাম্প / নোটিশ" বাটনে ক্লিক করে পোস্ট লিখুন।
          </div>
        ) : (
          filteredPosts.map((post) => {
            const isCamp = post.type === 'camp' || post.type === 'notice';
            const isLive = post.published !== false;
            return (
              <div
                key={post.slug}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderLeft: `4px solid ${isCamp ? '#d97706' : '#0d9488'}`,
                  borderRadius: '12px',
                  padding: '14px 16px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 360px', minWidth: 0 }}>
                  <img
                    src={getHealthPostCover(post)}
                    alt={post.title}
                    style={{
                      width: 84,
                      height: 52,
                      borderRadius: 8,
                      objectFit: 'cover',
                      border: '1px solid #e2e8f0',
                      flexShrink: 0,
                      background: '#f1f5f9',
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '6px', alignItems: 'center' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '2px 9px',
                        borderRadius: '999px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        background: isCamp ? '#fef3c7' : '#ccfbf1',
                        color: isCamp ? '#92400e' : '#0f766e',
                      }}
                    >
                      {isCamp ? <Megaphone size={12} /> : <BookOpen size={12} />}
                      {post.category}
                    </span>

                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '999px',
                        fontSize: '11px',
                        fontWeight: 700,
                        background: isLive ? '#dcfce7' : '#f1f5f9',
                        color: isLive ? '#166534' : '#475569',
                      }}
                    >
                      {isLive ? 'প্রকাশিত' : 'ড্রাফট'}
                    </span>

                    {post.featured && (
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: '999px',
                          fontSize: '11px',
                          fontWeight: 700,
                          background: '#ede9fe',
                          color: '#5b21b6',
                        }}
                      >
                        ★ ফিচার্ড
                      </span>
                    )}

                    {post.isSeed && (
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: '999px',
                          fontSize: '11px',
                          fontWeight: 600,
                          background: '#eff6ff',
                          color: '#1d4ed8',
                        }}
                      >
                        SEO স্টার্টার
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', lineHeight: 1.4 }}>
                    {post.title}
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <span>📅 {post.publishedAt || '—'}</span>
                    <span>🔗 /blog/{post.slug}</span>
                    {post.campDate && <span>🏕️ {post.campDate}</span>}
                  </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                  <a
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={actionLinkStyle}
                  >
                    দেখুন <ExternalLink size={13} />
                  </a>

                  <button
                    type="button"
                    onClick={() => openEditPost(post)}
                    style={{ ...actionBtnStyle, color: '#1d4ed8', borderColor: '#bfdbfe', background: '#eff6ff' }}
                  >
                    <Edit3 size={13} /> এডিট
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTogglePublished(post)}
                    style={actionBtnStyle}
                    title={isLive ? 'ড্রাফটে রাখুন' : 'প্রকাশ করুন'}
                  >
                    {isLive ? <EyeOff size={13} /> : <Eye size={13} />}
                    {isLive ? 'লুকান' : 'প্রকাশ'}
                  </button>

                  {!post.isSeed && (
                    <button
                      type="button"
                      onClick={() => handleDelete(post)}
                      style={{ ...actionBtnStyle, color: '#dc2626', borderColor: '#fecaca', background: '#fef2f2' }}
                    >
                      <Trash2 size={13} /> মুছুন
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '12.5px',
  fontWeight: 700,
  color: '#334155',
  marginBottom: '5px',
};

const inputStyle = {
  width: '100%',
  padding: '9px 11px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  fontSize: '13.5px',
  color: '#0f172a',
  background: '#ffffff',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
};

const actionBtnStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
  padding: '6px 11px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  background: '#fff',
  color: '#334155',
  fontSize: '12.5px',
  fontWeight: 600,
  cursor: 'pointer',
  fontFamily: 'inherit',
};

const actionLinkStyle = {
  ...actionBtnStyle,
  textDecoration: 'none',
  background: '#f8fafc',
};

// src/services/blogService.js
// ==================================================
// 📢 Health Tips Blog & Medical Camp Notices Firestore Service
// ==================================================
import {
  db,
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
} from '../firebase';
import { DEFAULT_HEALTH_POSTS } from '../data/healthBlogData';

const DEFAULT_HOSPITAL_ID = 'alafiyah_main';
const BLOG_CACHE_KEY = 'alafiyah_health_posts_v3';
const BLOG_CACHE_TTL_MS = 5 * 60 * 1000;

export function slugifyBlogTitle(raw) {
  const ascii = String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64);

  if (ascii && ascii.length >= 4) return ascii;
  return `health-tip-${Date.now().toString(36)}`;
}

function mergeWithSeedPosts(firestorePosts = []) {
  const bySlug = new Map();

  // Start with SEO starter articles
  DEFAULT_HEALTH_POSTS.forEach((p) => {
    bySlug.set(p.slug, { ...p, isSeed: true });
  });

  // Firestore posts override seed posts of same slug (or add new ones)
  firestorePosts.forEach((p) => {
    if (!p?.slug) return;
    bySlug.set(p.slug, { ...p, isSeed: false });
  });

  return Array.from(bySlug.values()).sort((a, b) => {
    if (Boolean(b.featured) !== Boolean(a.featured)) {
      return b.featured ? 1 : -1;
    }
    return String(b.publishedAt || b.updatedAt || '').localeCompare(
      String(a.publishedAt || a.updatedAt || '')
    );
  });
}

export function clearHealthPostsCache() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(BLOG_CACHE_KEY);
    }
  } catch {
    // ignore
  }
}

export async function getPublishedHealthPosts(
  hospitalId = DEFAULT_HOSPITAL_ID,
  { force = false } = {}
) {
  if (!force && typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(BLOG_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.ts && Date.now() - parsed.ts < BLOG_CACHE_TTL_MS && Array.isArray(parsed.data)) {
          return parsed.data;
        }
      }
    } catch {
      // ignore
    }
  }

  try {
    const snap = await getDocs(collection(db, 'hospitals', hospitalId, 'healthPosts'));
    const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const merged = mergeWithSeedPosts(remote).filter((p) => p.published !== false);

    try {
      localStorage.setItem(BLOG_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: merged }));
    } catch {
      // ignore
    }
    return merged;
  } catch {
    return DEFAULT_HEALTH_POSTS.filter((p) => p.published !== false);
  }
}

export async function getAllHealthPostsAdmin(hospitalId = DEFAULT_HOSPITAL_ID) {
  try {
    const snap = await getDocs(collection(db, 'hospitals', hospitalId, 'healthPosts'));
    const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return mergeWithSeedPosts(remote);
  } catch {
    return DEFAULT_HEALTH_POSTS.map((p) => ({ ...p, isSeed: true }));
  }
}

export async function saveHealthPost(hospitalId = DEFAULT_HOSPITAL_ID, post, staffUser = null) {
  const cleanTitle = String(post?.title || '').trim();
  if (cleanTitle.length < 4) {
    throw new Error('পোস্টের শিরোনাম লিখুন (কমপক্ষে ৪ অক্ষর)।');
  }

  const cleanContent = String(post?.content || '').trim();
  if (cleanContent.length < 10) {
    throw new Error('পোস্টের বিস্তারিত বিবরণ লিখুন।');
  }

  const cleanSlug =
    String(post?.slug || '')
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || slugifyBlogTitle(cleanTitle);

  const docId = cleanSlug;
  const now = new Date().toISOString();

  const payload = {
    slug: cleanSlug,
    type: ['article', 'camp', 'notice'].includes(post?.type) ? post.type : 'article',
    category: String(post?.category || 'স্বাস্থ্য পরামর্শ').trim(),
    title: cleanTitle.slice(0, 180),
    imageUrl: String(post?.imageUrl || '').trim(),
    excerpt: String(post?.excerpt || cleanContent.slice(0, 170)).trim().slice(0, 320),
    content: cleanContent.slice(0, 12000),
    readTime: String(post?.readTime || '৩ মিনিট').trim(),
    publishedAt: String(post?.publishedAt || now.slice(0, 10)).trim(),
    authorName: String(post?.authorName || staffUser?.name || 'আল-আফিয়াহ মেডিকেল ডেস্ক').trim(),
    relatedServiceSlug: String(post?.relatedServiceSlug || '').trim(),
    relatedPackageId: String(post?.relatedPackageId || '').trim(),
    campDate: String(post?.campDate || '').trim(),
    campTime: String(post?.campTime || '').trim(),
    campVenue: String(post?.campVenue || '').trim(),
    keywords: String(post?.keywords || '').trim(),
    featured: Boolean(post?.featured),
    published: post?.published !== false,
    updatedAt: now,
    updatedBy: staffUser?.uid || 'admin',
  };

  await setDoc(doc(db, 'hospitals', hospitalId, 'healthPosts', docId), payload, { merge: true });
  clearHealthPostsCache();
  return { id: docId, ...payload, isSeed: false };
}

export async function deleteHealthPost(hospitalId = DEFAULT_HOSPITAL_ID, postIdOrSlug) {
  await deleteDoc(doc(db, 'hospitals', hospitalId, 'healthPosts', String(postIdOrSlug)));
  clearHealthPostsCache();
}

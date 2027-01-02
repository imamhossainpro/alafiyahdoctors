// src/components/DepartmentLandingPage.jsx
// ==================================================
// 🌐 Dynamic Local SEO Department Landing Page (/department/:slug)
// ==================================================
// ✅ Localized Chattogram/Bakalia SEO title, meta description, canonical & JSON-LD
// ✅ Reuses localStorage panel cache first (near-zero Firestore reads), falls back to Firestore
// ✅ Displays all doctors in department with Bengali visiting times, Profile & Booking CTAs
// ✅ Common conditions treated, FAQs, Bakalia map/hotline & cross-links to other departments
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  Clock,
  CalendarDays,
  Building2,
  Award,
  Stethoscope,
  PhoneCall,
  MapPin,
  Share2,
  Check,
  CheckCircle2,
  ChevronRight,
  MessageCircle,
  ExternalLink,
  HelpCircle,
} from 'lucide-react';
import DiagnosticLayout from './diagnostics/DiagnosticLayout';
import LinkedPhoneText from './ui/LinkedPhoneText';
import { db, collection, getDocs } from '../firebase';
import { useHospital } from '../context/HospitalContext';
import {
  SITE_ORIGIN,
  HOSPITAL_NAME_BN,
  HOSPITAL_LOCATION_BN,
  HOSPITAL_HOTLINE,
  HOSPITAL_WHATSAPP_NUMBER,
  getSlugForDepartment,
  getSeoMetaForDepartment,
  matchDepartmentBySlug,
} from '../utils/seoDepartments';
import { formatSlotLabelBn, mergeIdenticalTimeSlots } from '../utils/timeSlots';

const DEFAULT_HOSPITAL_ID = 'alafiyah_main';

export default function DepartmentLandingPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || DEFAULT_HOSPITAL_ID;

  const [departments, setDepartments] = useState([]);
  const [panels, setPanels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const cacheKey = `alafiyah_panel_cache_${hospitalId}`;

    const loadData = async () => {
      let depts = [];
      let panelList = [];

      try {
        const raw = localStorage.getItem(cacheKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed?.depts) && parsed.depts.length > 0) {
            depts = parsed.depts;
            panelList = Array.isArray(parsed.panels) ? parsed.panels : [];
          }
        }
      } catch {
        // ignore cache error
      }

      if (depts.length > 0 && active) {
        setDepartments(depts);
        setPanels(panelList);
        setLoading(false);
        return;
      }

      try {
        const [deptsSnap, panelsSnap] = await Promise.all([
          getDocs(collection(db, 'hospitals', hospitalId, 'departments')),
          getDocs(collection(db, 'hospitals', hospitalId, 'panels')),
        ]);
        if (!active) return;
        setDepartments(deptsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setPanels(panelsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.warn('⚠️ DepartmentLandingPage load error:', err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    window.scrollTo(0, 0);
    loadData();
    return () => {
      active = false;
    };
  }, [hospitalId, slug]);

  const matchedDept = useMemo(
    () => matchDepartmentBySlug(departments, slug),
    [departments, slug]
  );

  const seo = useMemo(
    () => getSeoMetaForDepartment(matchedDept?.name || '', slug),
    [matchedDept?.name, slug]
  );

  const daysByDoctorId = useMemo(() => {
    const map = new Map();
    panels.forEach((p) => {
      const dayName = String(p.name || p.id || '').trim();
      const ids = Array.isArray(p.activeDoctorIds) ? p.activeDoctorIds : [];
      ids.forEach((id) => {
        if (!map.has(id)) map.set(id, []);
        if (dayName && !map.get(id).includes(dayName)) {
          map.get(id).push(dayName);
        }
      });
    });
    return map;
  }, [panels]);

  const doctors = useMemo(() => {
    if (!matchedDept || !Array.isArray(matchedDept.doctors)) return [];
    return matchedDept.doctors.map((d) => ({
      ...d,
      specialty: d.specialty || d.spec || '',
      workplace: d.workplace || d.inst || '',
      days: daysByDoctorId.get(d.id) || [],
    }));
  }, [matchedDept, daysByDoctorId]);

  const otherDepartments = useMemo(() => {
    return departments
      .filter((d) => d.id !== matchedDept?.id && Array.isArray(d.doctors) && d.doctors.length > 0)
      .map((d) => ({
        id: d.id,
        name: d.name,
        count: d.doctors.length,
        slug: getSlugForDepartment(d.name, d.id),
      }));
  }, [departments, matchedDept?.id]);

  // ✅ Dynamic SEO Head Tags & JSON-LD Schema
  useEffect(() => {
    const canonicalSlug = matchedDept
      ? getSlugForDepartment(matchedDept.name, matchedDept.id)
      : seo.slug;
    const canonicalUrl = `${SITE_ORIGIN}/department/${encodeURIComponent(canonicalSlug)}`;
    const prevTitle = document.title;
    document.title = seo.seoTitle;

    const setMeta = (selector, attrName, attrVal, content) => {
      let tag = document.head.querySelector(selector);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attrName, attrVal);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', 'name', 'description', seo.seoDescription);
    setMeta('meta[name="keywords"]', 'name', 'keywords', seo.keywords);
    setMeta('meta[property="og:title"]', 'property', 'og:title', seo.seoTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', seo.seoDescription);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const ldId = 'dept-seo-jsonld';
    let script = document.getElementById(ldId);
    if (!script) {
      script = document.createElement('script');
      script.id = ldId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const graph = [
      {
        '@type': 'MedicalClinic',
        name: `${seo.nameBn} — ${HOSPITAL_NAME_BN}`,
        url: canonicalUrl,
        telephone: '+8801886776512',
        medicalSpecialty: seo.nameEn,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Bakalia Access Road, Bakalia',
          addressLocality: 'Chattogram',
          addressCountry: 'BD',
        },
      },
    ];

    if (seo.faqs?.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: seo.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      });
    }

    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });

    return () => {
      document.title = prevTitle;
      const existing = document.getElementById(ldId);
      if (existing) existing.remove();
    };
  }, [seo, matchedDept]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: seo.seoTitle, text: seo.seoDescription, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const whatsappUrl = `https://wa.me/${HOSPITAL_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `আসসালামু আলাইকুম, আমি আল-আফিয়াহ হসপিটালের ${seo.nameBn}-এর ডাক্তার ও সিরিয়াল সম্পর্কে জানতে চাই।`
  )}`;

  return (
    <DiagnosticLayout hideMobileBottomNav>
    <div className="dlp-root">
      <style>{`
        .dlp-root { min-height: auto; background: #f8fafc; color: #0f172a; font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif; padding-bottom: 56px; letter-spacing: 0; }
        .dlp-hero-actions-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
        .dlp-back-btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px; border-radius: 9px; border: 1px solid #cbd5e1; background: #fff; color: #1e293b; font-size: 13.5px; font-weight: 700; cursor: pointer; font-family: inherit; text-decoration: none; }
        .dlp-back-btn:hover { background: #f1f5f9; }
        .dlp-hero-ghost-btn { display: inline-flex; align-items: center; gap: 5px; padding: 6px 12px; border-radius: 9px; border: 1px solid rgba(255,255,255,0.28); background: rgba(255,255,255,0.14); color: #ffffff; font-size: 13px; font-weight: 700; cursor: pointer; font-family: inherit; text-decoration: none; transition: background 0.15s; }
        .dlp-hero-ghost-btn:hover { background: rgba(255,255,255,0.24); }
        .dlp-hero { background: linear-gradient(135deg, #0f3a6b 0%, #1c5fa8 55%, #0d9488 100%); color: #fff; padding: 28px 16px 34px; }
        .dlp-hero-inner { max-width: 1120px; margin: 0 auto; }
        .dlp-breadcrumb { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; font-size: 12.5px; opacity: 0.92; margin: 0; }
        .dlp-breadcrumb a { color: #dbeafe; text-decoration: none; font-weight: 600; }
        .dlp-breadcrumb a:hover { text-decoration: underline; }
        .dlp-hero-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px; background: rgba(255,255,255,0.16); border: 1px solid rgba(255,255,255,0.28); font-size: 12.5px; font-weight: 700; margin-bottom: 10px; }
        .dlp-hero h1 { margin: 0 0 10px; font-size: clamp(22px, 3.8vw, 32px); font-weight: 800; line-height: 1.28; color: #ffffff !important; }
        .dlp-hero p { margin: 0; font-size: 15px; line-height: 1.65; color: #e2f1ff; max-width: 780px; }
        .dlp-hero-cta { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
        .dlp-cta-btn { display: inline-flex; align-items: center; gap: 7px; padding: 10px 16px; border-radius: 10px; font-size: 14px; font-weight: 700; text-decoration: none; cursor: pointer; border: none; font-family: inherit; }
        .dlp-cta-call { background: #ffffff; color: #0f3a6b; }
        .dlp-cta-wa { background: #16a34a; color: #ffffff; }
        .dlp-cta-all { background: rgba(255,255,255,0.14); color: #ffffff; border: 1px solid rgba(255,255,255,0.3); }
        .dlp-container { max-width: 1120px; margin: 0 auto; padding: 24px 16px 0; display: flex; flex-direction: column; gap: 24px; }
        .dlp-section-title { margin: 0 0 14px; font-size: 20px; font-weight: 800; color: #0f172a; display: flex; align-items: center; gap: 8px; }
        .dlp-doc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 290px), 1fr)); gap: 16px; }
        .dlp-doc-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 16px; box-shadow: 0 2px 10px rgba(15,23,42,0.04); display: flex; flex-direction: column; gap: 10px; transition: transform 0.18s ease, box-shadow 0.18s ease; }
        .dlp-doc-card:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(28,95,168,0.1); border-color: #bfdbfe; }
        .dlp-doc-head { display: flex; gap: 12px; align-items: flex-start; }
        .dlp-doc-avatar { width: 58px; height: 58px; border-radius: 14px; background: linear-gradient(135deg, #eff6ff, #ccfbf1); color: #1c5fa8; border: 1px solid #bfdbfe; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; }
        .dlp-doc-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .dlp-doc-name { margin: 0; font-size: 16.5px; font-weight: 800; color: #0f2f57; line-height: 1.3; }
        .dlp-doc-name a { color: inherit; text-decoration: none; }
        .dlp-doc-name a:hover { color: #1c5fa8; }
        .dlp-doc-spec { margin: 3px 0 0; font-size: 13px; font-weight: 700; color: #0f766e; }
        .dlp-doc-row { display: flex; align-items: flex-start; gap: 7px; font-size: 13px; color: #334155; line-height: 1.48; }
        .dlp-doc-row svg { flex-shrink: 0; margin-top: 3px; }
        .dlp-doc-schedule { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 9px 11px; display: flex; flex-direction: column; gap: 5px; margin-top: auto; }
        .dlp-doc-time-chips { display: flex; flex-wrap: wrap; gap: 5px; }
        .dlp-doc-time-chip { display: inline-flex; align-items: center; gap: 4px; background: #fffbeb; border: 1px solid #fde68a; color: #92400e; padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 700; }
        .dlp-doc-actions { display: flex; gap: 8px; padding-top: 4px; }
        .dlp-btn-profile { flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 5px; padding: 9px 10px; border-radius: 10px; background: #f0f9ff; border: 1px solid #bae6fd; color: #1c5fa8; font-size: 13px; font-weight: 700; text-decoration: none; }
        .dlp-btn-book { flex: 1.15; display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 9px 12px; border-radius: 10px; background: linear-gradient(135deg, #1c5fa8, #0d9488); color: #fff; font-size: 13.5px; font-weight: 700; border: none; cursor: pointer; font-family: inherit; }
        .dlp-info-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 20px; }
        .dlp-conditions { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); gap: 10px; }
        .dlp-cond-item { display: flex; align-items: center; gap: 8px; padding: 10px 12px; background: #f0fdfa; border: 1px solid #ccfbf1; border-radius: 10px; font-size: 13.5px; font-weight: 600; color: #134e4a; }
        .dlp-faq-list { display: flex; flex-direction: column; gap: 10px; }
        .dlp-faq-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 13px 15px; }
        .dlp-faq-q { font-size: 14.5px; font-weight: 700; color: #0f2f57; margin: 0 0 5px; }
        .dlp-faq-a { font-size: 13.5px; color: #475569; margin: 0; line-height: 1.55; }
        .dlp-other-depts { display: flex; flex-wrap: wrap; gap: 8px; }
        .dlp-dept-pill { display: inline-flex; align-items: center; gap: 6px; padding: 7px 13px; border-radius: 999px; background: #fff; border: 1px solid #cbd5e1; color: #1e293b; font-size: 13px; font-weight: 600; text-decoration: none; transition: all 0.15s; }
        .dlp-dept-pill:hover { background: #eff6ff; border-color: #1c5fa8; color: #1c5fa8; }
        .dlp-dept-count { background: #e2e8f0; color: #334155; font-size: 11px; font-weight: 700; padding: 1px 7px; border-radius: 999px; }
        .dlp-mobile-cta { display: none; }
        @media (max-width: 600px) {
          .dlp-root { padding-bottom: 104px; }
          .dlp-topbar-inner { padding: 10px 12px; }
          .dlp-hero { padding: 22px 14px 26px; }
          .dlp-hero h1 { font-size: 24px; line-height: 1.32; }
          .dlp-hero p { font-size: 15px; line-height: 1.65; }
          .dlp-hero-cta { gap: 8px; }
          .dlp-cta-btn { flex: 1 1 100%; justify-content: center; padding: 11px 14px; font-size: 14px; text-align: center; }
          .dlp-container { padding: 18px 12px 0; gap: 18px; }
          .dlp-doc-grid { grid-template-columns: 1fr; gap: 14px; }
          .dlp-doc-card { padding: 16px; }
          .dlp-doc-name { font-size: 18.5px; line-height: 1.35; }
          .dlp-doc-spec { font-size: 14px; }
          .dlp-doc-row { font-size: 14px; line-height: 1.55; }
          .dlp-faq-q { font-size: 15.5px; line-height: 1.4; }
          .dlp-faq-a { font-size: 14.5px; line-height: 1.65; }
          .dlp-doc-actions { flex-wrap: wrap; }
          .dlp-info-card { padding: 16px; }
          .dlp-mobile-cta {
            position: fixed;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 80;
            display: grid;
            grid-template-columns: 1fr 1.5fr;
            gap: 8px;
            padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px));
            background: rgba(255, 255, 255, 0.92);
            backdrop-filter: blur(20px) saturate(185%);
            -webkit-backdrop-filter: blur(20px) saturate(185%);
            border-top: 1px solid rgba(226, 232, 240, 0.9);
            box-shadow: 0 -8px 24px rgba(15, 23, 42, 0.1), inset 0 1px 0 #ffffff;
          }
          .dlp-mcta-call {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            padding: 11px 10px;
            border-radius: 11px;
            background: #ecfdf8;
            border: 1px solid #b8ece0;
            color: #0f766e;
            font-size: 13.5px;
            font-weight: 700;
            text-decoration: none;
          }
          .dlp-mcta-book {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            padding: 11px 14px;
            border-radius: 11px;
            background: linear-gradient(135deg, #1c5fa8, #0d9488);
            color: #ffffff;
            font-size: 14px;
            font-weight: 700;
            text-decoration: none;
            box-shadow: 0 6px 14px -4px rgba(13, 148, 136, 0.45);
          }
        }
      `}</style>

      <section className="dlp-hero">
        <div className="dlp-hero-inner">
          <div className="dlp-hero-actions-row">
            <nav className="dlp-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">হোম</Link>
              <ChevronRight size={13} />
              <Link to="/all-doctors">সকল ডাক্তার</Link>
              <ChevronRight size={13} />
              <span>{seo.nameBn}</span>
            </nav>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/all-doctors" className="dlp-hero-ghost-btn">
                <ArrowLeft size={14} /> সকল ডাক্তার
              </Link>
              <button type="button" className="dlp-hero-ghost-btn" onClick={handleShare}>
                {copied ? <Check size={14} color="#86efac" /> : <Share2 size={14} />}
                {copied ? 'লিংক কপি হয়েছে!' : 'শেয়ার'}
              </button>
            </div>
          </div>

          <div className="dlp-hero-badge">
            <Stethoscope size={14} />
            <span>{seo.nameBn}</span>
            {doctors.length > 0 && <span>· {doctors.length} জন বিশেষজ্ঞ</span>}
          </div>

          <h1>{seo.headline}</h1>
          <p>{seo.intro}</p>

          <div className="dlp-hero-cta">
            <a href={`tel:${HOSPITAL_HOTLINE.replace(/[^0-9]/g, '')}`} className="dlp-cta-btn dlp-cta-call">
              <PhoneCall size={16} /> কল করুন: {HOSPITAL_HOTLINE}
            </a>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="dlp-cta-btn dlp-cta-wa">
              <MessageCircle size={16} /> WhatsApp-এ কথা বলুন
            </a>
            <Link to="/booking" className="dlp-cta-btn dlp-cta-all">
              <CalendarPlus size={16} /> অনলাইন সিরিয়াল
            </Link>
          </div>
        </div>
      </section>

      <main className="dlp-container">
        {/* ✅ Department Doctors Grid */}
        <section>
          <h2 className="dlp-section-title">
            <Stethoscope size={20} color="#1c5fa8" />
            {seo.nameBn}-এর বিশেষজ্ঞ চিকিৎসকবৃন্দ
          </h2>

          {loading ? (
            <div className="dlp-info-card" style={{ textAlign: 'center', color: '#64748b' }}>
              ডাক্তার তালিকা লোড হচ্ছে...
            </div>
          ) : doctors.length === 0 ? (
            <div className="dlp-info-card" style={{ textAlign: 'center', color: '#475569' }}>
              এই বিভাগের ডাক্তার তালিকা এখন আপডেট হচ্ছে। দ্রুত তথ্যের জন্য কল করুন:{' '}
              <a href="tel:01886776512" style={{ color: '#1c5fa8', fontWeight: 700 }}>
                {HOSPITAL_HOTLINE}
              </a>
            </div>
          ) : (
            <div className="dlp-doc-grid">
              {doctors.map((doc) => {
                const mergedSlots = mergeIdenticalTimeSlots(doc.timeSlots);
                return (
                  <article key={doc.id} className="dlp-doc-card">
                    <div className="dlp-doc-head">
                      <div className="dlp-doc-avatar">
                        {doc.imageUrl && !String(doc.imageUrl).startsWith('data:') ? (
                          <img src={doc.imageUrl} alt={doc.name} loading="lazy" />
                        ) : (
                          <Stethoscope size={24} />
                        )}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h3 className="dlp-doc-name">
                          <Link to={`/dr/${doc.id}`}>{doc.name}</Link>
                        </h3>
                        {doc.specialty && <p className="dlp-doc-spec">{doc.specialty}</p>}
                      </div>
                    </div>

                    {doc.quals && (
                      <div className="dlp-doc-row">
                        <Award size={14} color="#0d9488" />
                        <span>{doc.quals}</span>
                      </div>
                    )}

                    {doc.workplace && (
                      <div className="dlp-doc-row">
                        <Building2 size={14} color="#64748b" />
                        <span>{doc.workplace}</span>
                      </div>
                    )}

                    {(doc.days.length > 0 || mergedSlots.length > 0) && (
                      <div className="dlp-doc-schedule">
                        {doc.days.length > 0 && (
                          <div className="dlp-doc-row" style={{ fontSize: 12.5 }}>
                            <CalendarDays size={13} color="#1c5fa8" />
                            <span>{doc.days.join(', ')}</span>
                          </div>
                        )}
                        {mergedSlots.length > 0 && (
                          <div className="dlp-doc-time-chips">
                            {mergedSlots.map((slot, idx) => (
                              <span key={idx} className="dlp-doc-time-chip">
                                <Clock size={12} /> {formatSlotLabelBn(slot)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="dlp-doc-actions">
                      <Link to={`/dr/${doc.id}`} className="dlp-btn-profile">
                        <ExternalLink size={13} /> প্রোফাইল দেখুন
                      </Link>
                      <button
                        type="button"
                        className="dlp-btn-book"
                        onClick={() => navigate(`/booking/${doc.id}`)}
                      >
                        <CalendarPlus size={14} /> সিরিয়াল দিন
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ✅ Common Conditions Treated (Local SEO Content) */}
        {seo.conditions && seo.conditions.length > 0 && (
          <section className="dlp-info-card">
            <h2 className="dlp-section-title" style={{ fontSize: 18 }}>
              <CheckCircle2 size={19} color="#0d9488" />
              যেসব সমস্যার জন্য {seo.nameBn}-এ দেখাবেন
            </h2>
            <div className="dlp-conditions">
              {seo.conditions.map((c, idx) => (
                <div key={idx} className="dlp-cond-item">
                  <CheckCircle2 size={15} color="#0d9488" style={{ flexShrink: 0 }} />
                  <span>{c}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ✅ FAQs */}
        {seo.faqs && seo.faqs.length > 0 && (
          <section className="dlp-info-card">
            <h2 className="dlp-section-title" style={{ fontSize: 18 }}>
              <HelpCircle size={19} color="#1c5fa8" />
              সাধারণ জিজ্ঞাসা (FAQ)
            </h2>
            <div className="dlp-faq-list">
              {seo.faqs.map((faq, idx) => (
                <div key={idx} className="dlp-faq-item">
                  <h3 className="dlp-faq-q">{faq.q}</h3>
                  <p className="dlp-faq-a"><LinkedPhoneText text={faq.a} /></p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ✅ Location & Contact Box */}
        <section className="dlp-info-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: 17, color: '#0f2f57' }}>{HOSPITAL_NAME_BN}</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5, color: '#475569' }}>
              <MapPin size={15} color="#1c5fa8" />
              <span>{HOSPITAL_LOCATION_BN}</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <a
              href="https://maps.google.com/?q=Al-Afiyah+Hospital+Bakalia+Chattogram"
              target="_blank"
              rel="noopener noreferrer"
              className="dlp-back-btn"
              style={{ borderColor: '#bae6fd', color: '#0369a1', background: '#f0f9ff' }}
            >
              <MapPin size={14} /> গুগল ম্যাপ
            </a>
            <a
              href={`tel:${HOSPITAL_HOTLINE.replace(/[^0-9]/g, '')}`}
              className="dlp-back-btn"
              style={{ borderColor: '#bbf7d0', color: '#15803d', background: '#f0fdf4' }}
            >
              <PhoneCall size={14} /> {HOSPITAL_HOTLINE}
            </a>
          </div>
        </section>

        {/* ✅ Internal SEO Links to Other Departments */}
        {otherDepartments.length > 0 && (
          <section className="dlp-info-card">
            <h2 className="dlp-section-title" style={{ fontSize: 17 }}>
              অন্যান্য বিশেষজ্ঞ বিভাগসমূহ
            </h2>
            <div className="dlp-other-depts">
              {otherDepartments.map((d) => (
                <Link key={d.id} to={`/department/${d.slug}`} className="dlp-dept-pill">
                  <span>{d.name}</span>
                  <span className="dlp-dept-count">{d.count}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Sticky Mobile Quick CTA Bar */}
      <div className="dlp-mobile-cta">
        <a href={`tel:${HOSPITAL_HOTLINE.replace(/[^0-9]/g, '')}`} className="dlp-mcta-call">
          <PhoneCall size={15} /> কল করুন
        </a>
        <Link to="/booking" className="dlp-mcta-book">
          <CalendarPlus size={16} /> অনলাইন সিরিয়াল নিন
        </Link>
      </div>
    </div>
    </DiagnosticLayout>
  );
}

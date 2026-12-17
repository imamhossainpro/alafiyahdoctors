// src/utils/seoMeta.js
// ==================================================
// 🔍 Dynamic Client-Side SEO Meta + JSON-LD Helper
// ==================================================
const PUBLIC_ORIGIN = 'https://doctors.alafiyahhospital.com';

export function applyPageSEO({
  title,
  description,
  path = '/',
  keywords = '',
  jsonLd = null,
}) {
  if (typeof document === 'undefined') return;

  if (title) document.title = title;

  const setMeta = (selector, attrName, attrValue, content) => {
    if (!content) return;
    let el = document.head.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, attrValue);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  const canonicalUrl = `${PUBLIC_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;

  setMeta('meta[name="description"]', 'name', 'description', description);
  if (keywords) {
    setMeta('meta[name="keywords"]', 'name', 'keywords', keywords);
  }
  setMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', canonicalUrl);

  // Inject/update dynamic JSON-LD structured data
  const scriptId = 'alafiyah-dynamic-jsonld';
  let script = document.getElementById(scriptId);
  if (jsonLd) {
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd);
  } else if (script) {
    script.remove();
  }
}

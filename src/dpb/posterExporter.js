// src/dpb/posterExporter.js
// ==================================================
// 🖼️ Exact 1080×1350 High-Resolution PNG Poster Exporter
// ==================================================
// - Awaits document.fonts.ready so Hind Siliguri & Noto Sans Bengali render accurately
// - Captures at 2x internal supersampling and downsamples with high-quality smoothing
//   to guarantee crisp Bengali typography at exact 1080×1350 pixel dimensions.
// ==================================================

import { POSTER_WIDTH, POSTER_HEIGHT } from './posterEngine';

/**
 * Ensures web fonts and images inside the poster element are fully ready before capture.
 */
async function waitForAssetsReady(element) {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // continue if font readiness throws in older browsers
    }
  }

  const imgs = Array.from(element.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise((resolve) => {
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
        setTimeout(done, 2500);
      });
    })
  );

  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  );
}

/**
 * Exports a DOM poster element into an exact-dimension PNG DataURL and triggers download.
 * Default output: exact 1080 × 1350 px (2x supersampled for razor-sharp Bengali text).
 *
 * @param {HTMLElement} element - The 1080×1350 poster canvas DOM node
 * @param {object} options
 * @param {string} options.filename - Target PNG filename
 * @param {string} [options.elementId] - Element ID used to reset preview transform on clone
 * @param {number} [options.outputScale=1] - 1 => exact 1080×1350, 2 => 2160×2700
 * @returns {Promise<{ width: number, height: number, dataUrl: string }>}
 */
export async function exportPosterToPNG(
  element,
  {
    filename = 'alafiyah_doctor_schedule_1080x1350.png',
    elementId = 'alafiyah-editorial-poster-canvas',
    outputScale = 1,
    triggerDownload = true,
  } = {}
) {
  if (!element) {
    throw new Error('Poster canvas element not found');
  }

  await waitForAssetsReady(element);
  const { default: html2canvas } = await import('html2canvas');

  // Render at 2x internally for crisp anti-aliased Bengali curves
  const captureScale = 2;
  const rawCanvas = await html2canvas(element, {
    scale: captureScale,
    width: POSTER_WIDTH,
    height: POSTER_HEIGHT,
    windowWidth: POSTER_WIDTH,
    windowHeight: POSTER_HEIGHT,
    scrollX: 0,
    scrollY: 0,
    useCORS: true,
    allowTaint: false,
    logging: false,
    backgroundColor: '#F5FAFA',
    onclone: (clonedDoc) => {
      const clonedEl = clonedDoc.getElementById(elementId);
      if (clonedEl) {
        clonedEl.style.transform = 'none';
        clonedEl.style.position = 'relative';
        clonedEl.style.left = '0';
        clonedEl.style.top = '0';
        clonedEl.style.width = `${POSTER_WIDTH}px`;
        clonedEl.style.height = `${POSTER_HEIGHT}px`;
        if (clonedEl.parentElement) {
          clonedEl.parentElement.style.width = `${POSTER_WIDTH}px`;
          clonedEl.parentElement.style.height = `${POSTER_HEIGHT}px`;
          clonedEl.parentElement.style.overflow = 'visible';
          clonedEl.parentElement.style.borderRadius = '0';
          clonedEl.parentElement.style.boxShadow = 'none';
        }
      }
    },
  });

  const targetW = Math.round(POSTER_WIDTH * outputScale);
  const targetH = Math.round(POSTER_HEIGHT * outputScale);

  let finalCanvas = rawCanvas;
  if (rawCanvas.width !== targetW || rawCanvas.height !== targetH) {
    const out = document.createElement('canvas');
    out.width = targetW;
    out.height = targetH;
    const ctx = out.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#F5FAFA';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(rawCanvas, 0, 0, targetW, targetH);
    finalCanvas = out;
  }

  const dataUrl = finalCanvas.toDataURL('image/png');

  if (triggerDownload) {
    const link = document.createElement('a');
    link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return {
    width: finalCanvas.width,
    height: finalCanvas.height,
    dataUrl,
  };
}

/**
 * Generates a clean QR code Data URL for the online appointment URL.
 */
export async function generateAppointmentQR(
  url = 'https://doctors.alafiyahhospital.com'
) {
  const QRCode = await import('qrcode');
  return QRCode.toDataURL(url, {
    width: 240,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#12366A',
      light: '#FFFFFF',
    },
  });
}

/**
 * Sanitizes Bengali + English filename cleanly for cross-platform downloads.
 */
export function buildPosterFilename(headline, pageNumber = 1, totalPages = 1) {
  const base = String(headline || 'alafiyah_doctor_schedule')
    .replace(/[^\u0980-\u09FFA-Za-z0-9\-_\s]/g, '')
    .replace(/\s+/g, '_')
    .trim();
  const pageSuffix = totalPages > 1 ? `_page_${pageNumber}_of_${totalPages}` : '';
  return `${base || 'alafiyah_schedule'}${pageSuffix}_1080x1350.png`;
}

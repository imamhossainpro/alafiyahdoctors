// src/components/ui/EcgHeartbeatCursor.jsx
// ==================================================
// 💓 Al-Afiyah Signature ECG Heartbeat Trail Cursor (Desktop Public Pages Only)
// ==================================================
// ✅ Activates only on fine-pointer desktop devices (never on touch screens)
// ✅ Automatically disabled on Admin/Staff/Doctor/Patient dashboards & Print/PDF
// ✅ Respects prefers-reduced-motion & restores native text cursor on inputs
// ✅ Adapts color contrast automatically between dark Ocean Hero & light surfaces
// ✅ Zero idle CPU burn: RAF loop pauses automatically when trail fades out
// ==================================================
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const DISABLED_PREFIXES = [
  '/dashboard',
  '/admin',
  '/edit',
  '/doctors',
  '/doctor-dashboard',
  '/mou',
  '/login',
  '/my-bookings',
  '/profile',
  '/add-mobile',
  '/pregnancy-care',
  '/checkin',
];

const DARK_SURFACE_SELECTOR = [
  '.obs-hero',
  '.topbar-inner',
  '.af-header-inner',
  '.af-top-strip',
  '.af-footer-body',
  '.panel-help-fill-card',
  '.hss-modal-head',
  '.serial-booking-button',
  '.af-cart-dock',
].join(',');

const INTERACTIVE_SELECTOR = [
  'a',
  'button',
  '[role="button"]',
  '[role="tab"]',
  '.obs-card',
  '.af-dir-row',
  '.af-card',
  '.dept-filter-pill',
  '.panel-pill',
].join(',');

const TEXT_INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

export default function EcgHeartbeatCursor() {
  const { pathname } = useLocation();
  const canvasRef = useRef(null);

  const isDisabledRoute = DISABLED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  useEffect(() => {
    if (isDisabledRoute || typeof window === 'undefined') return undefined;

    const finePointer =
      window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!finePointer || reducedMotion) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    // Hide native arrow on desktop public pages (preserving text inputs & print)
    const styleEl = document.createElement('style');
    styleEl.id = 'af-ecg-cursor-style';
    styleEl.textContent = `
      @media (hover: hover) and (pointer: fine) {
        html.af-ecg-cursor-on,
        html.af-ecg-cursor-on body,
        html.af-ecg-cursor-on a,
        html.af-ecg-cursor-on button,
        html.af-ecg-cursor-on [role="button"],
        html.af-ecg-cursor-on [role="tab"] {
          cursor: none !important;
        }
        html.af-ecg-cursor-on input,
        html.af-ecg-cursor-on textarea,
        html.af-ecg-cursor-on select,
        html.af-ecg-cursor-on [contenteditable="true"] {
          cursor: text !important;
        }
      }
      @media print {
        #af-ecg-cursor-canvas { display: none !important; }
      }
    `;
    document.head.appendChild(styleEl);
    document.documentElement.classList.add('af-ecg-cursor-on');

    let w = window.innerWidth;
    let h = window.innerHeight;
    let mx = -100;
    let my = -100;
    let inside = false;
    let overInput = false;
    let overInteractive = false;
    let overDark = true;
    let ecgPhase = 0;
    let rafId = 0;
    const trail = [];
    const bursts = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const startLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const render = () => {
      rafId = 0;
      ctx.clearRect(0, 0, w, h);

      // Age trail segments
      for (let i = trail.length - 1; i >= 0; i -= 1) {
        trail[i].life -= 0.036;
        if (trail[i].life <= 0) trail.splice(i, 1);
      }

      // Draw ECG heartbeat trail
      if (trail.length > 1) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < trail.length; i += 1) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const alpha = Math.max(0, Math.min(1, p1.life));
          if (p1.dark) {
            ctx.strokeStyle = p1.interactive
              ? `rgba(211, 244, 152, ${(alpha * 0.92).toFixed(2)})`
              : `rgba(94, 234, 212, ${(alpha * 0.84).toFixed(2)})`;
          } else {
            ctx.strokeStyle = p1.interactive
              ? `rgba(7, 84, 123, ${(alpha * 0.88).toFixed(2)})`
              : `rgba(13, 148, 136, ${(alpha * 0.78).toFixed(2)})`;
          }
          ctx.lineWidth = 1.6 + alpha * 1.3;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      // Draw click micro-burst particles
      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.93;
        b.vy *= 0.93;
        b.life -= 0.048;
        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, 2.2 * b.life, 0, Math.PI * 2);
        ctx.fillStyle = b.dark
          ? `rgba(211, 244, 152, ${b.life.toFixed(2)})`
          : `rgba(13, 148, 136, ${b.life.toFixed(2)})`;
        ctx.fill();
      }

      // Draw crisp ECG cursor tip + subtle outer halo
      if (inside && !overInput) {
        const dotR = overInteractive ? 6.2 : 4.2;
        const ringR = overInteractive ? 15.5 : 10.5;

        ctx.beginPath();
        ctx.arc(mx, my, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = overDark
          ? (overInteractive ? 'rgba(211, 244, 152, 0.82)' : 'rgba(94, 234, 212, 0.65)')
          : (overInteractive ? 'rgba(7, 84, 123, 0.75)' : 'rgba(13, 148, 136, 0.52)');
        ctx.lineWidth = overInteractive ? 1.5 : 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(mx, my, dotR, 0, Math.PI * 2);
        ctx.fillStyle = overDark ? '#d3f498' : '#07547b';
        ctx.fill();
      }

      // Keep animating only while trail or burst particles remain active
      if (trail.length > 0 || bursts.length > 0) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const nx = e.clientX;
      const ny = e.clientY;
      const dist = inside ? Math.hypot(nx - mx, ny - my) : 0;

      mx = nx;
      my = ny;
      inside = true;

      const target = e.target instanceof Element ? e.target : null;
      overInput = Boolean(target && target.closest(TEXT_INPUT_SELECTOR));
      overInteractive = Boolean(!overInput && target && target.closest(INTERACTIVE_SELECTOR));
      overDark = Boolean(target && target.closest(DARK_SURFACE_SELECTOR));

      if (!overInput && dist > 1.5) {
        ecgPhase += Math.min(1.2, dist * 0.055);
        let spike = 0;
        const m = ecgPhase % 9;
        if (overInteractive && m > 3.1 && m < 3.85) spike = -13;
        else if (overInteractive && m >= 3.85 && m < 4.5) spike = 7;
        else if (m > 4.1 && m < 4.65) spike = -6.5;

        trail.push({
          x: nx,
          y: ny + spike,
          life: 1,
          dark: overDark,
          interactive: overInteractive,
        });
        if (trail.length > 28) trail.shift();
      }

      startLoop();
    };

    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (overInput) return;
      for (let i = 0; i < 6; i += 1) {
        const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.35;
        const sp = 1.5 + Math.random() * 2.0;
        bursts.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
          life: 1,
          dark: overDark,
        });
      }
      startLoop();
    };

    const onMouseLeave = () => {
      inside = false;
      startLoop();
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.documentElement.classList.remove('af-ecg-cursor-on');
      if (styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    };
  }, [isDisabledRoute]);

  if (isDisabledRoute) return null;

  return (
    <canvas
      id="af-ecg-cursor-canvas"
      ref={canvasRef}
      aria-hidden="true"
      className="no-print"
      data-html2canvas-ignore="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 2147483000,
      }}
    />
  );
}

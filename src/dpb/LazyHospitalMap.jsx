// src/dpb/LazyHospitalMap.jsx
// ==================================================
// 🗺️ Interactive Retina Hospital Map (Street / Satellite + Drag Pan + Branded Pin)
// ==================================================
// ✅ Pure 2D Retina Map Tiles (Zero WebGL / Zero DPR Shrink Bug)
// ✅ Street <-> Satellite view toggle + interactive drag-to-pan + Recenter button
// ✅ Exact Al-Afiyah Hospital verified coordinates: 22.3508119°N, 91.8475064°E
// ✅ Branded Al-Afiyah crest pin + 1-click Google Maps direction link
// ✅ Hidden automatically during PNG/PDF poster export (.no-print)
// ==================================================
import { useEffect, useRef, useState } from 'react';
import { Plus, Minus, ExternalLink, Crosshair, Layers } from 'lucide-react';

const HOSPITAL_LAT = 22.3508119;
const HOSPITAL_LON = 91.8475064;
const GOOGLE_MAPS_PLACE_URL = 'https://maps.google.com/?cid=15020624792634552990';
const TILE_SIZE = 256;
const MAX_PAN_X = 280;
const MAX_PAN_Y = 150;

function latLonToTile(lat, lon, zoom) {
  const n = Math.pow(2, zoom);
  const x = ((lon + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x, y };
}

export default function LazyHospitalMap({ variant = 'default' }) {
  const [zoom, setZoom] = useState(16);
  const [mapMode, setMapMode] = useState('satellite'); // 'satellite' | 'street'
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(max-width: 768px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  const isFooter = variant === 'footer';
  const { x: tileX, y: tileY } = latLonToTile(HOSPITAL_LAT, HOSPITAL_LON, zoom);
  const centerX = Math.floor(tileX);
  const centerY = Math.floor(tileY);
  const fracX = (tileX - centerX) * TILE_SIZE;
  const fracY = (tileY - centerY) * TILE_SIZE;

  // On desktop footer, shift pin right (66%) so it sits cleanly beside the left info card
  const pinLeftPct = isFooter && !isMobile ? 66 : 50;
  const colRange = isMobile ? [-2, -1, 0, 1, 2] : [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4];
  const rowRange = [-2, -1, 0, 1, 2];

  const isMoved = pan.x !== 0 || pan.y !== 0 || zoom !== 16;

  const handlePointerDown = (e) => {
    if (e.target.closest('a, button')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const nextX = Math.max(-MAX_PAN_X, Math.min(MAX_PAN_X, dragRef.current.origX + (e.clientX - dragRef.current.startX)));
    const nextY = Math.max(-MAX_PAN_Y, Math.min(MAX_PAN_Y, dragRef.current.origY + (e.clientY - dragRef.current.startY)));
    setPan({ x: Math.round(nextX), y: Math.round(nextY) });
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragging(false);
  };

  const handleRecenter = () => {
    setPan({ x: 0, y: 0 });
    setZoom(16);
  };

  const baseTileBase =
    mapMode === 'satellite'
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile'
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile';

  return (
    <div
      className={isFooter ? 'af-footer-map-embed no-print' : 'footer-map-embed no-print'}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: mapMode === 'satellite' ? '#0b2233' : '#E9EEF2',
        cursor: dragging ? 'grabbing' : 'grab',
        touchAction: 'pan-y',
        userSelect: 'none',
      }}
    >
      {/* Seamless 2D Retina Map Tile Grid anchored directly on Hospital Coordinate */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: `calc(${pinLeftPct}% + ${pan.x}px)`,
          top: `calc(50% + ${pan.y}px)`,
          width: 0,
          height: 0,
          pointerEvents: 'none',
        }}
      >
        {rowRange.map((dy) =>
          colRange.map((dx) => {
            const tx = centerX + dx;
            const ty = centerY + dy;
            const left = Math.round(dx * TILE_SIZE - fracX);
            const top = Math.round(dy * TILE_SIZE - fracY);
            return (
              <img
                key={`${mapMode}-${zoom}-${tx}-${ty}`}
                src={`${baseTileBase}/${zoom}/${ty}/${tx}`}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
                style={{
                  position: 'absolute',
                  left,
                  top,
                  width: TILE_SIZE,
                  height: TILE_SIZE,
                  maxWidth: 'none',
                  display: 'block',
                  userSelect: 'none',
                }}
              />
            );
          })
        )}

        {/* Crisp Road/Place Label Overlay in Satellite Mode */}
        {mapMode === 'satellite' &&
          rowRange.map((dy) =>
            colRange.map((dx) => {
              const tx = centerX + dx;
              const ty = centerY + dy;
              return (
                <img
                  key={`lbl-${zoom}-${tx}-${ty}`}
                  src={`https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/${zoom}/${ty}/${tx}`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  style={{
                    position: 'absolute',
                    left: Math.round(dx * TILE_SIZE - fracX),
                    top: Math.round(dy * TILE_SIZE - fracY),
                    width: TILE_SIZE,
                    height: TILE_SIZE,
                    maxWidth: 'none',
                    display: 'block',
                    userSelect: 'none',
                  }}
                />
              );
            })
          )}
      </div>

      {/* Subtle Ocean-Depth Left Blend Vignette behind floating desktop info card */}
      {isFooter && !isMobile && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              mapMode === 'satellite'
                ? 'linear-gradient(90deg, rgba(3,21,38,0.45) 0%, rgba(3,21,38,0.16) 36%, transparent 58%)'
                : 'linear-gradient(90deg, rgba(238,248,247,0.72) 0%, rgba(238,248,247,0.22) 34%, transparent 55%)',
            pointerEvents: 'none',
            zIndex: 4,
          }}
        />
      )}

      {/* Branded Al-Afiyah Hospital Pin + Label */}
      <a
        href={GOOGLE_MAPS_PLACE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="af-map-pin-anchor"
        style={{
          left: `calc(${pinLeftPct}% + ${pan.x}px)`,
          top: `calc(50% + ${pan.y}px)`,
        }}
        title="Google Maps-এ আল-আফিয়াহ হসপিটাল দেখুন"
      >
        <span className="af-map-pin-pulse" aria-hidden="true" />
        <span className="af-map-pin-marker" aria-hidden="true">
          <img
            src="/pwa-192x192.png"
            alt=""
            width="28"
            height="28"
            loading="lazy"
            decoding="async"
          />
        </span>
        <span className="af-map-pin-label">আল-আফিয়াহ হসপিটাল · ২৪/৭</span>
      </a>

      {/* Interactive Controls: Street/Satellite Toggle + Zoom + Recenter + Google Maps */}
      <div className="af-map-controls" aria-label="ম্যাপ কন্ট্রোল">
        <div className="af-map-layer-toggle" role="group" aria-label="ম্যাপ ভিউ নির্বাচন">
          <button
            type="button"
            className={`af-map-layer-btn ${mapMode === 'satellite' ? 'is-active' : ''}`}
            onClick={() => setMapMode('satellite')}
          >
            <Layers size={12} aria-hidden="true" />
            <span>স্যাটেলাইট</span>
          </button>
          <button
            type="button"
            className={`af-map-layer-btn ${mapMode === 'street' ? 'is-active' : ''}`}
            onClick={() => setMapMode('street')}
          >
            <span>রাস্তা</span>
          </button>
        </div>

        <div className="af-map-zoom-stack">
          <button
            type="button"
            className="af-map-ctrl-btn"
            onClick={() => setZoom((z) => Math.min(18, z + 1))}
            disabled={zoom >= 18}
            aria-label="জুম ইন"
            title="জুম ইন"
          >
            <Plus size={16} />
          </button>
          <button
            type="button"
            className="af-map-ctrl-btn"
            onClick={() => setZoom((z) => Math.max(14, z - 1))}
            disabled={zoom <= 14}
            aria-label="জুম আউট"
            title="জুম আউট"
          >
            <Minus size={16} />
          </button>
          {isMoved && (
            <button
              type="button"
              className="af-map-ctrl-btn is-recenter"
              onClick={handleRecenter}
              aria-label="হসপিটালে ফিরুন"
              title="হসপিটালে ফিরুন"
            >
              <Crosshair size={15} />
            </button>
          )}
        </div>

        <a
          href={GOOGLE_MAPS_PLACE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="af-map-open-pill"
          title="Google Maps অ্যাপে খুলুন"
        >
          <span>Google Maps</span>
          <ExternalLink size={12} aria-hidden="true" />
        </a>
      </div>

      <div className="af-map-attrib">
        ম্যাপ টেনে দেখুন · © Esri · Bakalia, Chattogram
      </div>
    </div>
  );
}

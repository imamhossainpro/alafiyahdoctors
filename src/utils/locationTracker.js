// src/utils/locationTracker.js
// ==================================================
// 📍 Location Tracker — GPS + Geocode + Device
// ==================================================
// ✅ GPS capture with timeout
// ✅ Reverse geocoding (OpenStreetMap Nominatim)
// ✅ Device info
// ✅ Distance calculation
// ✅ Fallback: manual address → approximate GPS
// ==================================================
import {
  distanceFromHospital,
  formatDistance,
  getDistanceCategoryInfo,
} from './distance';
import { getApproximateGPS } from '../config/locations';

// ==================================================
// ✅ GPS Coordinates Capture
// ==================================================
export const captureGPS = () => {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      console.warn('⚠️ Geolocation not supported');
      resolve(null);
      return;
    }

    const timeout = setTimeout(() => {
      console.warn('⚠️ GPS capture timeout');
      resolve(null);
    }, 12000);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        clearTimeout(timeout);
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy),
          capturedAt: new Date().toISOString(),
        });
      },
      (error) => {
        clearTimeout(timeout);
        console.warn('⚠️ GPS error:', error.message);
        resolve(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  });
};

// ==================================================
// ✅ Bangladesh Area / Thana (Upazila) / District Extractor
// ==================================================
const normLoc = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/\b(district|division|thana|upazila|pourashava|municipality)\b/gi, '')
    .replace(/(জেলা|বিভাগ|থানা|উপজেলা|পৌরসভা|সদর)/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const isSamePlace = (a, b) => {
  const na = normLoc(a);
  const nb = normLoc(b);
  return Boolean(na && nb && na === nb);
};

export const formatAreaThanaDistrict = ({ area = '', thana = '', district = '' } = {}) => {
  const result = [];
  [area, thana, district].forEach((raw) => {
    const val = String(raw || '').trim();
    if (!val) return;
    if (!result.some((existing) => existing.toLowerCase() === val.toLowerCase())) {
      result.push(val);
    }
  });
  return result.join(', ');
};

function extractBangladeshAddressParts(addr = {}, displayName = '') {
  const displayParts = String(displayName || '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  // 1) District (জেলা)
  let district =
    addr.state_district ||
    displayParts.find((p) => /জেলা|district/i.test(p)) ||
    (addr.city && !/থানা|thana|উপজেলা|upazila/i.test(addr.city) ? addr.city : '') ||
    (addr.county && !/থানা|thana|উপজেলা|upazila/i.test(addr.county) ? addr.county : '') ||
    '';

  if (!district && addr.state) {
    district = String(addr.state).replace(/\s*(বিভাগ|division)$/i, '').trim();
  }

  // 2) Thana / Upazila (থানা / উপজেলা)
  const thanaCandidates = [
    addr.city_district,
    addr.borough,
    addr.subdistrict,
    addr.county,
    addr.municipality,
    addr.town,
    addr.suburb,
  ].filter(Boolean);

  let thana =
    thanaCandidates.find(
      (c) => /থানা|thana|উপজেলা|upazila|পৌরসভা|pourashava/i.test(c) && !isSamePlace(c, district)
    ) ||
    displayParts.find(
      (p) => /থানা|thana|উপজেলা|upazila/i.test(p) && !isSamePlace(p, district)
    ) ||
    [
      addr.city_district,
      addr.borough,
      addr.county,
      addr.subdistrict,
      addr.municipality,
      addr.town,
    ].find((c) => c && !isSamePlace(c, district)) ||
    '';

  // 3) Area / Mohalla / Village (এলাকা)
  const areaCandidates = [
    addr.neighbourhood,
    addr.quarter,
    addr.suburb,
    addr.hamlet,
    addr.village,
    addr.residential,
    addr.road,
    addr.town,
  ].filter(Boolean);

  let area =
    areaCandidates.find((c) => !isSamePlace(c, thana) && !isSamePlace(c, district)) ||
    addr.road ||
    addr.neighbourhood ||
    addr.suburb ||
    addr.village ||
    '';

  // If metropolitan suburb wasn't used as thana yet and thana is still empty
  if (!thana && addr.suburb && !isSamePlace(addr.suburb, district)) {
    thana = addr.suburb;
    if (isSamePlace(area, thana)) {
      area = addr.neighbourhood || addr.quarter || addr.road || addr.village || area;
    }
  }

  return {
    area: String(area || '').trim(),
    thana: String(thana || '').trim(),
    district: String(district || '').trim(),
  };
}

// ==================================================
// ✅ Reverse Geocoding (OpenStreetMap Nominatim — Bengali + English)
// ==================================================
export const reverseGeocode = async (lat, lng) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1&zoom=18&accept-language=bn,en`
    );

    if (!response.ok) throw new Error('Reverse geocode failed');
    const data = await response.json();
    const addr = data.address || {};
    const { area, thana, district } = extractBangladeshAddressParts(
      addr,
      data.display_name || ''
    );

    return {
      country: addr.country || '',
      countryCode: addr.country_code?.toUpperCase() || '',
      division: addr.state || addr.region || '',
      district,
      thana,
      city: addr.city || addr.town || addr.village || '',
      area,
      road: addr.road || '',
      postcode: addr.postcode || '',
      fullAddress: data.display_name || '',
    };
  } catch (err) {
    console.warn('⚠️ Reverse geocode failed:', err.message);
    return null;
  }
};

// ==================================================
// ✅ Device Info
// ==================================================
export const getDeviceInfo = () => {
  if (typeof navigator === 'undefined') return {};

  const ua = navigator.userAgent;
  let browser = 'Unknown';
  if (ua.includes('Edg/')) browser = 'Edge';
  else if (ua.includes('Chrome/')) browser = 'Chrome';
  else if (ua.includes('Safari/') && !ua.includes('Chrome')) browser = 'Safari';
  else if (ua.includes('Firefox/')) browser = 'Firefox';
  else if (ua.includes('Opera') || ua.includes('OPR/')) browser = 'Opera';

  let os = 'Unknown';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS')) os = 'macOS';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iOS') || ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
  else if (ua.includes('Linux')) os = 'Linux';

  let deviceType = 'Desktop';
  if (/Mobile|Android|iPhone|iPad|iPod/i.test(ua)) deviceType = 'Mobile';
  if (/iPad|Tablet/i.test(ua)) deviceType = 'Tablet';

  return {
    userAgent: ua,
    browser,
    os,
    deviceType,
    language: navigator.language || '',
    platform: navigator.platform || '',
    screenSize:
      typeof window !== 'undefined'
        ? `${window.screen.width}x${window.screen.height}`
        : '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
    referrer: typeof document !== 'undefined' ? document.referrer || 'Direct' : '',
  };
};

// ==================================================
// ✅ Complete Location Bundle (All-in-one)
// ==================================================
export const captureCompleteLocation = async () => {
  try {
    const gps = await captureGPS();

    let geo = null;
    if (gps) {
      geo = await reverseGeocode(gps.latitude, gps.longitude);
    }

    const device = getDeviceInfo();

    let distance = null;
    if (gps) {
      const km = distanceFromHospital(gps.latitude, gps.longitude);
      const catInfo = getDistanceCategoryInfo(km);
      distance = {
        distanceKm: km,
        distanceText: formatDistance(km),
        category: catInfo.category,
        categoryLabel: catInfo.label,
      };
    }

    const formattedSummary = formatAreaThanaDistrict({
      area: geo?.area || '',
      thana: geo?.thana || '',
      district: geo?.district || '',
    });

    const fallbackSummary = [
      geo?.area,
      geo?.thana,
      geo?.city,
      geo?.district,
      geo?.division,
    ].filter(Boolean);
    const uniqueFallback = [...new Set(fallbackSummary)];

    return {
      gps: gps || null,
      geo: geo || null,
      device,
      distance,
      summary:
        formattedSummary ||
        (uniqueFallback.length > 0 ? uniqueFallback.join(', ') : 'Unknown Location'),
      capturedAt: new Date().toISOString(),
      source: gps ? 'gps' : 'none',
    };
  } catch (err) {
    console.error('❌ captureCompleteLocation error:', err);
    return {
      gps: null,
      geo: null,
      device: getDeviceInfo(),
      distance: null,
      summary: 'Location not captured',
      capturedAt: new Date().toISOString(),
      source: 'error',
    };
  }
};

// ==================================================
// ✅ Build Firestore-payload for booking location
// ==================================================
// @param {Object} location       — output from captureCompleteLocation()
// @param {string} manualAddress  — patient's typed address (fallback)
// ==================================================
export const buildBookingLocationPayload = (
  location,
  manualAddress = '',
  manualParts = {}
) => {
  const finalArea = String(manualParts?.area || location?.geo?.area || '').trim();
  const finalThana = String(manualParts?.thana || location?.geo?.thana || '').trim();
  const finalDistrict = String(manualParts?.district || location?.geo?.district || '').trim();
  const structuredSummary = formatAreaThanaDistrict({
    area: finalArea,
    thana: finalThana,
    district: finalDistrict,
  });

  // ═══════════════════════════════════════════════════
  // ✅ Case 1: GPS captured successfully
  // ═══════════════════════════════════════════════════
  if (location?.gps) {
    return {
      patientArea: finalArea,
      patientThana: finalThana,
      patientDistrict: finalDistrict,
      bookingLocation: {
        latitude: location.gps.latitude,
        longitude: location.gps.longitude,
        accuracy: location.gps.accuracy,

        country: location.geo?.country || '',
        countryCode: location.geo?.countryCode || '',
        division: location.geo?.division || '',
        district: finalDistrict,
        thana: finalThana,
        city: location.geo?.city || '',
        area: finalArea,
        road: location.geo?.road || '',
        postcode: location.geo?.postcode || '',
        fullAddress: location.geo?.fullAddress || manualAddress || '',

        browser: location.device?.browser || '',
        os: location.device?.os || '',
        deviceType: location.device?.deviceType || '',
        language: location.device?.language || '',
        screenSize: location.device?.screenSize || '',
        timezone: location.device?.timezone || '',
        referrer: location.device?.referrer || '',
        userAgent: location.device?.userAgent || '',

        distanceKm: location.distance?.distanceKm ?? null,
        distanceText: location.distance?.distanceText || '—',
        distanceCategory: location.distance?.category || 'unknown',

        source: 'gps',
        capturedAt: location.capturedAt || new Date().toISOString(),
      },
      bookingLocationSummary:
        structuredSummary || location.summary || manualAddress || 'Unknown Location',
      bookingDistanceKm: location.distance?.distanceKm ?? null,
      bookingDistanceText: location.distance?.distanceText || '—',
      bookingDistanceCategory: location.distance?.category || 'unknown',
      bookingDistanceCategoryLabel:
        location.distance?.categoryLabel || 'অজানা',
    };
  }

  // ═══════════════════════════════════════════════════
  // ✅ Case 2: GPS failed BUT manual address available
  // ═══════════════════════════════════════════════════
  const trimmedAddress = String(manualAddress || structuredSummary || '').trim();
  if (trimmedAddress) {
    const approx = getApproximateGPS(trimmedAddress);

    if (approx) {
      const km = distanceFromHospital(approx.lat, approx.lng);
      const catInfo = getDistanceCategoryInfo(km);

      return {
        patientArea: finalArea || approx.matchedName || trimmedAddress,
        patientThana: finalThana,
        patientDistrict: finalDistrict || 'চট্টগ্রাম',
        bookingLocation: {
          latitude: approx.lat,
          longitude: approx.lng,
          accuracy: null,

          country: 'Bangladesh',
          countryCode: 'BD',
          division: 'Chattogram',
          district: finalDistrict || 'Chattogram',
          thana: finalThana,
          city: 'Chattogram',
          area: finalArea || approx.matchedName || trimmedAddress,
          road: '',
          postcode: '',
          fullAddress: trimmedAddress,

          browser: location?.device?.browser || '',
          os: location?.device?.os || '',
          deviceType: location?.device?.deviceType || '',
          language: location?.device?.language || '',
          screenSize: location?.device?.screenSize || '',
          timezone: location?.device?.timezone || '',
          referrer: location?.device?.referrer || '',
          userAgent: location?.device?.userAgent || '',

          distanceKm: km,
          distanceText: formatDistance(km),
          distanceCategory: catInfo.category,

          source: 'manual-address-lookup',
          matchedName: approx.matchedName,
          matchType: approx.matchType,
          capturedAt: new Date().toISOString(),
        },
        bookingLocationSummary: structuredSummary || trimmedAddress,
        bookingDistanceKm: km,
        bookingDistanceText: formatDistance(km),
        bookingDistanceCategory: catInfo.category,
        bookingDistanceCategoryLabel: catInfo.label,
      };
    }

    // ═══════════════════════════════════════════════════
    // ✅ Case 2b: Manual address but no GPS match found
    // ═══════════════════════════════════════════════════
    return {
      patientArea: finalArea || trimmedAddress,
      patientThana: finalThana,
      patientDistrict: finalDistrict,
      bookingLocation: {
        latitude: null,
        longitude: null,
        accuracy: null,

        country: 'Bangladesh',
        countryCode: 'BD',
        division: '',
        district: finalDistrict,
        thana: finalThana,
        city: '',
        area: finalArea || trimmedAddress,
        road: '',
        postcode: '',
        fullAddress: trimmedAddress,

        browser: location?.device?.browser || '',
        os: location?.device?.os || '',
        deviceType: location?.device?.deviceType || '',
        language: location?.device?.language || '',
        screenSize: location?.device?.screenSize || '',
        timezone: location?.device?.timezone || '',
        referrer: location?.device?.referrer || '',
        userAgent: location?.device?.userAgent || '',

        distanceKm: null,
        distanceText: '—',
        distanceCategory: 'unknown',

        source: 'manual-address-only',
        capturedAt: new Date().toISOString(),
      },
      bookingLocationSummary: structuredSummary || trimmedAddress,
      bookingDistanceKm: null,
      bookingDistanceText: '—',
      bookingDistanceCategory: 'unknown',
      bookingDistanceCategoryLabel: 'অজানা',
    };
  }

  // ═══════════════════════════════════════════════════
  // ✅ Case 3: Nothing available
  // ═══════════════════════════════════════════════════
  return {
    patientArea: '',
    patientThana: '',
    patientDistrict: '',
    bookingLocation: null,
    bookingLocationSummary: 'Location not captured',
    bookingDistanceKm: null,
    bookingDistanceText: '—',
    bookingDistanceCategory: 'unknown',
    bookingDistanceCategoryLabel: 'অজানা',
  };
};

export default {
  captureGPS,
  reverseGeocode,
  getDeviceInfo,
  captureCompleteLocation,
  buildBookingLocationPayload,
};
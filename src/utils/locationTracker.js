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

    const requestPos = (highAccuracy, timeoutMs) =>
      new Promise((res) => {
        let settled = false;
        const timer = setTimeout(() => {
          if (!settled) {
            settled = true;
            res({ ok: false, code: 3 });
          }
        }, timeoutMs + 1500);

        navigator.geolocation.getCurrentPosition(
          (position) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            res({
              ok: true,
              data: {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: Math.round(position.coords.accuracy),
                capturedAt: new Date().toISOString(),
              },
            });
          },
          (error) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            res({ ok: false, code: error?.code || 0, message: error?.message || '' });
          },
          {
            enableHighAccuracy: highAccuracy,
            timeout: timeoutMs,
            maximumAge: 300000,
          }
        );
      });

    // 1) Try high-accuracy GPS first (7s), then fall back to fast network/Wi-Fi location (6s)
    requestPos(true, 7000).then((first) => {
      if (first.ok) {
        resolve(first.data);
        return;
      }
      // If user explicitly denied permission (code === 1), don't re-prompt
      if (first.code === 1) {
        console.warn('⚠️ GPS permission denied:', first.message);
        resolve(null);
        return;
      }
      requestPos(false, 6000).then((second) => {
        if (second.ok) {
          resolve(second.data);
        } else {
          console.warn('⚠️ GPS fallback failed:', second.message || 'timeout');
          resolve(null);
        }
      });
    });
  });
};

// ==================================================
// ✅ Lightweight IP-Based Fallback (when GPS is unavailable/blocked)
// ==================================================
export const BD_DIVISIONS_BN = [
  'চট্টগ্রাম বিভাগ',
  'ঢাকা বিভাগ',
  'সিলেট বিভাগ',
  'রাজশাহী বিভাগ',
  'খুলনা বিভাগ',
  'বরিশাল বিভাগ',
  'রংপুর বিভাগ',
  'ময়মনসিংহ বিভাগ',
];

const BD_DIVISION_MAP = {
  chittagong: 'চট্টগ্রাম বিভাগ',
  chattogram: 'চট্টগ্রাম বিভাগ',
  'চট্টগ্রাম': 'চট্টগ্রাম বিভাগ',
  dhaka: 'ঢাকা বিভাগ',
  'ঢাকা': 'ঢাকা বিভাগ',
  sylhet: 'সিলেট বিভাগ',
  'সিলেট': 'সিলেট বিভাগ',
  rajshahi: 'রাজশাহী বিভাগ',
  'রাজশাহী': 'রাজশাহী বিভাগ',
  khulna: 'খুলনা বিভাগ',
  'খুলনা': 'খুলনা বিভাগ',
  barisal: 'বরিশাল বিভাগ',
  barishal: 'বরিশাল বিভাগ',
  'বরিশাল': 'বরিশাল বিভাগ',
  rangpur: 'রংপুর বিভাগ',
  'রংপুর': 'রংপুর বিভাগ',
  mymensingh: 'ময়মনসিংহ বিভাগ',
  'ময়মনসিংহ': 'ময়মনসিংহ বিভাগ',
  'ময়মনসিংহ': 'ময়মনসিংহ বিভাগ',
};

const BD_DISTRICT_TO_DIVISION = {
  'চট্টগ্রাম': 'চট্টগ্রাম বিভাগ',
  'কক্সবাজার': 'চট্টগ্রাম বিভাগ',
  'কুমিল্লা': 'চট্টগ্রাম বিভাগ',
  'ফেনী': 'চট্টগ্রাম বিভাগ',
  'নোয়াখালী': 'চট্টগ্রাম বিভাগ',
  'নোয়াখালী': 'চট্টগ্রাম বিভাগ',
  'ব্রাহ্মণবাড়িয়া': 'চট্টগ্রাম বিভাগ',
  'ব্রাহ্মণবাড়িয়া': 'চট্টগ্রাম বিভাগ',
  'চাঁদপুর': 'চট্টগ্রাম বিভাগ',
  'লক্ষ্মীপুর': 'চট্টগ্রাম বিভাগ',
  'রাঙ্গামাটি': 'চট্টগ্রাম বিভাগ',
  'খাগড়াছড়ি': 'চট্টগ্রাম বিভাগ',
  'খাগড়াছড়ি': 'চট্টগ্রাম বিভাগ',
  'বান্দরবান': 'চট্টগ্রাম বিভাগ',
  'ঢাকা': 'ঢাকা বিভাগ',
  'গাজীপুর': 'ঢাকা বিভাগ',
  'নারায়ণগঞ্জ': 'ঢাকা বিভাগ',
  'নারায়ণগঞ্জ': 'ঢাকা বিভাগ',
  'নরসিংদী': 'ঢাকা বিভাগ',
  'মুন্সীগঞ্জ': 'ঢাকা বিভাগ',
  'মানিকগঞ্জ': 'ঢাকা বিভাগ',
  'টাঙ্গাইল': 'ঢাকা বিভাগ',
  'ফরিদপুর': 'ঢাকা বিভাগ',
  'মাদারীপুর': 'ঢাকা বিভাগ',
  'শরীয়তপুর': 'ঢাকা বিভাগ',
  'গোপালগঞ্জ': 'ঢাকা বিভাগ',
  'রাজবাড়ী': 'ঢাকা বিভাগ',
  'কিশোরগঞ্জ': 'ঢাকা বিভাগ',
  'সিলেট': 'সিলেট বিভাগ',
  'মৌলভীবাজার': 'সিলেট বিভাগ',
  'হবিগঞ্জ': 'সিলেট বিভাগ',
  'সুনামগঞ্জ': 'সিলেট বিভাগ',
  'রাজশাহী': 'রাজশাহী বিভাগ',
  'বগুড়া': 'রাজশাহী বিভাগ',
  'পাবনা': 'রাজশাহী বিভাগ',
  'সিরাজগঞ্জ': 'রাজশাহী বিভাগ',
  'নাটোর': 'রাজশাহী বিভাগ',
  'নওগাঁ': 'রাজশাহী বিভাগ',
  'চাঁপাইনবাবগঞ্জ': 'রাজশাহী বিভাগ',
  'জয়পুরহাট': 'রাজশাহী বিভাগ',
  'খুলনা': 'খুলনা বিভাগ',
  'যশোর': 'খুলনা বিভাগ',
  'সাতক্ষীরা': 'খুলনা বিভাগ',
  'বাগেরহাট': 'খুলনা বিভাগ',
  'কুষ্টিয়া': 'খুলনা বিভাগ',
  'ঝিনাইদহ': 'খুলনা বিভাগ',
  'চুয়াডাঙ্গা': 'খুলনা বিভাগ',
  'মেহেরপুর': 'খুলনা বিভাগ',
  'মাগুরা': 'খুলনা বিভাগ',
  'নড়াইল': 'খুলনা বিভাগ',
  'বরিশাল': 'বরিশাল বিভাগ',
  'পটুয়াখালী': 'বরিশাল বিভাগ',
  'ভোলা': 'বরিশাল বিভাগ',
  'পিরোজপুর': 'বরিশাল বিভাগ',
  'ঝালকাঠি': 'বরিশাল বিভাগ',
  'বরগুনা': 'বরিশাল বিভাগ',
  'রংপুর': 'রংপুর বিভাগ',
  'দিনাজপুর': 'রংপুর বিভাগ',
  'কুড়িগ্রাম': 'রংপুর বিভাগ',
  'গাইবান্ধা': 'রংপুর বিভাগ',
  'নীলফামারী': 'রংপুর বিভাগ',
  'লালমনিরহাট': 'রংপুর বিভাগ',
  'ঠাকুরগাঁও': 'রংপুর বিভাগ',
  'পঞ্চগড়': 'রংপুর বিভাগ',
  'ময়মনসিংহ': 'ময়মনসিংহ বিভাগ',
  'ময়মনসিংহ': 'ময়মনসিংহ বিভাগ',
  'জামালপুর': 'ময়মনসিংহ বিভাগ',
  'নেত্রকোনা': 'ময়মনসিংহ বিভাগ',
  'শেরপুর': 'ময়মনসিংহ বিভাগ',
};

export const normalizeDivisionBn = (raw = '') => {
  const cleaned = String(raw || '')
    .replace(/\bdivision\b/gi, '')
    .replace(/বিভাগ/g, '')
    .trim();
  if (!cleaned) return '';
  return BD_DIVISION_MAP[cleaned.toLowerCase()] || (cleaned.endsWith('বিভাগ') ? cleaned : `${cleaned} বিভাগ`);
};

export const normalizeDistrictBn = (raw = '') => {
  const cleaned = String(raw || '')
    .replace(/\bdistrict\b/gi, '')
    .replace(/\bdivision\b/gi, '')
    .replace(/(জেলা|বিভাগ|শহর|মহানগর|সিটি কর্পোরেশন)/g, '')
    .trim();
  if (!cleaned) return '';
  return BD_CITY_BN_MAP[cleaned.toLowerCase()] || cleaned;
};

export const inferDivisionFromDistrict = (district = '') => {
  const clean = normalizeDistrictBn(district);
  if (!clean) return '';
  return BD_DISTRICT_TO_DIVISION[clean] || '';
};

const BD_CITY_BN_MAP = {
  chittagong: 'চট্টগ্রাম',
  chattogram: 'চট্টগ্রাম',
  dhaka: 'ঢাকা',
  sylhet: 'সিলেট',
  rajshahi: 'রাজশাহী',
  khulna: 'খুলনা',
  barisal: 'বরিশাল',
  barishal: 'বরিশাল',
  rangpur: 'রংপুর',
  mymensingh: 'ময়মনসিংহ',
  comilla: 'কুমিল্লা',
  cumilla: 'কুমিল্লা',
  "cox's bazar": 'কক্সবাজার',
  coxsbazar: 'কক্সবাজার',
  feni: 'ফেনী',
  noakhali: 'নোয়াখালী',
  narayanganj: 'নারায়ণগঞ্জ',
  gazipur: 'গাজীপুর',
  brahmanbaria: 'ব্রাহ্মণবাড়িয়া',
  chandpur: 'চাঁদপুর',
  lakshmipur: 'লক্ষ্মীপুর',
  rangamati: 'রাঙ্গামাটি',
  khagrachhari: 'খাগড়াছড়ি',
  bandarban: 'বান্দরবান',
  bogra: 'বগুড়া',
  bogura: 'বগুড়া',
  jessore: 'যশোর',
  jashore: 'যশোর',
};

export const captureApproximateIpLocation = async () => {
  try {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 4500) : null;
    const res = await fetch('https://ipwho.is/', {
      signal: controller?.signal,
    });
    if (timer) clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || data.success === false) return null;

    const rawCity = String(data.city || '').trim();
    const rawRegion = String(data.region || '').trim();
    const lat = typeof data.latitude === 'number' ? data.latitude : Number(data.latitude);
    const lng = typeof data.longitude === 'number' ? data.longitude : Number(data.longitude);
    const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

    let area = '';
    let thana = '';
    let district = normalizeDistrictBn(rawCity || rawRegion);
    let division = normalizeDivisionBn(rawRegion) || inferDivisionFromDistrict(district);

    // Enrich IP coordinates with reverseGeocode / nearest CMP thana so Thana is also filled in one line!
    if (hasCoords) {
      const geo = await reverseGeocode(lat, lng).catch(() => null);
      if (geo) {
        area = geo.area || '';
        thana = geo.thana || '';
        if (geo.district) district = normalizeDistrictBn(geo.district);
        if (geo.division) division = normalizeDivisionBn(geo.division);
      }
      if (!thana) {
        thana = matchNearestCmpThana(lat, lng) || '';
      }
    }

    if (!division && district) {
      division = inferDivisionFromDistrict(district);
    }

    const summary = formatExactAddressSerial({ area, thana, district, division });
    if (!summary) return null;

    return {
      summary,
      area,
      thana,
      district,
      division,
      city: district,
      region: division,
      latitude: hasCoords ? lat : null,
      longitude: hasCoords ? lng : null,
      source: 'ip',
    };
  } catch {
    return null;
  }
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

// Generic city/metro labels that Nominatim returns in `county` / `city_district`
// which must NEVER be used as a Thana name (e.g. "চট্টগ্রাম শহর").
const isGenericCityLabel = (s = '') => {
  const val = String(s || '').trim();
  if (!val) return true;
  return /(শহর|মহানগর|সিটি কর্পোরেশন|সিটি|metropolitan|city corporation|\bcity\b|sadar metro)/i.test(
    val
  );
};

// Comprehensive Chattogram Metropolitan (16 CMP Thanas) + Chattogram Upazilas area-to-thana resolver
const CHATTOGRAM_THANA_RULES = [
  {
    thana: 'বাকলিয়া থানা',
    lat: 22.3498,
    lng: 91.8515,
    keywords: [
      'বাকলিয়া', 'বাকালিয়া', 'বাকলীয়া', 'bakalia', 'bakolia',
      'কল্পলোক', 'kalpalok', 'কালামিয়া বাজার', 'kalamia', 'সৈয়দ শাহ', 'syed shah',
      'রাজাখালী', 'rajakhali', 'চাক্তাই', 'chaktai', 'খাতুনগঞ্জ', 'khatunganj',
      'রাহাত্তারপুল', 'rahattarpul', 'বউ বাজার', 'মিয়ার বাপের মসজিদ', 'জানে আলম দোভাষ',
      'বাকলিয়া এক্সেস', 'bakalia access', 'বলিরহাট', 'bolirhat', 'দক্ষিণ বাকলিয়া', 'পূর্ব বাকলিয়া', 'পশ্চিম বাকলিয়া',
    ],
  },
  {
    thana: 'চকবাজার থানা',
    lat: 22.3578,
    lng: 91.8382,
    keywords: [
      'চকবাজার', 'chawkbazar', 'chakbazar', 'কাতালগঞ্জ', 'katalganj',
      'চন্দনপুরা', 'chandanpura', 'কাপাসগোলা', 'kapasgola', 'মসজিদ গলি',
      'দেবপাহাড়', 'debpahar', 'চট্টগ্রাম কলেজ', 'chittagong college', 'মেহেদীবাগ', 'mehedibag',
      'গনি বেকারি', 'gani bakery', 'জয়নগর', 'joynagar', 'বালি আর্কেড',
    ],
  },
  {
    thana: 'চান্দগাঁও থানা',
    lat: 22.3745,
    lng: 91.8622,
    keywords: [
      'চান্দগাঁও', 'chandgaon', 'বহদ্দারহাট', 'bahaddarhat', 'কালুরঘাট', 'kalurghat',
      'মোহরা', 'mohra', 'সিএন্ডবি', 'c&b', 'কাপ্তাই রাস্তার মাথা', 'kaptai',
      'ফরিদারপাড়া', 'faridarpara', 'মৌলভী পুকুর', 'আবাসিক', 'চান্দগাঁও আবাসিক',
      'শমসেরপাড়া', 'হাজীরপুল', 'এক কিলোমিটার',
    ],
  },
  {
    thana: 'পাঁচলাইশ থানা',
    lat: 22.3652,
    lng: 91.8335,
    keywords: [
      'পাঁচলাইশ', 'panchlaish', 'মুরাদপুর', 'muradpur', 'শুলকবহর', 'sholokbahar',
      'ষোলশহর', 'sholoshahar', '২নং গেট', '২ নং গেট', '2 no gate', 'প্রবর্তক', 'probortok',
      'মেডিকেল', 'চমেক', 'cmc', 'হামজারবাগ', 'hamzarbag', 'বিবিরহাট', 'bibirhat',
      'আতুরার ডিপো', 'aturar depo', 'ওআর নিজাম', 'o.r. nizam', 'সুগন্ধা', 'sugandha',
    ],
  },
  {
    thana: 'কোতোয়ালী থানা',
    lat: 22.3385,
    lng: 91.8358,
    keywords: [
      'কোতোয়ালী', 'কোতোয়ালি', 'kotwali', 'আন্দরকিল্লা', 'anderkilla',
      'জামালখান', 'jamalkhan', 'কাজীর দেউড়ি', 'kazir dewri', 'নিউ মার্কেট', 'new market',
      'রিয়াজউদ্দিন বাজার', 'reazuddin', 'চেরাগী পাহাড়', 'cheragi', 'লালদীঘি', 'laldighi',
      'এনায়েত বাজার', 'enayet bazar', 'পাথরঘাটা', 'patharghata', 'ফিরিঙ্গি বাজার', 'firingi bazar',
      'আলকরণ', 'alkaran', 'নন্দনকানন', 'nandankanon', 'স্টেশন রোড', 'আসকারদীঘি', 'বক্সিরহাট',
    ],
  },
  {
    thana: 'খুলশী থানা',
    lat: 22.3622,
    lng: 91.8128,
    keywords: [
      'খুলশী', 'khulshi', 'জিইসি', 'gec', 'লালখান বাজার', 'lalkhan bazar',
      'নাসিরাবাদ', 'nasirabad', 'ওয়াসা', 'wasa', 'দামপাড়া', 'dampara',
      'জাকির হোসেন রোড', 'zakir hossain', 'গরীবুল্লাহ শাহ', 'ফয়\'স লেক', 'foys lake',
      'সানমার', 'sanmar', 'আমবাগান', 'ambagan', 'ঝাউতলা', 'jhautala',
    ],
  },
  {
    thana: 'বায়েজিদ বোস্তামী থানা',
    lat: 22.3932,
    lng: 91.8225,
    keywords: [
      'বায়েজিদ', 'bayezid', 'অক্সিজেন', 'oxygen', 'বালুছড়া', 'baluchara',
      'শেরশাহ', 'shershah', 'রৌফাবাদ', 'roufabad', 'কুলগাঁও', 'kulgaon',
      'জালালাবাদ', 'jalalabad', 'নয়াহাট', 'টেক্সটাইল', 'পলিটেকনিক', 'অন্নপূর্ণা',
    ],
  },
  {
    thana: 'ডবলমুরিং থানা',
    lat: 22.3292,
    lng: 91.8125,
    keywords: [
      'ডবলমুরিং', 'double mooring', 'doublemuring', 'doublemooring', 'আগ্রাবাদ', 'agrabad', 'দেওয়ানহাট', 'dewanhut', 'dewanhat',
      'চৌমুহনী', 'chowmuhani', 'বাদামতলী', 'badamtoli', 'পাঠানটুলী', 'pathantuli',
      'মনসুরাবাদ', 'mansurabad', 'মিস্ত্রিপাড়া', 'বেপারীপাড়া', 'কদমতলী', 'kadamtali',
    ],
  },
  {
    thana: 'হালিশহর থানা',
    lat: 22.3375,
    lng: 91.7875,
    keywords: [
      'হালিশহর', 'halishahar', 'বড়পোল', 'boropol', 'নয়াবাজার', 'nayabazar',
      'ছোটপোল', 'chotopol', 'রামপুর', 'rampur', 'সবুজবাগ', 'শান্তিবাগ',
      'আর্টিলারি', 'artillery', 'ব্লক', 'হালিশহর হাউজিং', 'আনন্দবাজার',
    ],
  },
  {
    thana: 'পাহাড়তলী থানা',
    lat: 22.3628,
    lng: 91.7872,
    keywords: [
      'পাহাড়তলী', 'pahartali', 'একে খান', 'ak khan', 'অলংকার', 'alankar',
      'সাগরিকা', 'sagarika', 'সরাইপাড়া', 'saraipara', 'নয়হাট', 'পাহাড়তলী বাজার',
    ],
  },
  {
    thana: 'আকবরশাহ থানা',
    lat: 22.3792,
    lng: 91.7845,
    keywords: [
      'আকবরশাহ', 'akbarshah', 'কর্নেলহাট', 'colonelhat', 'ফিরোজশাহ', 'firoz shah',
      'সিটি গেট', 'city gate', 'কৈবল্যধাম', 'বিশ্বকলোনি', 'bishwa colony', 'উত্তর কাট্টলী', 'কাট্টলী', 'kattali',
    ],
  },
  {
    thana: 'সদরঘাট থানা',
    lat: 22.3265,
    lng: 91.8295,
    keywords: [
      'সদরঘাট', 'sadarghat', 'মাদারবাড়ি', 'madarbari', 'মাঝিরঘাট', 'majhirghat',
      'নালাপাড়া', 'nalapara', 'আইস ফ্যাক্টরি', 'পশ্চিম মাদারবাড়ি', 'পূর্ব মাদারবাড়ি',
    ],
  },
  {
    thana: 'বন্দর থানা',
    lat: 22.3095,
    lng: 91.8055,
    keywords: [
      'বন্দর', 'bandar', 'নিমতলা', 'nimtala', 'সল্টগোলা', 'saltgola',
      'গোসাইলডাঙ্গা', 'gosaildanga', 'কাস্টমস', 'customs', 'মাইলের মাথা', 'বারিক বিল্ডিং',
    ],
  },
  {
    thana: 'ইপিজেড থানা',
    lat: 22.2888,
    lng: 91.7878,
    keywords: [
      'ইপিজেড', 'epz', 'সিইপিজেড', 'cepz', 'বন্দরটিলা', 'bandartila',
      'ফ্রিপোর্ট', 'freeport', 'কলসি দিঘীর পাড়', 'ব্যারিস্টার কলেজ', 'নিউ মুরিং',
    ],
  },
  {
    thana: 'পতেঙ্গা থানা',
    lat: 22.2535,
    lng: 91.7975,
    keywords: [
      'পতেঙ্গা', 'patenga', 'কাটগড়', 'katgor', 'নেভাল', 'naval',
      'বিমানবন্দর', 'airport', 'শাহ আমানত বিমানবন্দর', 'স্টিল মিল', 'steel mill',
      'বিজয়নগর', 'দক্ষিণ পতেঙ্গা', 'উত্তর পতেঙ্গা', 'সিমেন্ট ক্রসিং',
    ],
  },
  {
    thana: 'কর্ণফুলী থানা',
    lat: 22.3135,
    lng: 91.8555,
    keywords: [
      'কর্ণফুলী', 'karnaphuli', 'মইজ্জারটেক', 'moijjartek', 'নতুন ব্রিজ', 'notun bridge',
      'শাহ আমানত সেতু', 'চরপাথরঘাটা', 'charpatharghata', 'শিকলবাহা', 'shikalbaha',
      'জুলধা', 'juldha', 'বড়উঠান', 'চরলক্ষ্যা', 'খোয়াজনগর', 'কলেজ বাজার',
    ],
  },
  // Chattogram District Upazilas (no metro GPS fallback, keyword-matched)
  { thana: 'পটিয়া উপজেলা', keywords: ['পটিয়া', 'patiya'] },
  { thana: 'বোয়ালখালী উপজেলা', keywords: ['বোয়ালখালী', 'boalkhali'] },
  { thana: 'আনোয়ারা উপজেলা', keywords: ['আনোয়ারা', 'anwara', 'anowara'] },
  { thana: 'হাটহাজারী উপজেলা', keywords: ['হাটহাজারী', 'hathazari', 'চট্টগ্রাম বিশ্ববিদ্যালয়', 'ফতেয়াবাদ'] },
  { thana: 'রাউজান উপজেলা', keywords: ['রাউজান', 'raozan'] },
  { thana: 'রাঙ্গুনিয়া উপজেলা', keywords: ['রাঙ্গুনিয়া', 'rangunia'] },
  { thana: 'সীতাকুণ্ড উপজেলা', keywords: ['সীতাকুণ্ড', 'sitakunda', 'কুমিরা', 'ভাটিয়ারী', 'ফৌজদারহাট'] },
  { thana: 'মিরসরাই উপজেলা', keywords: ['মিরসরাই', 'mirsharai', 'mirsarai', 'বারইয়ারহাট'] },
  { thana: 'ফটিকছড়ি উপজেলা', keywords: ['ফটিকছড়ি', 'fatikchhari', 'নাজিরহাট'] },
  { thana: 'চন্দনাইশ উপজেলা', keywords: ['চন্দনাইশ', 'chandanaish', 'দোহাজারী'] },
  { thana: 'সাতকানিয়া উপজেলা', keywords: ['সাতকানিয়া', 'satkania', 'কেরানীহাট'] },
  { thana: 'লোহাগাড়া উপজেলা', keywords: ['লোহাগাড়া', 'lohagara'] },
  { thana: 'বাঁশখালী উপজেলা', keywords: ['বাঁশখালী', 'banskhali'] },
  { thana: 'সন্দ্বীপ উপজেলা', keywords: ['সন্দ্বীপ', 'sandwip'] },
];

function matchChattogramThanaByText(text = '') {
  const hay = String(text || '').toLowerCase();
  if (!hay) return '';
  for (const rule of CHATTOGRAM_THANA_RULES) {
    if (rule.keywords.some((kw) => hay.includes(kw.toLowerCase()))) {
      return rule.thana;
    }
  }
  return '';
}

function matchNearestCmpThana(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number') return '';
  // Bounding box roughly covering Chattogram Metropolitan area
  if (lat < 22.21 || lat > 22.45 || lng < 91.74 || lng > 91.92) return '';

  let bestThana = '';
  let bestDistSq = Infinity;
  for (const rule of CHATTOGRAM_THANA_RULES) {
    if (typeof rule.lat !== 'number' || typeof rule.lng !== 'number') continue;
    const dLat = lat - rule.lat;
    const dLng = lng - rule.lng;
    const distSq = dLat * dLat + dLng * dLng;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      bestThana = rule.thana;
    }
  }
  // Max ~5.5km (~0.05 deg) radius from a CMP thana centroid
  return bestDistSq <= 0.0025 ? bestThana : '';
}

export const formatAreaThanaDistrict = ({ area = '', thana = '', district = '', division = '' } = {}) => {
  const result = [];
  [area, thana, district, division].forEach((raw) => {
    const val = String(raw || '').trim();
    if (!val) return;
    if (!result.some((existing) => existing.toLowerCase() === val.toLowerCase())) {
      result.push(val);
    }
  });
  return result.join(', ');
};

// Clean display label for Thana (e.g. "খুলশী থানা" -> "খুলশী")
export const cleanThanaDisplay = (raw = '') =>
  String(raw || '')
    .replace(/\s*(থানা|thana)$/i, '')
    .trim();

// Compact 1-line serial format: এলাকা, থানা, জেলা (e.g. "লালখান বাজার, খুলশী, চট্টগ্রাম")
export const formatExactAddressSerial = ({ area = '', thana = '', district = '' } = {}) => {
  const cleanArea = String(area || '').trim();
  const cleanThana = cleanThanaDisplay(thana);
  const cleanDistrict = normalizeDistrictBn(district);

  const result = [];
  [cleanArea, cleanThana, cleanDistrict].forEach((val) => {
    if (!val) return;
    if (!result.some((existing) => isSamePlace(existing, val))) {
      result.push(val);
    }
  });
  return result.join(', ');
};

// Parse structured { area, thana, district, division } from any free-text Bengali/English address
export const parseStructuredBangladeshAddress = (rawAddress = '') => {
  const raw = String(rawAddress || '').trim();
  if (!raw) {
    return { area: '', thana: '', district: '', division: '', formatted: '' };
  }

  const parts = raw
    .split(/[,،]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  let division = '';
  let district = '';
  let thana = '';
  const areaParts = [];

  parts.forEach((part) => {
    if (/বিভাগ|division/i.test(part)) {
      division = normalizeDivisionBn(part);
      return;
    }
    if (/থানা|thana|উপজেলা|upazila/i.test(part)) {
      if (!thana) thana = part;
      return;
    }
    const maybeDistrict = normalizeDistrictBn(part);
    if (!district && BD_DISTRICT_TO_DIVISION[maybeDistrict] && parts.length >= 2) {
      district = maybeDistrict;
      return;
    }
    areaParts.push(part);
  });

  // Match known Chattogram Thanas / Upazilas from full text if not explicitly found
  const matchedCtgThana = matchChattogramThanaByText(raw);
  if (!thana && matchedCtgThana) {
    thana = matchedCtgThana;
  }

  // If Chattogram thana matched, infer district & division
  if (matchedCtgThana) {
    if (!district) district = 'চট্টগ্রাম';
    if (!division) division = 'চট্টগ্রাম বিভাগ';
  }

  // Check if any known district appears anywhere in raw text
  if (!district) {
    const lowerRaw = raw.toLowerCase();
    for (const [enKey, bnDist] of Object.entries(BD_CITY_BN_MAP)) {
      if (lowerRaw.includes(enKey)) {
        district = bnDist;
        break;
      }
    }
  }
  if (!district) {
    for (const bnDist of Object.keys(BD_DISTRICT_TO_DIVISION)) {
      if (raw.includes(bnDist)) {
        district = bnDist;
        break;
      }
    }
  }

  if (!division && district) {
    division = inferDivisionFromDistrict(district);
  }

  const area = areaParts
    .filter((p) => !isSamePlace(p, thana) && !isSamePlace(p, district) && !isSamePlace(p, division))
    .join(', ');

  return {
    area: area || (parts.length === 1 && !thana && !district && !division ? parts[0] : ''),
    thana,
    district,
    division,
    formatted: formatExactAddressSerial({ area, thana, district, division }) || raw,
  };
};

function extractBangladeshAddressParts(addr = {}, displayName = '', lat = null, lng = null) {
  const displayParts = String(displayName || '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  // 1) District (জেলা)
  let district =
    addr.state_district ||
    displayParts.find((p) => /জেলা|district/i.test(p)) ||
    (addr.city && !/থানা|thana|উপজেলা|upazila/i.test(addr.city) ? addr.city : '') ||
    (addr.county && !/থানা|thana|উপজেলা|upazila/i.test(addr.county) && !isGenericCityLabel(addr.county)
      ? addr.county
      : '') ||
    '';

  if (!district && addr.state) {
    district = String(addr.state).replace(/\s*(বিভাগ|division)$/i, '').trim();
  }
  // Normalize "চট্টগ্রাম শহর" / "চট্টগ্রাম সিটি কর্পোরেশন" → "চট্টগ্রাম" if it ended up in district
  if (/চট্টগ্রাম\s*(শহর|মহানগর|সিটি)/i.test(district)) {
    district = 'চট্টগ্রাম জেলা';
  }

  // 2) Thana / Upazila (আসল থানা — কখনো "চট্টগ্রাম শহর" বা জেনেরিক সিটি নাম নয়)
  const thanaCandidates = [
    addr.city_district,
    addr.borough,
    addr.subdistrict,
    addr.suburb,
    addr.quarter,
    addr.municipality,
    addr.town,
    addr.county,
  ].filter((c) => c && !isGenericCityLabel(c));

  const combinedText = [
    addr.neighbourhood,
    addr.quarter,
    addr.suburb,
    addr.road,
    addr.borough,
    addr.city_district,
    addr.town,
    addr.village,
    displayName,
  ]
    .filter(Boolean)
    .join(' , ');

  // Priority A: Explicit Thana/Upazila tag from Nominatim (non-generic)
  let thana =
    thanaCandidates.find(
      (c) => /থানা|thana|উপজেলা|upazila/i.test(c) && !isSamePlace(c, district)
    ) ||
    displayParts.find(
      (p) =>
        /থানা|thana|উপজেলা|upazila/i.test(p) &&
        !isGenericCityLabel(p) &&
        !isSamePlace(p, district)
    ) ||
    '';

  // Priority B: Known Chattogram Thana / Upazila keyword match (Chawkbazar, Bakalia, Chandgaon, Panchlaish, etc.)
  if (!thana) {
    thana = matchChattogramThanaByText(combinedText);
  }

  // Priority C: Non-generic metropolitan suburb / borough / city_district / county
  if (!thana) {
    thana =
      [
        addr.city_district,
        addr.borough,
        addr.subdistrict,
        addr.suburb,
        addr.municipality,
        addr.town,
        addr.county,
      ].find((c) => c && !isGenericCityLabel(c) && !isSamePlace(c, district)) || '';
  }

  // Priority D: If inside Chattogram Metro GPS bounds and still no specific thana, resolve nearest CMP Thana
  if (!thana || isGenericCityLabel(thana)) {
    const gpsThana = matchNearestCmpThana(lat, lng);
    if (gpsThana) thana = gpsThana;
  }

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
  ].filter((c) => c && !isGenericCityLabel(c));

  let area =
    areaCandidates.find((c) => !isSamePlace(c, thana) && !isSamePlace(c, district)) ||
    addr.road ||
    addr.neighbourhood ||
    addr.suburb ||
    addr.village ||
    '';

  const cleanDistrict = normalizeDistrictBn(district);
  const cleanDivision =
    normalizeDivisionBn(addr.state || addr.region || displayParts.find((p) => /বিভাগ|division/i.test(p)) || '') ||
    inferDivisionFromDistrict(cleanDistrict) ||
    (matchChattogramThanaByText(combinedText) ? 'চট্টগ্রাম বিভাগ' : '');

  return {
    area: String(area || '').trim(),
    thana: String(thana || '').trim(),
    district: cleanDistrict || String(district || '').trim(),
    division: cleanDivision,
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
    const { area, thana, district, division } = extractBangladeshAddressParts(
      addr,
      data.display_name || '',
      lat,
      lng
    );

    return {
      country: addr.country || '',
      countryCode: addr.country_code?.toUpperCase() || '',
      division,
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

    const formattedSummary = formatExactAddressSerial({
      area: geo?.area || '',
      thana: geo?.thana || '',
      district: geo?.district || '',
      division: geo?.division || '',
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
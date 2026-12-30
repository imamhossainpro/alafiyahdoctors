// src/dpb/DepartmentIcons.jsx
// ==================================================
// 🏥 Custom Minimalist Medical SVG Icon Library
// ==================================================
// ✅ 100% Custom Medical Symbols — ZERO eyes, ZERO faces, ZERO human silhouettes
// ✅ Auto-matches Bangla & English department names + legacy icon keys
// ==================================================
import React from 'react';

const svgProps = (size = 18, color = 'currentColor') => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: color,
  strokeWidth: 2.05,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

// 🩺 মেডিসিন বিভাগ — Custom Stethoscope + Clinical Plus
export function MedicineIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="M5 4v5a5 5 0 0 0 10 0V4" />
      <path d="M5 4h2" />
      <path d="M13 4h2" />
      <path d="M10 14v2a4 4 0 0 0 8 0v-2.5" />
      <circle cx="18" cy="11.5" r="2" />
      <path d="M10 6.5v3" />
      <path d="M8.5 8h3" />
    </svg>
  );
}

// 🦷 ডেন্টাল বিভাগ — Custom Clean Molar Tooth (ZERO face/smile)
export function DentalIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="M7.5 3.5c-2.5 0-4.2 2-4.2 4.6 0 2.1.7 3.6 1.3 5.5.6 1.9 1.2 6.4 2.8 6.4 1.2 0 1.7-3.4 2.6-4.7.5-.7 1.5-.7 2 0 .9 1.3 1.4 4.7 2.6 4.7 1.6 0 2.2-4.5 2.8-6.4.6-1.9 1.3-3.4 1.3-5.5 0-2.6-1.7-4.6-4.2-4.6-1.2 0-2.2.5-3.5.5s-2.3-.5-3.5-.5Z" />
      <path d="M9.5 7.5h5" />
    </svg>
  );
}

// 🍼 শিশু ও নবজাতক বিভাগ — Custom Baby Feeding Bottle + Star (ZERO baby face/eyes)
export function PediatricsIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="M10.2 3.2c0-.7.8-1.2 1.8-1.2s1.8.5 1.8 1.2l.4 2.3H9.8l.4-2.3Z" />
      <rect x="8" y="5.5" width="8" height="2.6" rx="1.2" />
      <path d="M8.5 8.1h7a1.5 1.5 0 0 1 1.5 1.5v8.9A2.5 2.5 0 0 1 14.5 21h-5A2.5 2.5 0 0 1 7 18.5V9.6a1.5 1.5 0 0 1 1.5-1.5Z" />
      <path d="M7.5 12h2.8" />
      <path d="M7.5 15h3.5" />
      <path d="M7.5 18h2.5" />
    </svg>
  );
}

// 🌸 গাইনী ও প্রসূতি বিভাগ — Custom Lotus Blossom + Care Shield (ZERO human figure)
export function GynaeIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="M12 4.5c2 2.4 3 4.8 3 7.1 0 2.5-1.3 4.4-3 5.4-1.7-1-3-2.9-3-5.4 0-2.3 1-4.7 3-7.1Z" />
      <path d="M12 17c-3.2-.3-6-2.5-7-5.8 2.4-.5 4.8.4 6.2 2" />
      <path d="M12 17c3.2-.3 6-2.5 7-5.8-2.4-.5-4.8.4-6.2 2" />
      <path d="M6.5 19.5h11" />
    </svg>
  );
}

// ❤️ হৃদরোগ বিভাগ — Custom Heart with ECG Pulse Line
export function CardiologyIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="M12 20.5s-7.5-4.7-9-9.4C2 7.8 4.2 4.5 7.6 4.5c2 0 3.5 1.1 4.4 2.5.9-1.4 2.4-2.5 4.4-2.5 3.4 0 5.6 3.3 4.6 6.6-1.5 4.7-9 9.4-9 9.4Z" />
      <path d="M6.5 12h2.2l1.3-2.6 2 5 1.4-2.4h2.6" />
    </svg>
  );
}

// ✂️ সার্জারী ও অপারেশন বিভাগ — Custom Medical Cross Shield + Precision Scalpel
export function SurgeryIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="M12 2.8 4.5 6v5.8c0 4.6 3.1 8.4 7.5 9.7 4.4-1.3 7.5-5.1 7.5-9.7V6L12 2.8Z" />
      <path d="M12 8.2v7.6" />
      <path d="M8.2 12h7.6" />
    </svg>
  );
}

// 🦴 অর্থোপেডিক্স বিভাগ — Custom Orthopedic Bone & Alignment Arc
export function OrthopedicsIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="M16.8 5.2a2.2 2.2 0 1 1 2 3.7l-9.9 9.9a2.2 2.2 0 1 1-3.7-2 2.2 2.2 0 1 1 2-3.7l9.9-9.9a2.2 2.2 0 0 1 2.7.5" />
      <path d="M6.5 4.5a3.5 3.5 0 0 1 3 1.5" />
      <path d="M14.5 18a3.5 3.5 0 0 0 3 1.5" />
    </svg>
  );
}

// 🔊 নাক-কান-গলা (ENT) — Custom Clinical Tuning Fork + Sound Waves (ZERO ear/face)
export function EntIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="M9 3.5v6.5a3 3 0 0 0 6 0V3.5" />
      <path d="M12 13v7.5" />
      <path d="M9.5 20.5h5" />
      <path d="M5.5 6.5a4.5 4.5 0 0 0 0 5" />
      <path d="M18.5 6.5a4.5 4.5 0 0 1 0 5" />
    </svg>
  );
}

// 💧 চর্ম ও স্কিন বিভাগ — Custom Care Droplet + Leaf Vein
export function DermatologyIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="M12 3.2C8.5 7.4 6 10.6 6 14a6 6 0 0 0 12 0c0-3.4-2.5-6.6-6-10.8Z" />
      <path d="M12 10.5v6.5" />
      <path d="M12 14.2 14.8 12" />
      <path d="M12 15.6 9.5 13.8" />
    </svg>
  );
}

// ⚡ ফিজিওথেরাপি ও হিজামা — Custom Mobility Pulse Wave + Care Ring
export function PhysioIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M6.5 12.5h2.5l1.6-3.8 2.6 6.6 1.7-2.8h2.6" />
    </svg>
  );
}

// 👓 চক্ষু (যদি থাকে) — Custom Optical Lens / Frame (ZERO eyeball/eye)
export function OpticalIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <rect x="3" y="9" width="7" height="6" rx="3" />
      <rect x="14" y="9" width="7" height="6" rx="3" />
      <path d="M10 12h4" />
      <path d="M3 11.5 2 10" />
      <path d="M21 11.5 22 10" />
    </svg>
  );
}

// 🧠 নিউরোলজি — Custom Neural Circuit Wave (ZERO face)
export function NeuroIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <circle cx="12" cy="12" r="2.2" />
      <circle cx="5.5" cy="7.5" r="1.6" />
      <circle cx="18.5" cy="7.5" r="1.6" />
      <circle cx="5.5" cy="16.5" r="1.6" />
      <circle cx="18.5" cy="16.5" r="1.6" />
      <path d="M7 8.4 10.2 10.8" />
      <path d="M17 8.4 13.8 10.8" />
      <path d="M7 15.6 10.2 13.2" />
      <path d="M17 15.6 13.8 13.2" />
    </svg>
  );
}

// 🫁 বক্ষব্যাধি / শ্বাসকষ্ট — Custom Clean Lungs Airway
export function ChestIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="M12 4v8" />
      <path d="M12 9.5 8.5 11" />
      <path d="M12 9.5 15.5 11" />
      <path d="M9.5 7.5C6.5 8 4 11.2 4 15.2c0 2.4 1.4 3.8 3.2 3.8 1.6 0 2.5-1.1 2.5-2.8V7.5Z" />
      <path d="M14.5 7.5c3 .5 5.5 3.7 5.5 7.7 0 2.4-1.4 3.8-3.2 3.8-1.6 0-2.5-1.1-2.5-2.8V7.5Z" />
    </svg>
  );
}

// 🧪 গ্যাস্ট্রো / ডায়াবেটিস / ল্যাব — Custom Clinical Capsule & Plus
export function PillCareIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="m10.5 20.5 9-9a4.24 4.24 0 0 0-6-6l-9 9a4.24 4.24 0 0 0 6 6Z" />
      <path d="m8.5 8.5 7 7" />
    </svg>
  );
}

// 🏥 ডায়াগনস্টিক / কিডনি / জেনারেল — Custom Medical Kit
export function MedicalKitIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <rect x="3.5" y="7" width="17" height="13" rx="3" />
      <path d="M9 7V5.2A1.7 1.7 0 0 1 10.7 3.5h2.6A1.7 1.7 0 0 1 15 5.2V7" />
      <path d="M12 10.5v6" />
      <path d="M9 13.5h6" />
    </svg>
  );
}

// 🌡️ জ্বর / জেনারেল চেকআপ — Custom Thermometer
export function ThermoIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a3.8 3.8 0 1 0 4 0Z" />
      <path d="M12 9v6.5" />
    </svg>
  );
}

// 💉 ভ্যাকসিন / ইনজেকশন / ইমার্জেন্সি — Custom Syringe
export function SyringeCareIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="m18 2 4 4" />
      <path d="m17 7 3-3" />
      <path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5" />
      <path d="m9 11 4 4" />
      <path d="m5 19-3 3" />
      <path d="m14 4 6 6" />
    </svg>
  );
}

// 🍃 খাদ্য ও পুষ্টি বিভাগ — Custom Botanical Leaf & Bowl (ZERO face)
export function NutritionIcon({ size = 18, color = 'currentColor' }) {
  return (
    <svg {...svgProps(size, color)}>
      <path d="M5 12h14a7 7 0 0 1-14 0Z" />
      <path d="M9 19.5h6" />
      <path d="M12 12V6.5" />
      <path d="M12 7c2.5-3 6-3 6.5-3 0 3.5-2 6-6.5 6" />
      <path d="M12 9c-1.8-2.2-4.2-2.4-5-2.3.2 2.5 1.8 4.3 5 4.3" />
    </svg>
  );
}

export const CUSTOM_DEPT_ICONS = {
  Stethoscope: MedicineIcon,
  Scissors: SurgeryIcon,
  Heart: CardiologyIcon,
  Baby: PediatricsIcon,
  Bone: OrthopedicsIcon,
  Syringe: SyringeCareIcon,
  Pill: PillCareIcon,
  Activity: PhysioIcon,
  Brain: NeuroIcon,
  Eye: OpticalIcon,
  Utensils: NutritionIcon,
  Smile: DentalIcon,
  Sparkles: GynaeIcon,
  User: MedicalKitIcon,
  Droplet: DermatologyIcon,
  Thermometer: ThermoIcon,
  Ear: EntIcon,
  Chest: ChestIcon,
  Dental: DentalIcon,
  Gynae: GynaeIcon,
  Nutrition: NutritionIcon,
};

// ✅ Smartly picks the exact bespoke faceless medical icon by department name first, then icon key
export function getDepartmentIcon(dept = {}) {
  const name = String(dept?.name || '').toLowerCase();

  if (/ডেন্টাল|দন্ত|দাঁত|dental|tooth|oral/.test(name)) return DentalIcon;
  if (/শিশু|নবজাতক|পেডিয়াট্রিক|পেডিয়াট্রিক|child|pediatric|nicu/.test(name)) return PediatricsIcon;
  if (/গাইনী|গাইনি|প্রসূতি|স্ত্রী|মাতৃ|gynae|gynec|obs/.test(name)) return GynaeIcon;
  if (/হৃদ|কার্ডি|হার্ট|cardio|heart/.test(name)) return CardiologyIcon;
  if (/অর্থো|হাড়|হাড়|জয়েন্ট|ট্রমা|ortho|bone/.test(name)) return OrthopedicsIcon;
  if (/নাক|কান|গলা|ent|অটোল্যারিং/.test(name)) return EntIcon;
  if (/সার্জারী|সার্জারি|অপারেশন|ল্যাপারো|surgery/.test(name)) return SurgeryIcon;
  if (/চর্ম|যৌন|এলার্জি|স্কিন|derma|skin/.test(name)) return DermatologyIcon;
  if (/ফিজিও|হিজামা|বাত|ব্যথা|physio|hijama/.test(name)) return PhysioIcon;
  if (/চক্ষু|অপটিক|ophtha|eye/.test(name)) return OpticalIcon;
  if (/নিউরো|স্নায়ু|মস্তিষ্ক|neuro/.test(name)) return NeuroIcon;
  if (/বক্ষ|শ্বাস|ফুসফুস|অ্যাজমা|chest|pulmo|respir/.test(name)) return ChestIcon;
  if (/খাদ্য|পুষ্টি|ডায়েট|ডায়েট|nutrition|diet/.test(name)) return NutritionIcon;
  if (/মেডিসিন|medicine|internal/.test(name)) return MedicineIcon;
  if (/ডায়াবেটিস|ডায়াবেটিস|হরমোন|থাইরয়েড|diabet|endocrin/.test(name)) return PillCareIcon;
  if (/গ্যাস্ট্রো|লিভার|কিডনি|ইউরো|gastro|liver|nephro|uro/.test(name)) return MedicalKitIcon;

  return CUSTOM_DEPT_ICONS[dept?.icon] || MedicineIcon;
}

// 🎨 Clinical Color Psychology Palette per Medical Department (Harmonized Editorial Tones)
export function getDepartmentPsychologyTheme(dept = {}) {
  const name = String(dept?.name || '').toLowerCase();

  // 🌸 গাইনী ও প্রসূতি — Warm Rose-Magenta (মাতৃত্ব, যত্ন ও নিরাপদ আস্থা)
  if (/গাইনী|গাইনি|প্রসূতি|স্ত্রী|মাতৃ|gynae|gynec|obs/.test(name)) {
    return {
      primary: '#be185d',
      gradient: 'linear-gradient(135deg, #9d174d 0%, #db2777 100%)',
      softBg: '#fdf2f8',
      softBorder: '#fbcfe8',
      shadow: 'rgba(190, 24, 93, 0.34)',
    };
  }
  // 🩺 মেডিসিন — Clinical Trust Blue (বিশ্বাস, স্থিরতা ও নির্ভুল চিকিৎসা)
  if (/মেডিসিন|medicine|internal/.test(name)) {
    return {
      primary: '#1d4ed8',
      gradient: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
      softBg: '#eff6ff',
      softBorder: '#bfdbfe',
      shadow: 'rgba(29, 78, 216, 0.34)',
    };
  }
  // 🍼 শিশু ও নবজাতক / NICU — Gentle Emerald-Teal (নবজাতকের সতেজতা ও সুরক্ষা)
  if (/শিশু|নবজাতক|পেডিয়াট্রিক|পেডিয়াট্রিক|child|pediatric|nicu/.test(name)) {
    return {
      primary: '#0f766e',
      gradient: 'linear-gradient(135deg, #115e59 0%, #0d9488 100%)',
      softBg: '#f0fdfa',
      softBorder: '#99f6e4',
      shadow: 'rgba(15, 118, 110, 0.34)',
    };
  }
  // ❤️ হৃদরোগ — Vital Crimson Red (হৃদস্পন্দন ও প্রাণশক্তি)
  if (/হৃদ|কার্ডি|হার্ট|cardio|heart/.test(name)) {
    return {
      primary: '#b91c1c',
      gradient: 'linear-gradient(135deg, #991b1b 0%, #dc2626 100%)',
      softBg: '#fef2f2',
      softBorder: '#fecaca',
      shadow: 'rgba(185, 28, 28, 0.30)',
    };
  }
  // ✂️ সার্জারী — Deep Surgical Indigo (সূক্ষ্ম দক্ষতা ও জীবাণুমুক্ত আস্থা)
  if (/সার্জারী|সার্জারি|অপারেশন|ল্যাপারো|surgery/.test(name)) {
    return {
      primary: '#4338ca',
      gradient: 'linear-gradient(135deg, #312e81 0%, #4f46e5 100%)',
      softBg: '#eef2ff',
      softBorder: '#c7d2fe',
      shadow: 'rgba(67, 56, 202, 0.34)',
    };
  }
  // 🦷 ডেন্টাল — Sparkling Sky-Cyan (পরিচ্ছন্নতা ও উজ্জ্বল হাসি)
  if (/ডেন্টাল|দন্ত|দাঁত|dental|tooth|oral/.test(name)) {
    return {
      primary: '#0e7490',
      gradient: 'linear-gradient(135deg, #155e75 0%, #0891b2 100%)',
      softBg: '#ecfeff',
      softBorder: '#a5f3fc',
      shadow: 'rgba(14, 116, 144, 0.30)',
    };
  }
  // 🦴 অর্থোপেডিক্স — Structural Ocean-Steel (দৃঢ়তা ও হাড়ের শক্তি)
  if (/অর্থো|হাড়|হাড়|জয়েন্ট|ট্রমা|ortho|bone/.test(name)) {
    return {
      primary: '#0369a1',
      gradient: 'linear-gradient(135deg, #075985 0%, #0284c7 100%)',
      softBg: '#f0f9ff',
      softBorder: '#bae6fd',
      shadow: 'rgba(3, 105, 161, 0.34)',
    };
  }
  // 💧 চর্মরোগ ও স্কিন — Soothing Botanical Violet (ত্বকের প্রশান্তি ও সতেজতা)
  if (/চর্ম|যৌন|এলার্জি|স্কিন|derma|skin/.test(name)) {
    return {
      primary: '#7e22ce',
      gradient: 'linear-gradient(135deg, #6b21a8 0%, #9333ea 100%)',
      softBg: '#faf5ff',
      softBorder: '#e9d5ff',
      shadow: 'rgba(126, 34, 206, 0.34)',
    };
  }
  // 🔊 নাক-কান-গলা (ENT) — Warm Sensory Amber (স্পষ্টতা ও সংবেদনশীল যত্ন)
  if (/নাক|কান|গলা|ent|অটোল্যারিং/.test(name)) {
    return {
      primary: '#b45309',
      gradient: 'linear-gradient(135deg, #92400e 0%, #d97706 100%)',
      softBg: '#fffbeb',
      softBorder: '#fde68a',
      shadow: 'rgba(180, 83, 9, 0.34)',
    };
  }
  // 🍃 খাদ্য ও পুষ্টি — Fresh Vitality Green (প্রাকৃতিক পুষ্টি ও সুষম স্বাস্থ্য)
  if (/খাদ্য|পুষ্টি|ডায়েট|ডায়েট|nutrition|diet/.test(name)) {
    return {
      primary: '#15803d',
      gradient: 'linear-gradient(135deg, #166534 0%, #16a34a 100%)',
      softBg: '#f0fdf4',
      softBorder: '#bbf7d0',
      shadow: 'rgba(21, 128, 61, 0.34)',
    };
  }
  // 🧪 গ্যাস্ট্রো / লিভার / ডায়াবেটিস / কিডনি — Balancing Emerald-Forest
  if (/গ্যাস্ট্রো|লিভার|ডায়াবেটিস|ডায়াবেটিস|হরমোন|থাইরয়েড|কিডনি|ইউরো|gastro|liver|diabet|nephro|uro/.test(name)) {
    return {
      primary: '#047857',
      gradient: 'linear-gradient(135deg, #065f46 0%, #10b981 100%)',
      softBg: '#ecfdf5',
      softBorder: '#a7f3d0',
      shadow: 'rgba(4, 120, 87, 0.34)',
    };
  }
  // 🧠 নিউরোলজি — Royal Purple (স্নায়বিক প্রশান্তি ও মনোযোগ)
  if (/নিউরো|স্নায়ু|মস্তিষ্ক|neuro/.test(name)) {
    return {
      primary: '#6d28d9',
      gradient: 'linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)',
      softBg: '#f5f3ff',
      softBorder: '#ddd6fe',
      shadow: 'rgba(109, 40, 217, 0.34)',
    };
  }
  // 🫁 বক্ষব্যাধি / চক্ষু / ফিজিও — Airy Sky-Teal
  if (/বক্ষ|শ্বাস|ফুসফুস|অ্যাজমা|চক্ষু|ফিজিও|হিজামা|chest|pulmo|ophtha|physio/.test(name)) {
    return {
      primary: '#0369a1',
      gradient: 'linear-gradient(135deg, #075985 0%, #0284c7 100%)',
      softBg: '#f0f9ff',
      softBorder: '#bae6fd',
      shadow: 'rgba(3, 105, 161, 0.30)',
    };
  }

  return {
    primary: '#07547b',
    gradient: 'linear-gradient(135deg, #052e47 0%, #07547b 100%)',
    softBg: '#eef8f7',
    softBorder: '#bde3e0',
    shadow: 'rgba(7, 84, 123, 0.32)',
  };
}

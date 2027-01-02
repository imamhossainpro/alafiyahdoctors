// src/components/ui/LinkedPhoneText.jsx
// ==================================================
// 📞🗺️ Reusable clickable Dial Buttons (tel:) & Google Maps Address Links
// Auto-converts plain BD phone numbers (Bangla/English) and Al-Afiyah Hospital
// addresses inside prose/FAQs/blogs into one-tap clickable buttons & map links.
// ==================================================
import React from 'react';
import { MapPin, PhoneCall } from 'lucide-react';

export const HOSPITAL_MAPS_URL = 'https://maps.google.com/?cid=15020624792634552990';

const BN_TO_EN = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

const PHONE_PATTERN =
  '(?:\\+?(?:88|৮৮)[-\\s]?)?(?:0|০)[-\\s]?(?:1|১)[3-9৩-৯][0-9০-৯]{2}[-\\s]?[0-9০-৯]{3}[-\\s]?[0-9০-৯]{3}';
const ADDRESS_PATTERN =
  '(?:আল-আফি(?:য়া|য়া)হ\\s+হসপিটাল(?:\\s+(?:অ্যান্ড|এন্ড)\\s+ডা(?:য়া|য়া)গনস্টিক\\s+সেন্টার(?:\\s+লিমিটেড|\\s+লিঃ)?)?,\\s*)?(?:বাকলি(?:য়া|য়া)\\s*এক্সেস\\s*রোড(?:ের)?(?:,\\s*বাকলি(?:য়া|য়া))?(?:,\\s*চট্টগ্রাম(?:ে)?)?|Bakalia\\s+Access\\s+Road(?:,\\s*Bakalia)?(?:,\\s*Chattogram)?(?:,\\s*Bangladesh)?)';

const COMBINED_REGEX = new RegExp(`(${PHONE_PATTERN}|${ADDRESS_PATTERN})`, 'gi');
const PHONE_ONLY_REGEX = new RegExp(`(${PHONE_PATTERN})`, 'g');
const PHONE_TEST_REGEX = new RegExp(`^${PHONE_PATTERN}$`);

export function normalizeTelHref(raw = '') {
  const ascii = String(raw).replace(/[০-৯]/g, (d) => BN_TO_EN[d] || d);
  const hasPlus = ascii.trim().startsWith('+');
  const digits = ascii.replace(/\D/g, '');
  return hasPlus ? `+${digits}` : digits;
}

const DIAL_VARIANTS = {
  light: {
    background: '#ecfdf8',
    border: '1px solid #99f6e4',
    color: '#0f766e',
    boxShadow: '0 1px 3px rgba(13, 148, 136, 0.14)',
  },
  dark: {
    background: 'rgba(255, 255, 255, 0.15)',
    border: '1px solid rgba(255, 255, 255, 0.34)',
    color: '#ffffff',
    boxShadow: 'none',
  },
  ribbon: {
    background: 'rgba(211, 244, 152, 0.14)',
    border: '1px solid rgba(211, 244, 152, 0.38)',
    color: '#d3f498',
    boxShadow: 'none',
  },
  danger: {
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#b91c1c',
    boxShadow: '0 1px 3px rgba(220, 38, 38, 0.12)',
  },
  'danger-dark': {
    background: 'rgba(248, 113, 113, 0.2)',
    border: '1px solid rgba(252, 165, 165, 0.48)',
    color: '#fecaca',
    boxShadow: 'none',
  },
};

const MAP_VARIANTS = {
  light: {
    background: '#f0f9ff',
    border: '1px solid #bae6fd',
    color: '#0369a1',
    boxShadow: '0 1px 3px rgba(3, 105, 161, 0.1)',
  },
  dark: {
    background: 'rgba(255, 255, 255, 0.14)',
    border: '1px solid rgba(186, 230, 253, 0.38)',
    color: '#ffffff',
    boxShadow: 'none',
  },
  ribbon: {
    background: 'rgba(167, 243, 208, 0.12)',
    border: '1px solid rgba(167, 243, 208, 0.34)',
    color: '#e2f8f3',
    boxShadow: 'none',
  },
  subtle: {
    background: 'transparent',
    border: 'none',
    color: 'inherit',
    boxShadow: 'none',
  },
};

/**
 * Clickable Phone Dial Button (tel:)
 */
export function DialButton({
  phone,
  label,
  variant = 'light',
  compact = false,
  showIcon = true,
  className = '',
  style = {},
}) {
  if (!phone) return null;
  const tel = normalizeTelHref(phone);
  const theme = DIAL_VARIANTS[variant] || DIAL_VARIANTS.light;

  return (
    <a
      href={`tel:${tel}`}
      title={`${phone} নম্বরে সরাসরি কল করুন`}
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: compact ? '4px' : '5px',
        padding: compact ? '1px 8px' : '2px 10px',
        margin: '1px 2px',
        borderRadius: '999px',
        fontWeight: 700,
        fontSize: compact ? '0.9em' : '0.94em',
        textDecoration: 'none',
        lineHeight: 1.45,
        verticalAlign: 'baseline',
        whiteSpace: 'nowrap',
        cursor: 'pointer',
        transition: 'transform 0.15s ease, opacity 0.15s ease',
        ...theme,
        ...style,
      }}
    >
      {showIcon && <PhoneCall size={compact ? 11 : 12} aria-hidden="true" style={{ flexShrink: 0 }} />}
      <span>{label || phone}</span>
    </a>
  );
}

/**
 * Clickable Google Maps Address Link
 */
export function MapAddressLink({
  children,
  address,
  href = HOSPITAL_MAPS_URL,
  variant = 'light',
  compact = false,
  showIcon = true,
  iconColor,
  className = '',
  style = {},
}) {
  const content = children || address;
  if (!content) return null;
  const theme = MAP_VARIANTS[variant] || MAP_VARIANTS.light;
  const isSubtle = variant === 'subtle';

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title="গুগল ম্যাপে আল-আফিয়াহ হসপিটালের লোকেশন দেখুন"
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: compact ? '4px' : '5px',
        padding: isSubtle ? '0' : compact ? '1px 9px' : '2px 10px',
        margin: isSubtle ? '0' : '1px 2px',
        borderRadius: isSubtle ? '4px' : '999px',
        fontWeight: isSubtle ? 'inherit' : 700,
        fontSize: isSubtle ? 'inherit' : compact ? '0.9em' : '0.94em',
        textDecoration: isSubtle ? 'underline' : 'none',
        textDecorationStyle: isSubtle ? 'dotted' : undefined,
        textUnderlineOffset: isSubtle ? '3px' : undefined,
        lineHeight: 1.45,
        verticalAlign: 'baseline',
        cursor: 'pointer',
        transition: 'transform 0.15s ease, opacity 0.15s ease',
        ...theme,
        ...style,
      }}
    >
      {showIcon && (
        <MapPin
          size={compact ? 12 : 13}
          aria-hidden="true"
          color={iconColor || (variant === 'ribbon' ? '#A7F3D0' : undefined)}
          style={{ flexShrink: 0 }}
        />
      )}
      <span>{content}</span>
    </a>
  );
}

/**
 * Auto-converts plain phone numbers -> clickable DialButton
 * and hospital addresses -> clickable MapAddressLink inside text blocks.
 */
export default function LinkedPhoneText({
  text,
  variant = 'light',
  linkAddresses = true,
}) {
  if (text === null || text === undefined) return null;
  const str = String(text);
  const regex = linkAddresses ? COMBINED_REGEX : PHONE_ONLY_REGEX;
  const parts = str.split(regex);
  if (parts.length === 1) return str;

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (idx % 2 === 1) {
          if (PHONE_TEST_REGEX.test(part)) {
            return <DialButton key={`${idx}-tel`} phone={part} variant={variant} />;
          }
          return (
            <MapAddressLink key={`${idx}-map`} variant={variant}>
              {part}
            </MapAddressLink>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}

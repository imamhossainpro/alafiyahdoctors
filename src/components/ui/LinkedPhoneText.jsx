// src/components/ui/LinkedPhoneText.jsx
// ==================================================
// 📞 Auto-converts plain BD phone numbers (Bangla/English) into clickable tel: call buttons
// ==================================================
import React from 'react';
import { PhoneCall } from 'lucide-react';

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

const BD_PHONE_REGEX =
  /((?:\+?(?:88|৮৮))?(?:01|০১)[3-9৩-৯][0-9০-৯]{2}[-\s]?[0-9০-৯]{6})/g;

function normalizeTelHref(raw = '') {
  const ascii = String(raw).replace(/[০-৯]/g, (d) => BN_TO_EN[d] || d);
  const hasPlus = ascii.trim().startsWith('+');
  const digits = ascii.replace(/\D/g, '');
  return hasPlus ? `+${digits}` : digits;
}

export default function LinkedPhoneText({ text, variant = 'light' }) {
  if (text === null || text === undefined) return null;
  const str = String(text);
  const parts = str.split(BD_PHONE_REGEX);
  if (parts.length === 1) return str;

  const isDark = variant === 'dark';

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        // Odd indices from split with single capturing group are matched phone numbers
        if (idx % 2 === 1) {
          const tel = normalizeTelHref(part);
          return (
            <a
              key={`${idx}-${tel}`}
              href={`tel:${tel}`}
              title={`${part} নম্বরে সরাসরি কল করুন`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '2px 10px',
                margin: '1px 3px',
                borderRadius: '999px',
                background: isDark ? 'rgba(255,255,255,0.16)' : '#ecfdf8',
                border: isDark ? '1px solid rgba(255,255,255,0.35)' : '1px solid #99f6e4',
                color: isDark ? '#ffffff' : '#0f766e',
                fontWeight: 700,
                fontSize: '0.94em',
                textDecoration: 'none',
                lineHeight: 1.45,
                verticalAlign: 'baseline',
                whiteSpace: 'nowrap',
                boxShadow: isDark ? 'none' : '0 1px 3px rgba(13, 148, 136, 0.14)',
              }}
            >
              <PhoneCall size={12} aria-hidden="true" />
              <span>{part}</span>
            </a>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}

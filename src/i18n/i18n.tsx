// NEW IMPLEMENTATION START
"use client";

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enVendor from './locales/en/vendor.json';
import hiVendor from './locales/hi/vendor.json';
import paVendor from './locales/pa/vendor.json';
import guVendor from './locales/gu/vendor.json';

i18n
  .use(initReactI18next)
  .init({
    lng: 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    ns: ['vendor'],
    defaultNS: 'vendor',
    resources: {
      en: { vendor: enVendor },
      hi: { vendor: hiVendor },
      pa: { vendor: paVendor },
      gu: { vendor: guVendor }
    }
  });

export default i18n;
// NEW IMPLEMENTATION END



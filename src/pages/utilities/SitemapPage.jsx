import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FAMOUS_BIRTHDAY_MONTHS, getFamousBirthdaysPath } from '../../i18n/famousBirthdays.js';

const CALCULATOR_LINKS = [
  { to: '/', label: 'Age Calculator (Home)' },
  { to: '/age-in-years', label: 'Age in Years Calculator' },
  { to: '/age-in-months', label: 'Age in Months Calculator' },
  { to: '/age-in-weeks', label: 'Age in Weeks Calculator' },
  { to: '/age-in-days', label: 'Age in Days Calculator' },
  { to: '/age-in-hours', label: 'Age in Hours Calculator' },
  { to: '/age-in-minutes', label: 'Age in Minutes Calculator' },
  { to: '/age-in-seconds', label: 'Age in Seconds Calculator' },
  { to: '/birthday-calculator', label: 'Birthday Calculator & Countdown' },
  { to: '/baby-age-calculator', label: 'Baby Age Calculator' },
  { to: '/date-calculator', label: 'Date Difference Calculator' },
  { to: '/age-on-specific-date', label: 'Age on Specific Date Calculator' },
  { to: '/leap-year-calculator', label: 'Leap Year Calculator' },
  { to: '/legal-age-calculator', label: 'Legal Age Calculator' },
  { to: '/school-age-calculator', label: 'School Age Calculator' },
];

const UTILITY_LINKS = [
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about-us', label: 'About Us' },
  { to: '/contact-us', label: 'Contact Us' },
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms of Service' },
  { to: '/disclaimer', label: 'Disclaimer' },
];

const FAMOUS_BIRTHDAY_LINKS = FAMOUS_BIRTHDAY_MONTHS.map((month) => ({
  to: getFamousBirthdaysPath(month),
  label: `Famous Birthdays in ${month.name}`,
}));

const LANGUAGE_LINKS = [
  { to: '/es', label: 'Español (Spanish)' },
  { to: '/pt-br', label: 'Português (Portuguese)' },
  { to: '/de', label: 'Deutsch (German)' },
  { to: '/fr', label: 'Français (French)' },
  { to: '/it', label: 'Italiano (Italian)' },
  { to: '/ru', label: 'Русский (Russian)' },
  { to: '/tr', label: 'Türkçe (Turkish)' },
  { to: '/id', label: 'Bahasa Indonesia (Indonesian)' },
  { to: '/ja', label: '日本語 (Japanese)' },
  { to: '/ko', label: '한국어 (Korean)' },
  { to: '/nl', label: 'Nederlands (Dutch)' },
  { to: '/pl', label: 'Polski (Polish)' },
  { to: '/ar', label: 'العربية (Arabic)' },
  { to: '/vi', label: 'Tiếng Việt (Vietnamese)' },
  { to: '/th', label: 'ไทย (Thai)' },
  { to: '/hi', label: 'हिन्दी (Hindi)' },
  { to: '/ur', label: 'اردو (Urdu)' },
  { to: '/bn', label: 'বাংলা (Bengali)' },
  { to: '/fil', label: 'Filipino' },
  { to: '/ms', label: 'Bahasa Melayu (Malay)' },
  { to: '/zh-cn', label: '简体中文 (Chinese Simplified)' },
  { to: '/zh-tw', label: '繁體中文 (Chinese Traditional)' },
  { to: '/sv', label: 'Svenska (Swedish)' },
  { to: '/no', label: 'Norsk (Norwegian)' },
  { to: '/da', label: 'Dansk (Danish)' },
  { to: '/fi', label: 'Suomi (Finnish)' },
  { to: '/cs', label: 'Čeština (Czech)' },
  { to: '/ro', label: 'Română (Romanian)' },
  { to: '/el', label: 'Ελληνικά (Greek)' },
  { to: '/he', label: 'עברית (Hebrew)' },
  { to: '/uk', label: 'Українська (Ukrainian)' },
  { to: '/hu', label: 'Magyar (Hungarian)' },
];

function LinkSection({ title, links }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">
        {title}
      </h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {links.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              className="text-sm text-blue-600 hover:text-blue-800 hover:underline font-medium block py-1"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function SitemapPage() {
  useEffect(() => {
    document.title = 'Sitemap – Age Calculator Today';
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Sitemap
        </h1>
        <p className="text-slate-600 text-base">
          Browse all age calculators, date tools, information pages, and language editions available on Age Calculator Today.
        </p>
      </div>

      <LinkSection title="Age & Date Calculators" links={CALCULATOR_LINKS} />
      <LinkSection title="Famous Birthdays by Month" links={FAMOUS_BIRTHDAY_LINKS} />
      <LinkSection title="Information & Legal" links={UTILITY_LINKS} />
      <LinkSection title="Language Editions (32 Languages)" links={LANGUAGE_LINKS} />
    </div>
  );
}

import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import AgeInYearsPage from './pages/AgeInYearsPage.jsx';
import AgeInMonthsPage from './pages/AgeInMonthsPage.jsx';
import AgeInWeeksPage from './pages/AgeInWeeksPage.jsx';
import AgeInDaysPage from './pages/AgeInDaysPage.jsx';
import AgeInHoursPage from './pages/AgeInHoursPage.jsx';
import AgeInMinutesPage from './pages/AgeInMinutesPage.jsx';
import AgeInSecondsPage from './pages/AgeInSecondsPage.jsx';
import AgeOnSpecificDatePage from './pages/AgeOnSpecificDatePage.jsx';
import BirthdayCalculatorPage from './pages/BirthdayCalculatorPage.jsx';
import BabyAgeCalculatorPage from './pages/BabyAgeCalculatorPage.jsx';
import SchoolAgeCalculatorPage from './pages/SchoolAgeCalculatorPage.jsx';
import LegalAgeCalculatorPage from './pages/LegalAgeCalculatorPage.jsx';
import LeapYearCalculatorPage from './pages/LeapYearCalculatorPage.jsx';
import DateCalculatorPage from './pages/DateCalculatorPage.jsx';
import FamousBirthdaysPage from './pages/FamousBirthdaysPage.jsx';
import { FAMOUS_BIRTHDAY_MONTHS } from './i18n/famousBirthdays.js';
import AboutUsPage from './pages/utilities/AboutUsPage.jsx';
import ContactUsPage from './pages/utilities/ContactUsPage.jsx';
import PrivacyPolicyPage from './pages/utilities/PrivacyPolicyPage.jsx';
import TermsPage from './pages/utilities/TermsPage.jsx';
import DisclaimerPage from './pages/utilities/DisclaimerPage.jsx';
import HowItWorksPage from './pages/utilities/HowItWorksPage.jsx';
import SitemapPage from './pages/utilities/SitemapPage.jsx';
import NotFoundPage from './pages/utilities/NotFoundPage.jsx';
import CanonicalManager from './components/CanonicalManager.jsx';
import { LanguageProvider } from './i18n/LanguageContext.jsx';
import { PAGE_MAP, resolvePageId } from './i18n/routeMap.js';

// Dedicated Language Pages (32 Global Regions with Native Keywords)
import {
  SpanishAgeCalculatorPage,
  PortugueseAgeCalculatorPage,
  GermanAgeCalculatorPage,
  FrenchAgeCalculatorPage,
  ItalianAgeCalculatorPage,
  RussianAgeCalculatorPage,
  TurkishAgeCalculatorPage,
  IndonesianAgeCalculatorPage,
  JapaneseAgeCalculatorPage,
  KoreanAgeCalculatorPage,
  DutchAgeCalculatorPage,
  PolishAgeCalculatorPage,
  ArabicAgeCalculatorPage,
  VietnameseAgeCalculatorPage,
  ThaiAgeCalculatorPage,
  HindiAgeCalculatorPage,
  UrduAgeCalculatorPage,
  BengaliAgeCalculatorPage,
  FilipinoAgeCalculatorPage,
  MalayAgeCalculatorPage,
  ChineseSimpAgeCalculatorPage,
  ChineseTradAgeCalculatorPage,
  SwedishAgeCalculatorPage,
  NorwegianAgeCalculatorPage,
  DanishAgeCalculatorPage,
  FinnishAgeCalculatorPage,
  CzechAgeCalculatorPage,
  RomanianAgeCalculatorPage,
  GreekAgeCalculatorPage,
  HebrewAgeCalculatorPage,
  UkrainianAgeCalculatorPage,
  HungarianAgeCalculatorPage
} from './pages/languages';

// Component mapping table by canonical page ID
const COMPONENT_BY_ID = {
  home: HomePage,
  'age-in-years': AgeInYearsPage,
  'age-in-months': AgeInMonthsPage,
  'age-in-weeks': AgeInWeeksPage,
  'age-in-days': AgeInDaysPage,
  'age-in-hours': AgeInHoursPage,
  'age-in-minutes': AgeInMinutesPage,
  'age-in-seconds': AgeInSecondsPage,
  'age-on-specific-date': AgeOnSpecificDatePage,
  'birthday-calculator': BirthdayCalculatorPage,
  'baby-age-calculator': BabyAgeCalculatorPage,
  'school-age-calculator': SchoolAgeCalculatorPage,
  'legal-age-calculator': LegalAgeCalculatorPage,
  'leap-year-calculator': LeapYearCalculatorPage,
  'date-calculator': DateCalculatorPage,
  ...Object.fromEntries(FAMOUS_BIRTHDAY_MONTHS.map(({ slug }) => [
    `famous-birthdays-${slug}`,
    FamousBirthdaysPage
  ])),
  'about-us': AboutUsPage,
  'contact-us': ContactUsPage,
  'privacy-policy': PrivacyPolicyPage,
  terms: TermsPage,
  disclaimer: DisclaimerPage,
  'how-it-works': HowItWorksPage
};

/**
 * Dynamic localized route resolver: maps localized subfolder URLs
 * directly to their respective page component.
 */
function DynamicLocalizedRoute() {
  const { pathname } = useLocation();
  const pageId = resolvePageId(pathname);
  const Component = COMPONENT_BY_ID[pageId] || HomePage;
  return <Component />;
}

export default function App() {
  // Collect all distinct localized paths from PAGE_MAP
  const localizedRoutes = [];
  for (const [pageId, pageData] of Object.entries(PAGE_MAP)) {
    const Component = COMPONENT_BY_ID[pageId] || HomePage;
    for (const [langKey, slug] of Object.entries(pageData.slugs)) {
      if (langKey !== 'en' && slug) {
        localizedRoutes.push({ path: slug, element: <Component /> });
        localizedRoutes.push({ path: `${slug}/`, element: <Component /> });
      }
    }
  }

  return (
    <Router>
      <LanguageProvider>
        <CanonicalManager />
        <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col justify-between font-sans">
          <Header />
          <main className="w-full flex-grow">
            <Routes>
              {/* Existing English Routes (Root - URLs unchanged) */}
              <Route path="/" element={<HomePage />} />
              <Route path="/age-in-years" element={<AgeInYearsPage />} />
              <Route path="/age-in-years/" element={<AgeInYearsPage />} />
              <Route path="/age-in-months" element={<AgeInMonthsPage />} />
              <Route path="/age-in-months/" element={<AgeInMonthsPage />} />
              <Route path="/age-in-weeks" element={<AgeInWeeksPage />} />
              <Route path="/age-in-weeks/" element={<AgeInWeeksPage />} />
              <Route path="/age-in-days" element={<AgeInDaysPage />} />
              <Route path="/age-in-days/" element={<AgeInDaysPage />} />
              <Route path="/age-in-hours" element={<AgeInHoursPage />} />
              <Route path="/age-in-hours/" element={<AgeInHoursPage />} />
              <Route path="/age-in-minutes" element={<AgeInMinutesPage />} />
              <Route path="/age-in-minutes/" element={<AgeInMinutesPage />} />
              <Route path="/age-in-seconds" element={<AgeInSecondsPage />} />
              <Route path="/age-in-seconds/" element={<AgeInSecondsPage />} />
              <Route path="/age-on-specific-date" element={<AgeOnSpecificDatePage />} />
              <Route path="/age-on-specific-date/" element={<AgeOnSpecificDatePage />} />
              <Route path="/birthday-calculator" element={<BirthdayCalculatorPage />} />
              <Route path="/birthday-calculator/" element={<BirthdayCalculatorPage />} />
              <Route path="/baby-age-calculator" element={<BabyAgeCalculatorPage />} />
              <Route path="/baby-age-calculator/" element={<BabyAgeCalculatorPage />} />
              <Route path="/school-age-calculator" element={<SchoolAgeCalculatorPage />} />
              <Route path="/school-age-calculator/" element={<SchoolAgeCalculatorPage />} />
              <Route path="/legal-age-calculator" element={<LegalAgeCalculatorPage />} />
              <Route path="/legal-age-calculator/" element={<LegalAgeCalculatorPage />} />
              <Route path="/leap-year-calculator" element={<LeapYearCalculatorPage />} />
              <Route path="/leap-year-calculator/" element={<LeapYearCalculatorPage />} />
              <Route path="/date-calculator" element={<DateCalculatorPage />} />
              <Route path="/date-calculator/" element={<DateCalculatorPage />} />
              <Route path="/famous-birthdays/:month/:day" element={<FamousBirthdaysPage />} />
              <Route path="/famous-birthdays/:month" element={<FamousBirthdaysPage />} />
              <Route path="/about-us" element={<AboutUsPage />} />
              <Route path="/about-us/" element={<AboutUsPage />} />
              <Route path="/contact-us" element={<ContactUsPage />} />
              <Route path="/contact-us/" element={<ContactUsPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/privacy-policy/" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/terms/" element={<TermsPage />} />
              <Route path="/disclaimer" element={<DisclaimerPage />} />
              <Route path="/disclaimer/" element={<DisclaimerPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/how-it-works/" element={<HowItWorksPage />} />
              <Route path="/sitemap" element={<SitemapPage />} />
              <Route path="/sitemap/" element={<SitemapPage />} />

              {/* Dedicated Language Age Calculator Pages (32 Global Regions) */}
              <Route path="/es" element={<SpanishAgeCalculatorPage />} />
              <Route path="/es/" element={<SpanishAgeCalculatorPage />} />
              <Route path="/pt-br" element={<PortugueseAgeCalculatorPage />} />
              <Route path="/pt-br/" element={<PortugueseAgeCalculatorPage />} />
              <Route path="/de" element={<GermanAgeCalculatorPage />} />
              <Route path="/de/" element={<GermanAgeCalculatorPage />} />
              <Route path="/fr" element={<FrenchAgeCalculatorPage />} />
              <Route path="/fr/" element={<FrenchAgeCalculatorPage />} />
              <Route path="/it" element={<ItalianAgeCalculatorPage />} />
              <Route path="/it/" element={<ItalianAgeCalculatorPage />} />
              <Route path="/ru" element={<RussianAgeCalculatorPage />} />
              <Route path="/ru/" element={<RussianAgeCalculatorPage />} />
              <Route path="/tr" element={<TurkishAgeCalculatorPage />} />
              <Route path="/tr/" element={<TurkishAgeCalculatorPage />} />
              <Route path="/id" element={<IndonesianAgeCalculatorPage />} />
              <Route path="/id/" element={<IndonesianAgeCalculatorPage />} />
              <Route path="/ja" element={<JapaneseAgeCalculatorPage />} />
              <Route path="/ja/" element={<JapaneseAgeCalculatorPage />} />
              <Route path="/ko" element={<KoreanAgeCalculatorPage />} />
              <Route path="/ko/" element={<KoreanAgeCalculatorPage />} />
              <Route path="/nl" element={<DutchAgeCalculatorPage />} />
              <Route path="/nl/" element={<DutchAgeCalculatorPage />} />
              <Route path="/pl" element={<PolishAgeCalculatorPage />} />
              <Route path="/pl/" element={<PolishAgeCalculatorPage />} />
              <Route path="/ar" element={<ArabicAgeCalculatorPage />} />
              <Route path="/ar/" element={<ArabicAgeCalculatorPage />} />
              <Route path="/vi" element={<VietnameseAgeCalculatorPage />} />
              <Route path="/vi/" element={<VietnameseAgeCalculatorPage />} />
              <Route path="/th" element={<ThaiAgeCalculatorPage />} />
              <Route path="/th/" element={<ThaiAgeCalculatorPage />} />
              <Route path="/hi" element={<HindiAgeCalculatorPage />} />
              <Route path="/hi/" element={<HindiAgeCalculatorPage />} />
              <Route path="/ur" element={<UrduAgeCalculatorPage />} />
              <Route path="/ur/" element={<UrduAgeCalculatorPage />} />
              <Route path="/bn" element={<BengaliAgeCalculatorPage />} />
              <Route path="/bn/" element={<BengaliAgeCalculatorPage />} />
              <Route path="/fil" element={<FilipinoAgeCalculatorPage />} />
              <Route path="/fil/" element={<FilipinoAgeCalculatorPage />} />
              <Route path="/ms" element={<MalayAgeCalculatorPage />} />
              <Route path="/ms/" element={<MalayAgeCalculatorPage />} />
              <Route path="/zh-cn" element={<ChineseSimpAgeCalculatorPage />} />
              <Route path="/zh-cn/" element={<ChineseSimpAgeCalculatorPage />} />
              <Route path="/zh-tw" element={<ChineseTradAgeCalculatorPage />} />
              <Route path="/zh-tw/" element={<ChineseTradAgeCalculatorPage />} />
              <Route path="/sv" element={<SwedishAgeCalculatorPage />} />
              <Route path="/sv/" element={<SwedishAgeCalculatorPage />} />
              <Route path="/no" element={<NorwegianAgeCalculatorPage />} />
              <Route path="/no/" element={<NorwegianAgeCalculatorPage />} />
              <Route path="/da" element={<DanishAgeCalculatorPage />} />
              <Route path="/da/" element={<DanishAgeCalculatorPage />} />
              <Route path="/fi" element={<FinnishAgeCalculatorPage />} />
              <Route path="/fi/" element={<FinnishAgeCalculatorPage />} />
              <Route path="/cs" element={<CzechAgeCalculatorPage />} />
              <Route path="/cs/" element={<CzechAgeCalculatorPage />} />
              <Route path="/ro" element={<RomanianAgeCalculatorPage />} />
              <Route path="/ro/" element={<RomanianAgeCalculatorPage />} />
              <Route path="/el" element={<GreekAgeCalculatorPage />} />
              <Route path="/el/" element={<GreekAgeCalculatorPage />} />
              <Route path="/he" element={<HebrewAgeCalculatorPage />} />
              <Route path="/he/" element={<HebrewAgeCalculatorPage />} />
              <Route path="/uk" element={<UkrainianAgeCalculatorPage />} />
              <Route path="/uk/" element={<UkrainianAgeCalculatorPage />} />
              <Route path="/hu" element={<HungarianAgeCalculatorPage />} />
              <Route path="/hu/" element={<HungarianAgeCalculatorPage />} />

              {/* Explicit Localized Routes */}
              {localizedRoutes.map((route, idx) => (
                <Route key={idx} path={route.path} element={route.element} />
              ))}

              {/* Dynamic Subfolder Fallback Routes */}
              <Route path="/:lang" element={<DynamicLocalizedRoute />} />
              <Route path="/:lang/" element={<DynamicLocalizedRoute />} />
              <Route path="/:lang/:slug" element={<DynamicLocalizedRoute />} />
              <Route path="/:lang/:slug/" element={<DynamicLocalizedRoute />} />

              {/* 404 Catch-All Route */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </LanguageProvider>
    </Router>
  );
}

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { LANGUAGES, DEFAULT_LANGUAGE, SITE_URL } from './config.js';
import { PAGE_MAP, resolvePageId, getAllHreflangLinks } from './routeMap.js';
import { TRANSLATIONS } from './translations.js';
import { getHomePageData } from './homePageData.js';
import {
  FAMOUS_BIRTHDAY_MONTHS,
  getFamousBirthdayDayPath,
  getFamousBirthdayEntry,
  getFamousBirthdaysPath,
  getMonthDays,
} from './famousBirthdays.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.resolve(__dirname, '../../dist');
const TEMPLATE_PATH = path.resolve(DIST_DIR, 'index.html');

if (!fs.existsSync(TEMPLATE_PATH)) {
  console.error('dist/index.html not found. Please run "vite build" first.');
  process.exit(1);
}

const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');

// List of all pages to prerender static HTML for
const pagesToPrerender = [];

for (const [pageId, pageData] of Object.entries(PAGE_MAP)) {
  const month = pageData.birthdayMonth || (pageData.englishOnly
    ? FAMOUS_BIRTHDAY_MONTHS.find(item => pageId === `famous-birthdays-${item.slug}`)
    : undefined);
  for (const [langKey, slug] of Object.entries(pageData.slugs)) {
    pagesToPrerender.push({
      pageId,
      langKey,
      slug: slug === '/' ? '' : slug.replace(/^\//, ''),
      ...(month ? { month } : {}),
      ...(pageData.birthdayDay ? { birthdayDay: pageData.birthdayDay } : {})
    });
  }
}

console.log(`Prerendering ${pagesToPrerender.length} static SEO HTML pages for all languages...`);

let count = 0;

for (const { pageId, langKey, slug, month, birthdayDay } of pagesToPrerender) {
  const langInfo = LANGUAGES[langKey] || LANGUAGES[DEFAULT_LANGUAGE];
  const t = TRANSLATIONS[langKey] || TRANSLATIONS[DEFAULT_LANGUAGE];
  const pageData = getHomePageData(langKey);
  const targetUrl = slug === '' ? `${SITE_URL}/` : `${SITE_URL}/${slug}`;
  const isRtl = langInfo.dir === 'rtl';
  const isFamousBirthdaysPage = Boolean(month);
  const isFamousBirthdayDayPage = isFamousBirthdaysPage && birthdayDay !== undefined;

  // 1. Title & Description (Fix 7: <=60 chars, unique, no URL; Fix 8: 120-160 chars, unique)
  const BRAND_SUFFIX = ' | Age Calculator Today';
  const PAGE_FALLBACK_NAMES = {
    home: 'Age Calculator Today',
    'age-in-years': 'Age in Years Calculator',
    'age-in-months': 'Age in Months Calculator',
    'age-in-weeks': 'Age in Weeks Calculator',
    'age-in-days': 'Age in Days Calculator',
    'age-in-hours': 'Age in Hours Calculator',
    'age-in-minutes': 'Age in Minutes Calculator',
    'age-in-seconds': 'Age in Seconds Calculator',
    'age-on-specific-date': 'Age on Specific Date',
    'birthday-calculator': 'Birthday Calculator',
    'baby-age-calculator': 'Baby Age Calculator',
    'school-age-calculator': 'School Age Calculator',
    'legal-age-calculator': 'Legal Age Calculator',
    'leap-year-calculator': 'Leap Year Calculator',
    'date-calculator': 'Date Difference Calculator',
    'how-it-works': 'How Age Calculator Works',
    'about-us': 'About Age Calculator Today',
    'contact-us': 'Contact Age Calculator Today',
    'privacy-policy': 'Privacy Policy',
    terms: 'Terms of Service',
    disclaimer: 'Disclaimer',
  };

  let rawTitle = t?.pages?.[pageId]?.title || '';
  if (isFamousBirthdaysPage) {
    rawTitle = isFamousBirthdayDayPage
      ? `Famous Birthdays on ${month.name} ${birthdayDay} | Age Calculator Today`
      : `Famous Birthdays in ${month.name} | Age Calculator Today`;
  }
  if (!rawTitle) {
    const baseName = PAGE_FALLBACK_NAMES[pageId] || pageData.hero?.title || 'Age Calculator';
    rawTitle = pageId === 'home' ? (pageData.hero?.title || 'Age Calculator Today – Exact Age') : `${baseName}${BRAND_SUFFIX}`;
  }
  rawTitle = rawTitle.replace(/\s*\|\s*https?:\/\/agecalculator\.today\/?/gi, BRAND_SUFFIX);
  if (rawTitle.length > 60) {
    const withoutSuffix = rawTitle.replace(/\s*\|\s*Age Calculator Today$/i, '');
    if (withoutSuffix.length <= 37) {
      rawTitle = `${withoutSuffix}${BRAND_SUFFIX}`;
    } else {
      rawTitle = withoutSuffix.slice(0, 57).replace(/\s+\S*$/, '') + '...';
      if (rawTitle.length > 60) rawTitle = rawTitle.slice(0, 60);
    }
  }
  const title = rawTitle;

  let desc = t?.pages?.[pageId]?.description || pageData.hero?.subtitle || `Calculate your exact age for ${PAGE_FALLBACK_NAMES[pageId] || 'your date of birth'} online.`;
  if (isFamousBirthdaysPage) {
    desc = isFamousBirthdayDayPage
      ? `See notable birthdays on ${month.name} ${birthdayDay} and compare your age with our free age calculators.`
      : `Browse birthday dates in ${month.name} and discover public figures born throughout the month.`;
  }
  desc = desc.replace(/\s+/g, ' ').trim();
  if (desc.length < 120) {
    const pad = ` Enter your date of birth to get your ${PAGE_FALLBACK_NAMES[pageId] || 'exact age'} result instantly — free, private, no sign-up needed.`;
    desc = (desc + pad).slice(0, 160).replace(/\s+\S*$/, '');
  }
  if (desc.length > 160) {
    desc = desc.slice(0, 157).replace(/\s+\S*$/, '') + '...';
  }

  // 2. hreflang tags
  const hreflangs = getAllHreflangLinks(slug === '' ? '/' : `/${slug}`);
  let hreflangHtml = '';
  for (const alt of hreflangs) {
    hreflangHtml += `    <link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" />\n`;
  }

  // 3. Self-referencing canonical
  const canonicalHtml = `    <link rel="canonical" href="${targetUrl}" />\n`;

  // 4. Construct modified HTML
  let html = template;

  // Set html lang and dir
  html = html.replace(/<html[^>]*>/i, `<html lang="${langInfo.htmlLang}" dir="${langInfo.dir || 'ltr'}">`);

  // Replace Title
  html = html.replace(/<title>.*?<\/title>/i, `<title>${title}</title>`);

  // Replace Meta Description
  html = html.replace(/<meta name="description" content=".*?" \/>/i, `<meta name="description" content="${desc}" />`);

  // Replace Open Graph & Twitter metadata
  html = html.replace(/<meta property="og:title" content=".*?" \/>/i, `<meta property="og:title" content="${title}" />`);
  html = html.replace(/<meta property="og:description" content=".*?" \/>/i, `<meta property="og:description" content="${desc}" />`);
  html = html.replace(/<meta name="twitter:title" content=".*?" \/>/i, `<meta name="twitter:title" content="${title}" />`);
  html = html.replace(/<meta name="twitter:description" content=".*?" \/>/i, `<meta name="twitter:description" content="${desc}" />`);

  // Replace or inject Canonical & hreflangs
  html = html.replace(/<\/head>/i, `${canonicalHtml}${hreflangHtml}  </head>`);

  // 5. Generate rich localized crawlable markup for Googlebot inside <div id="root">
  const heroBadge = pageData.hero?.badge || 'Precision Age Calculator';
  const heroTitle = pageData.hero?.title || 'Age Calculator';
  const heroSubtitle = pageData.hero?.subtitle || '';
  const pills = pageData.hero?.pills || ['100% Free & Private', 'Instant Precision', 'Leap Year Calibrated'];

  const birthLabel = pageData.calculator?.dateOfBirth || 'Date of Birth';
  const compareLabel = pageData.calculator?.ageAtDate || 'Age at the Date of';
  const calcBtn = pageData.calculator?.calculateBtn || 'Calculate Age';
  const clearBtn = pageData.calculator?.clearBtn || 'Clear';

  const yearsUnit = pageData.results?.years || 'years';
  const monthsUnit = pageData.results?.months || 'months';
  const daysUnit = pageData.results?.days || 'days';
  const hoursUnit = pageData.results?.hours || 'hours';
  const minutesUnit = pageData.results?.minutes || 'minutes';
  const secondsUnit = pageData.results?.seconds || 'seconds';

  const features = pageData.features3 || [];
  const steps = pageData.howItWorks?.steps || [];
  const useCases = pageData.useCases?.items || [];
  const tools = pageData.toolsSection?.tools || [];
  const faqs = pageData.faqsSection?.faqs || [];

  // 33 Languages Directory Links for Crawlers
  const langLinksHtml = Object.entries(LANGUAGES).map(([code, info]) => {
    const url = info.pathPrefix ? `${SITE_URL}${info.pathPrefix}` : `${SITE_URL}/`;
    return `<a href="${url}" style="color: #2563eb; text-decoration: none; padding: 2px 6px;">${info.nativeName}</a>`;
  }).join(' • ');

  const localizedMainHtml = `
      <!-- Search Engine Crawlable Content (Crawled instantly by Googlebot before/without JS execution) -->
      <header style="padding: 18px 24px; text-align: center; border-bottom: 1px solid #e2e8f0; background: #ffffff;">
        <nav aria-label="Primary Navigation">
          <a href="${langInfo.pathPrefix || '/'}" style="font-weight: 800; font-size: 22px; color: #1e3a8a; text-decoration: none;">Age<span style="color: #2563eb;">Calculator</span></a>
          <div style="margin-top: 10px; display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; font-size: 13px;">
            ${[
              ['age-in-years', 'Age in Years'],
              ['age-in-months', 'Age in Months'],
              ['age-in-weeks', 'Age in Weeks'],
              ['age-in-days', 'Age in Days'],
              ['age-in-hours', 'Age in Hours'],
              ['age-in-minutes', 'Age in Minutes'],
              ['age-in-seconds', 'Age in Seconds'],
              ['age-on-specific-date', 'Age on Date'],
              ['birthday-calculator', 'Birthday Calculator'],
              ['baby-age-calculator', 'Baby Age'],
              ['school-age-calculator', 'School Age'],
              ['legal-age-calculator', 'Legal Age'],
              ['leap-year-calculator', 'Leap Year'],
              ['date-calculator', 'Date Difference'],
              ['how-it-works', 'How It Works'],
              ['about-us', 'About Us'],
              ['contact-us', 'Contact Us'],
              ['privacy-policy', 'Privacy Policy'],
              ['terms', 'Terms'],
              ['disclaimer', 'Disclaimer'],
            ]
              .map(([pid, label]) => {
                const href = PAGE_MAP[pid]?.slugs?.[langKey] || `${langInfo.pathPrefix || ''}/${pid}`;
                return `<a href="${href}" style="color: #475569; text-decoration: none;">${label}</a>`;
              })
              .join('\n            ')}
          </div>
        </nav>
      </header>

      <main style="max-width: 960px; margin: 30px auto; padding: 0 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; direction: ${isRtl ? 'rtl' : 'ltr'}; text-align: ${isRtl ? 'right' : 'left'};">
        
        <!-- Hero Section -->
        <header style="text-align: center; margin-bottom: 30px;">
          <div style="display: inline-block; background: #eff6ff; color: #2563eb; font-size: 12px; font-weight: 700; padding: 6px 14px; border-radius: 9999px; border: 1px solid #bfdbfe; margin-bottom: 14px;">
            ${heroBadge}
          </div>
          <h1 style="font-size: 32px; color: #0f172a; margin: 0 0 12px 0; font-weight: 800; line-height: 1.25;">
            ${heroTitle}
          </h1>
          <p style="font-size: 16px; color: #475569; margin: 0 auto 20px auto; max-width: 760px;">
            ${heroSubtitle}
          </p>
          <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px;">
            ${pills.map(p => `<span style="background: #ffffff; color: #059669; border: 1px solid #a7f3d0; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 6px;">✓ ${p}</span>`).join('')}
          </div>
        </header>

        <!-- Hero Age Calculator Card -->
        <section aria-label="${heroTitle}" style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 20px; padding: 28px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); margin-bottom: 40px;">
          <h2 style="font-size: 20px; color: #1e293b; margin: 0 0 20px 0; font-weight: 700; display: flex; align-items: center; gap: 8px;">
            <span>⚡</span> ${pageData.calculator?.title || heroTitle}
          </h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-bottom: 20px;">
            <div style="background: #f8fafc; padding: 16px; border-radius: 12px; border: 1px solid #e2e8f0;">
              <label style="display: block; font-size: 13px; font-weight: 700; color: #334155; margin-bottom: 8px;">${birthLabel}</label>
              <input type="date" value="1997-10-13" readonly style="width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; background: #ffffff;" />
            </div>
            <div style="background: #f8fafc; padding: 16px; border-radius: 12px; border: 1px solid #e2e8f0;">
              <label style="display: block; font-size: 13px; font-weight: 700; color: #334155; margin-bottom: 8px;">${compareLabel}</label>
              <input type="date" value="2026-09-05" readonly style="width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; background: #ffffff;" />
            </div>
          </div>

          <div style="display: flex; gap: 12px; margin-bottom: 24px;">
            <button type="button" style="flex: 1; background: #2563eb; color: #ffffff; font-weight: 700; padding: 12px 24px; border: none; border-radius: 10px; font-size: 15px; cursor: pointer;">${calcBtn}</button>
            <button type="button" style="background: #f1f5f9; color: #475569; font-weight: 600; padding: 12px 20px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 14px;">${clearBtn}</button>
          </div>

          <!-- Breakdown Results Preview -->
          <div style="background: linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%); border: 1px solid #bfdbfe; border-radius: 14px; padding: 20px;">
            <div style="font-size: 13px; font-weight: 700; color: #1e40af; text-transform: uppercase; margin-bottom: 10px;">${pageData.results?.mainTitle || 'Exact Chronological Age'}</div>
            <div style="font-size: 28px; font-weight: 800; color: #1e3a8a; margin-bottom: 14px;">
              28 <span style="font-size: 16px; font-weight: 600;">${yearsUnit}</span>, 10 <span style="font-size: 16px; font-weight: 600;">${monthsUnit}</span>, 23 <span style="font-size: 16px; font-weight: 600;">${daysUnit}</span>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; font-size: 12px;">
              <div style="background: #ffffff; padding: 10px; border-radius: 8px; border: 1px solid #dbeafe;"><strong>1,507</strong> ${pageData.results?.weeks || 'weeks'}</div>
              <div style="background: #ffffff; padding: 10px; border-radius: 8px; border: 1px solid #dbeafe;"><strong>10,554</strong> ${daysUnit}</div>
              <div style="background: #ffffff; padding: 10px; border-radius: 8px; border: 1px solid #dbeafe;"><strong>253,296</strong> ${hoursUnit}</div>
              <div style="background: #ffffff; padding: 10px; border-radius: 8px; border: 1px solid #dbeafe;"><strong>15,197,760</strong> ${minutesUnit}</div>
            </div>
          </div>
        </section>

        <!-- 3 Feature Pillars -->
        <section style="margin-bottom: 40px;">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px;">
            ${features.map(f => `
              <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px;">
                <h3 style="font-size: 16px; color: #0f172a; margin: 0 0 8px 0; font-weight: 700;">${f.title}</h3>
                <p style="font-size: 13px; color: #64748b; margin: 0; line-height: 1.5;">${f.desc}</p>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- 4-Step How It Works -->
        ${pageData.howItWorks ? `
        <section style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; margin-bottom: 40px;">
          <h2 style="font-size: 22px; color: #0f172a; margin: 0 0 6px 0; font-weight: 800;">${pageData.howItWorks.title}</h2>
          <p style="font-size: 14px; color: #64748b; margin: 0 0 24px 0;">${pageData.howItWorks.subtitle}</p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
            ${steps.map(s => `
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px;">
                <div style="width: 30px; height: 30px; border-radius: 9999px; background: #2563eb; color: #ffffff; font-weight: 800; display: flex; align-items: center; justify-content: center; font-size: 14px; margin-bottom: 10px;">${s.num}</div>
                <h3 style="font-size: 15px; color: #1e293b; margin: 0 0 6px 0; font-weight: 700;">${s.title}</h3>
                <p style="font-size: 12px; color: #64748b; margin: 0; line-height: 1.5;">${s.desc}</p>
              </div>
            `).join('')}
          </div>
        </section>
        ` : ''}

        <!-- Common Use Cases -->
        ${pageData.useCases ? `
        <section style="margin-bottom: 40px;">
          <h2 style="font-size: 22px; color: #0f172a; margin: 0 0 6px 0; font-weight: 800;">${pageData.useCases.title}</h2>
          <p style="font-size: 14px; color: #64748b; margin: 0 0 20px 0;">${pageData.useCases.subtitle}</p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px;">
            ${useCases.map(u => `
              <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
                <h3 style="font-size: 15px; color: #1e293b; margin: 0 0 6px 0; font-weight: 700;">${u.title}</h3>
                <p style="font-size: 13px; color: #64748b; margin: 0; line-height: 1.5;">${u.desc}</p>
              </div>
            `).join('')}
          </div>
        </section>
        ` : ''}

        <!-- 15 Specialized Tools Grid -->
        ${pageData.toolsSection ? `
        <section style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; margin-bottom: 40px;">
          <h2 style="font-size: 22px; color: #0f172a; margin: 0 0 6px 0; font-weight: 800;">${pageData.toolsSection.title}</h2>
          <p style="font-size: 14px; color: #64748b; margin: 0 0 20px 0;">${pageData.toolsSection.subtitle}</p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px;">
            ${tools.map(tool => `
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
                <h3 style="font-size: 16px; margin: 0 0 6px 0; font-weight: 700;">
                  <a href="${langInfo.pathPrefix || ''}${tool.path}" style="color: #2563eb; text-decoration: none;">${tool.name}</a>
                </h3>
                <p style="font-size: 13px; color: #64748b; margin: 0 0 10px 0; line-height: 1.5;">${tool.desc}</p>
                <a href="${langInfo.pathPrefix || ''}${tool.path}" style="font-size: 13px; font-weight: 700; color: #2563eb; text-decoration: none;">${pageData.toolsSection.openBtn} →</a>
              </div>
            `).join('')}
          </div>
        </section>
        ` : ''}

        <!-- Localized FAQs -->
        ${faqs.length > 0 ? `
        <section style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; margin-bottom: 40px;">
          <h2 style="font-size: 22px; color: #0f172a; margin: 0 0 20px 0; font-weight: 800;">${pageData.faqsSection?.title || 'Frequently Asked Questions'}</h2>
          <div style="display: flex; flex-direction: column; gap: 16px;">
            ${faqs.map(faq => `
              <div style="border-bottom: 1px solid #f1f5f9; padding-bottom: 14px; margin-bottom: 14px;">
                <h3 style="font-size: 15px; color: #1e293b; margin: 0 0 6px 0; font-weight: 700;">❓ ${faq.q}</h3>
                <p style="font-size: 14px; color: #475569; margin: 0; line-height: 1.6;">${faq.a}</p>
              </div>
            `).join('')}
          </div>
        </section>
        ` : ''}

        <!-- Global Language Directory for Crawlers -->
        <footer style="border-top: 1px solid #e2e8f0; padding-top: 24px; margin-top: 40px; text-align: center;">
          <h2 style="font-size: 16px; color: #334155; margin-bottom: 12px;">Available in 33 Languages</h2>
          <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; font-size: 13px; max-width: 800px; margin: 0 auto;">
            ${langLinksHtml}
          </div>
        </footer>

      </main>
  `;

  const birthdayDayDirectory = isFamousBirthdaysPage
    ? Array.from({ length: getMonthDays(month.number) }, (_, index) => index + 1)
        .map(day => {
          const entry = getFamousBirthdayEntry(month.slug, day);
          const featuredNames = entry?.people?.length
            ? `<p style="margin: 0 0 8px; color: #475569; font-size: 14px;">Featured: ${entry.people.map(person => person.name).join(', ')}</p>`
            : '';
          return `<section id="day-${day}" style="scroll-margin-top: 20px; padding: 18px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px;"><h2 style="font-size: 18px; margin: 0 0 8px; color: #0f172a;">Famous birthdays on ${month.name} ${day}</h2>${featuredNames}<a href="${getFamousBirthdayDayPath(month, day)}" style="color: #1d4ed8; font-weight: 700;">View birthdays &rarr;</a></section>`;
        })
        .join('')
    : '';

  const dayEntry = isFamousBirthdayDayPage
    ? getFamousBirthdayEntry(month.slug, birthdayDay)
    : undefined;
  const birthdayPeopleHtml = dayEntry?.people?.length
    ? dayEntry.people.map(person => {
        const ageText = person.deathYear
          ? `Died ${person.deathYear}`
          : `${new Date().getFullYear() - person.birthYear - (
              new Date().getMonth() + 1 < month.number
              || (new Date().getMonth() + 1 === month.number && new Date().getDate() < birthdayDay)
                ? 1
                : 0
            )} years old`;
        return `<article style="padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px;"><h3 style="margin: 0; color: #0f172a;">${person.name}</h3><p style="margin: 4px 0; color: #475569;">${person.field}</p><p style="margin: 12px 0 0; color: #334155;">Born ${month.name} ${birthdayDay}, ${person.birthYear} &nbsp;|&nbsp; ${ageText}</p></article>`;
      }).join('')
    : '<p style="color: #475569;">More researched birthday entries for this date will be added to this page.</p>';
  const birthdaySourceHtml = dayEntry?.sourceUrl
    ? `<p style="margin-top: 16px; font-size: 12px; color: #64748b;">Source: <a href="${dayEntry.sourceUrl}" target="_blank" rel="noopener noreferrer" style="color: #1d4ed8; font-weight: 600; text-decoration: underline;">Wikipedia's ${month.name} ${birthdayDay} article</a> (CC BY-SA 4.0). ${dayEntry.sourceAttribution}</p>`
    : '';

  const famousBirthdayDayHtml = isFamousBirthdayDayPage ? `
    <main style="max-width: 960px; margin: 30px auto; padding: 0 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6;">
      <a href="${getFamousBirthdaysPath(month)}" style="color: #1d4ed8; font-weight: 700;">&larr; Back to ${month.name} birthdays</a>
      <header style="padding: 34px; margin: 20px 0; border-radius: 24px; color: #ffffff; background: linear-gradient(125deg, #1e1b4b, #1e3a8a, #701a75);">
        <p style="font-size: 13px; font-weight: 700; letter-spacing: 2px; color: #e9d5ff;">BIRTHDAY DIRECTORY · ${month.name.toUpperCase()} ${birthdayDay}</p>
        <h1 style="font-size: 34px; line-height: 1.2; margin: 8px 0 12px;">Famous birthdays on ${month.name} ${birthdayDay}</h1>
        <p style="max-width: 680px; color: #dbeafe; margin: 0;">Explore notable people born on this date. This page uses short factual details and does not reproduce profile text or photos from other sites.</p>
      </header>
      <section style="padding: 22px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px;">
        <h2 style="margin-top: 0; color: #0f172a;">People born on ${month.name} ${birthdayDay}</h2>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px;">${birthdayPeopleHtml}</div>
        ${birthdaySourceHtml}
      </section>
      <section style="padding: 20px; margin-top: 20px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 16px;">
        <h2 style="margin-top: 0; color: #0f172a;">Compare your age</h2>
        <a href="/birthday-calculator" style="margin-right: 14px; color: #1e40af; font-weight: 700;">Birthday Calculator</a>
        <a href="/age-on-specific-date" style="color: #1e40af; font-weight: 700;">Age on a Specific Date</a>
      </section>
    </main>
  ` : '';

  const famousBirthdaysMonthHtml = isFamousBirthdaysPage ? `
    <main style="max-width: 1120px; margin: 30px auto; padding: 0 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6;">
      <header style="padding: 38px; margin-bottom: 28px; border-radius: 24px; color: #ffffff; background: linear-gradient(125deg, #1e1b4b, #1e3a8a, #701a75);">
        <p style="font-size: 13px; font-weight: 700; letter-spacing: 2px; color: #e9d5ff;">BIRTHDAY DIRECTORY · ${month.name.toUpperCase()}</p>
        <h1 style="font-size: 36px; line-height: 1.2; margin: 8px 0 12px;">Famous People Born in ${month.name}</h1>
        <p style="max-width: 680px; color: #dbeafe; margin: 0;">Choose a date to open its birthday page on Age Calculator Today. This directory is text-only and includes a small curated sample.</p>
      </header>
      <nav aria-label="Days in ${month.name}" style="padding: 20px; margin-bottom: 22px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px;">
        <h2 style="font-size: 18px; margin: 0 0 12px; color: #0f172a;">Choose your birthday</h2>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        ${Array.from({ length: getMonthDays(month.number) }, (_, index) => index + 1)
          .map(day => `<a href="#day-${day}" style="width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid #cbd5e1; border-radius: 10px; color: #1e3a8a; text-decoration: none; font-weight: 700;">${day}</a>`)
          .join('')}
        </div>
      </nav>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 12px;">${birthdayDayDirectory}</div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 12px; margin: 24px 0;">
        <section style="padding: 20px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 16px;">
          <h2 style="margin: 0 0 8px; color: #0f172a;">Compare your age</h2>
          <p>Find your exact age or check how old you would be on a specific date.</p>
          <a href="/birthday-calculator" style="margin-right: 14px; color: #1e40af; font-weight: 700;">Birthday Calculator</a>
          <a href="/age-on-specific-date" style="color: #1e40af; font-weight: 700;">Age on a Specific Date</a>
        </section>
        <nav aria-label="Browse another month" style="padding: 20px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px;">
          <h2 style="margin: 0 0 10px; color: #0f172a;">Browse months</h2>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            ${FAMOUS_BIRTHDAY_MONTHS.map(item => `<a href="${getFamousBirthdaysPath(item)}" style="color: #1d4ed8;">${item.name}</a>`).join('')}
          </div>
        </nav>
      </div>
      <section style="padding: 20px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px;">
        <h2 style="margin-top: 0;">Frequently Asked Questions</h2>
        <h3>How many people share my birthday?</h3>
        <p>It varies by date and by the public information available. Browse a date to see the featured birthday facts in this directory.</p>
      </section>
    </main>
  ` : '';

  // Replace existing <header> and <main> inside <div id="root">
  html = html.replace(
    /<header[\s\S]*?<\/main>/i,
    (isFamousBirthdayDayPage
      ? famousBirthdayDayHtml
      : isFamousBirthdaysPage
        ? famousBirthdaysMonthHtml
        : localizedMainHtml).trim()
  );

  // Determine output path
  let outDir = DIST_DIR;
  if (slug !== '') {
    outDir = path.resolve(DIST_DIR, slug);
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }
  }

  const outFilePath = path.resolve(outDir, 'index.html');
  fs.writeFileSync(outFilePath, html, 'utf8');
  count++;
}

console.log(`Successfully prerendered ${count} static HTML pages in dist/!`);

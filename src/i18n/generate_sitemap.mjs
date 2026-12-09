import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITE_URL = 'https://agecalculator.today';

// Import LANGUAGES and PAGE_MAP
const configPath = path.resolve(__dirname, './config.js');
const routeMapPath = path.resolve(__dirname, './routeMap.js');

const { LANGUAGES } = await import(`file://${configPath}`);
const { PAGE_MAP } = await import(`file://${routeMapPath}`);

const todayDate = new Date().toISOString().split('T')[0];

function getPageLastMod(pageId, langKey) {
  try {
    if (pageId === 'home' && langKey !== 'en') {
      const langFileMap = {
        es: 'SpanishAgeCalculatorPage.jsx',
        'pt-br': 'PortugueseAgeCalculatorPage.jsx',
        de: 'GermanAgeCalculatorPage.jsx',
        fr: 'FrenchAgeCalculatorPage.jsx',
        it: 'ItalianAgeCalculatorPage.jsx',
        ru: 'RussianAgeCalculatorPage.jsx',
        tr: 'TurkishAgeCalculatorPage.jsx',
        id: 'IndonesianAgeCalculatorPage.jsx',
        ja: 'JapaneseAgeCalculatorPage.jsx',
        ko: 'KoreanAgeCalculatorPage.jsx',
        nl: 'DutchAgeCalculatorPage.jsx',
        pl: 'PolishAgeCalculatorPage.jsx',
        ar: 'ArabicAgeCalculatorPage.jsx',
        vi: 'VietnameseAgeCalculatorPage.jsx',
        th: 'ThaiAgeCalculatorPage.jsx',
        hi: 'HindiAgeCalculatorPage.jsx',
        ur: 'UrduAgeCalculatorPage.jsx',
        bn: 'BengaliAgeCalculatorPage.jsx',
        fil: 'FilipinoAgeCalculatorPage.jsx',
        ms: 'MalayAgeCalculatorPage.jsx',
        'zh-cn': 'ChineseSimpAgeCalculatorPage.jsx',
        'zh-tw': 'ChineseTradAgeCalculatorPage.jsx',
        sv: 'SwedishAgeCalculatorPage.jsx',
        no: 'NorwegianAgeCalculatorPage.jsx',
        da: 'DanishAgeCalculatorPage.jsx',
        fi: 'FinnishAgeCalculatorPage.jsx',
        cs: 'CzechAgeCalculatorPage.jsx',
        ro: 'RomanianAgeCalculatorPage.jsx',
        el: 'GreekAgeCalculatorPage.jsx',
        he: 'HebrewAgeCalculatorPage.jsx',
        uk: 'UkrainianAgeCalculatorPage.jsx',
        hu: 'HungarianAgeCalculatorPage.jsx',
      };
      const file = langFileMap[langKey];
      if (file) {
        const p = path.resolve(__dirname, '../pages/languages', file);
        if (fs.existsSync(p)) return fs.statSync(p).mtime.toISOString().split('T')[0];
      }
    }
    const compName = PAGE_MAP[pageId]?.component;
    if (compName) {
      const p1 = path.resolve(__dirname, '../pages', `${compName}.jsx`);
      const p2 = path.resolve(__dirname, '../pages/utilities', `${compName}.jsx`);
      if (fs.existsSync(p1)) return fs.statSync(p1).mtime.toISOString().split('T')[0];
      if (fs.existsSync(p2)) return fs.statSync(p2).mtime.toISOString().split('T')[0];
    }
  } catch {
    // fallback
  }
  return todayDate;
}

let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n`;
xml += `        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n\n`;

// Generate entries for each page and language
for (const [pageId, pageData] of Object.entries(PAGE_MAP)) {
  // All language versions of this page
  const hreflangCluster = [];
  const pageLanguages = pageData.englishOnly
    ? [['en', LANGUAGES.en]]
    : Object.entries(LANGUAGES);
  for (const [langKey, langInfo] of pageLanguages) {
    const slug = pageData.slugs[langKey] || (langInfo.pathPrefix ? `${langInfo.pathPrefix}${pageData.slugs.en === '/' ? '' : pageData.slugs.en}` : pageData.slugs.en);
    const loc = slug === '/' ? `${SITE_URL}/` : `${SITE_URL}${slug}`;
    hreflangCluster.push({
      hreflang: langInfo.hreflang,
      href: loc
    });
  }

  // x-default points to English
  const enLoc = pageData.slugs.en === '/' ? `${SITE_URL}/` : `${SITE_URL}${pageData.slugs.en}`;
  hreflangCluster.push({
    hreflang: 'x-default',
    href: enLoc
  });

  // Write URL entry for each language of this page
  for (const [langKey, langInfo] of pageLanguages) {
    const slug = pageData.slugs[langKey] || (langInfo.pathPrefix ? `${langInfo.pathPrefix}${pageData.slugs.en === '/' ? '' : pageData.slugs.en}` : pageData.slugs.en);
    const loc = slug === '/' ? `${SITE_URL}/` : `${SITE_URL}${slug}`;
    const priority = pageId === 'home' ? (langKey === 'en' ? '1.0' : '0.9') : '0.8';

    xml += `  <url>\n`;
    xml += `    <loc>${loc}</loc>\n`;
    for (const alt of hreflangCluster) {
      xml += `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" />\n`;
    }
    xml += `    <lastmod>${getPageLastMod(pageId, langKey)}</lastmod>\n`;
    xml += `    <changefreq>${pageId === 'home' ? 'daily' : 'weekly'}</changefreq>\n`;
    xml += `    <priority>${priority}</priority>\n`;
    xml += `  </url>\n`;
  }
}

xml += `</urlset>\n`;

const sitemapPath = path.resolve(__dirname, '../../public/sitemap.xml');
fs.writeFileSync(sitemapPath, xml, 'utf8');
console.log('Successfully generated complete multilingual sitemap.xml');

import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_HI = [
  'रविवार',
  'सोमवार',
  'मंगलवार',
  'बुधवार',
  'गुरुवार',
  'शुक्रवार',
  'शनिवार',
];

function calculateExactAge(dobStr, targetStr, birthTimeStr) {
  if (!dobStr || !targetStr) return null;

  const [by, bm, bd] = dobStr.split('-').map(Number);
  const [ty, tm, td] = targetStr.split('-').map(Number);
  if (!by || !bm || !bd || !ty || !tm || !td) return null;

  const [bh, bmin] = birthTimeStr ? birthTimeStr.split(':').map(Number) : [0, 0];
  const birthDate = new Date(by, bm - 1, bd, bh || 0, bmin || 0, 0);
  const targetDate = new Date(ty, tm - 1, td, 0, 0, 0);

  if (Number.isNaN(birthDate.getTime()) || Number.isNaN(targetDate.getTime())) return null;
  if (birthDate > targetDate) {
    return { error: 'जन्मतिथि कट-ऑफ तारीख के बाद की नहीं हो सकती।' };
  }

  let years = ty - by;
  let months = tm - bm;
  let days = td - bd;

  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(ty, tm - 1, 0).getDate();
    days += prevMonthDays;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const diffMs = targetDate.getTime() - birthDate.getTime();
  const totalSeconds = Math.floor(diffMs / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = years * 12 + months;

  let nextBirthday = new Date(ty, bm - 1, bd);
  if (nextBirthday <= targetDate) {
    nextBirthday = new Date(ty + 1, bm - 1, bd);
  }
  const daysUntilBirthday = Math.ceil(
    (nextBirthday.getTime() - targetDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  const nextBirthdayWeekday = WEEKDAYS_HI[nextBirthday.getDay()];

  return {
    years,
    months,
    days,
    totalMonths,
    totalWeeks,
    totalDays,
    totalHours,
    totalMinutes,
    totalSeconds,
    daysUntilBirthday,
    nextBirthdayWeekday,
  };
}

const AGE_RELAXATION = [
  { category: 'SC / ST', relaxation: '5 वर्ष' },
  { category: 'OBC', relaxation: '3 वर्ष' },
  { category: 'PwBD (अनारक्षित)', relaxation: '10 वर्ष' },
  { category: 'PwBD (OBC)', relaxation: '13 वर्ष' },
  { category: 'PwBD (SC / ST)', relaxation: '15 वर्ष' },
];

const DEMOGRAPHICS = [
  { year: '1991', median: '–', over60: '6.8%' },
  { year: '2011', median: '24.9 वर्ष', over60: '8.4%' },
  { year: '2021 (अनुमान)', median: '28.3 वर्ष', over60: '10.1%' },
  { year: '2026 (अनुमान)', median: '30.3 वर्ष', over60: '11.4%' },
  { year: '2036 (अनुमान)', median: '34.5 वर्ष', over60: '14.9%' },
];

const FAQS = [
  {
    q: 'फॉर्म में किस जन्मतिथि को माना जाता है?',
    a: 'ज़्यादातर सरकारी भर्तियों में 10वीं के प्रमाणपत्र में दर्ज जन्मतिथि ही मान्य होती है। उम्र निकालते समय वही तारीख डालें।',
  },
  {
    q: '29 फ़रवरी को जन्म हुआ हो तो उम्र कैसे गिनी जाए?',
    a: 'जिन सालों में 29 फ़रवरी नहीं होती, उनमें कई लोग 28 फ़रवरी या 1 मार्च को जन्मदिन मनाते हैं। कैलकुलेटर हर साल आपकी सही उम्र बताता है।',
  },
  {
    q: 'क्या मेरी जन्मतिथि सेव होती है?',
    a: 'नहीं। गणना केवल आपके ब्राउज़र में होती है, कोई जानकारी भेजी या संग्रहित नहीं की जाती।',
  },
];

export default function HindiAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1999-03-15');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'आयु कैलकुलेटर: जन्मतिथि से उम्र की सही गणना (सरकारी फॉर्म के लिए भी)';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'जन्मतिथि डालें और साल, महीने, दिन में सटीक उम्र जानें। किसी भी तारीख तक आयु निकालें, जैसे सरकारी नौकरी की कट-ऑफ डेट या स्कूल एडमिशन।'
      );
    }
  }, []);

  const result = useMemo(
    () => calculateExactAge(dob, targetDate, birthTime),
    [dob, targetDate, birthTime]
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-10 text-slate-800">
      {/* Hero Header */}
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          आयु कैलकुलेटर: जन्मतिथि से अपनी सही उम्र जानिए
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          अपडेट: दिसंबर 2026 · Age Calculator Today संपादकीय टीम द्वारा जाँचा गया
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          सरकारी नौकरी का फॉर्म भरते समय सबसे आम गलती पढ़ाई या काग़ज़ात में नहीं, उम्र में होती है। नोटिफिकेशन में लिखा होता है &quot;आयु 1 अगस्त को&quot;, और हम आज की तारीख से गिन लेते हैं। नतीजा: एक दिन का फ़र्क और साल भर की तैयारी पर पानी।
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          अपनी जन्मतिथि दिन/महीना/साल के रूप में डालें, और जिस तारीख तक की उम्र चाहिए वह तारीख चुनें। कैलकुलेटर आपकी उम्र साल, महीने और दिन में बताएगा, साथ ही कुल दिन और अगले जन्मदिन तक का समय भी। सारी गणना आपके ब्राउज़र में होती है, जन्मतिथि कहीं सेव नहीं होती।
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              जन्मतिथि
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              कट-ऑफ / तुलना तारीख
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              जन्म का समय (वैकल्पिक)
            </label>
            <div className="relative">
              <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="time"
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
              />
            </div>
          </div>
        </div>

        {result?.error ? (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {result.error}
          </div>
        ) : result ? (
          <div className="space-y-4">
            <div className="p-5 rounded-xl bg-blue-50 border border-blue-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-1">
                  सटीक आयु
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} वर्ष, {result.months} माह, {result.days} दिन
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    अगला जन्मदिन: {result.daysUntilBirthday} दिन शेष
                  </p>
                  <p className="text-slate-600">वार: {result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'कुल महीने', value: result.totalMonths.toLocaleString('en-IN') },
                { label: 'कुल सप्ताह', value: result.totalWeeks.toLocaleString('en-IN') },
                { label: 'कुल दिन', value: result.totalDays.toLocaleString('en-IN') },
                { label: 'कुल घंटे', value: result.totalHours.toLocaleString('en-IN') },
                { label: 'कुल मिनट', value: result.totalMinutes.toLocaleString('en-IN') },
                { label: 'कुल सेकंड', value: result.totalSeconds.toLocaleString('en-IN') },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-center"
                >
                  <p className="text-base sm:text-lg font-bold text-slate-900 font-mono">
                    {item.value}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* उदाहरण: कट-ऑफ तारीख पर उम्र कैसे निकालें */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          उदाहरण: कट-ऑफ तारीख पर उम्र कैसे निकालें
        </h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            मान लीजिए किसी उम्मीदवार की जन्मतिथि 15/03/1999 है। SSC CGL 2026 में आयु 01/08/2026 को गिनी गई थी:
          </p>
          <ol className="list-decimal pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>15 मार्च 2026 तक पूरे साल: 2026 − 1999 = 27 वर्ष</li>
            <li>15 मार्च से 15 जुलाई तक: 4 माह</li>
            <li>15 जुलाई से 1 अगस्त तक: 17 दिन (जुलाई में 31 दिन होते हैं)</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            उम्र हुई <strong>27 वर्ष 4 माह 17 दिन</strong>। 18–27 वर्ष वाले पदों के लिए सामान्य वर्ग का यह उम्मीदवार बाहर हो जाएगा, लेकिन OBC वर्ग में 3 साल की छूट के साथ योग्य रहेगा। अपनी तारीखों के लिए सीधे आयु कैलकुलेटर में जन्मतिथि और कट-ऑफ तारीख डालें।
          </p>
        </div>
      </section>

      {/* सरकारी भर्ती में आयु सीमा में छूट */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          सरकारी भर्ती में आयु सीमा में छूट
        </h2>
        <p className="text-slate-700 leading-relaxed">
          केंद्र सरकार की ज़्यादातर भर्तियों में, जैसे SSC CGL, ऊपरी आयु सीमा में यह छूट मिलती है:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">वर्ग</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">आयु में छूट</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {AGE_RELAXATION.map((row) => (
                <tr key={row.category} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.category}</td>
                  <td className="py-3 px-4">{row.relaxation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          <strong>ध्यान रखें:</strong> कट-ऑफ तारीख हर परीक्षा में अलग हो सकती है। उदाहरण के लिए SSC CHSL 2026 में यह 01/01/2026 थी। इसलिए हमेशा अपने नोटिफिकेशन में दी गई तारीख ही डालें।
        </p>
      </section>

      {/* कक्षा 1 में एडमिशन */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          कक्षा 1 में एडमिशन: कम से कम 6 साल
        </h2>
        <p className="text-slate-700 leading-relaxed">
          केंद्रीय शिक्षा मंत्रालय ने सभी राज्यों और केंद्र शासित प्रदेशों से कहा है कि 2024-25 सत्र से कक्षा 1 में दाखिले की न्यूनतम आयु 6 वर्ष रखी जाए। यह नई राष्ट्रीय शिक्षा नीति 2020 और RTE अधिनियम के अनुरूप है। कट-ऑफ तारीख राज्य तय करते हैं; उदाहरण के लिए उत्तर प्रदेश ने 2024 में 1 अप्रैल को 6 साल पूरे करने वाले बच्चों को योग्य माना। अपने बच्चे की जन्मतिथि और अपने राज्य की कट-ऑफ तारीख डालकर तुरंत जाँच सकते हैं।
        </p>
      </section>

      {/* भारत की औसत आयु */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          भारत की औसत आयु: पहले और अब
        </h2>
        <p className="text-slate-700 leading-relaxed">
          भारत आज भी दुनिया के सबसे युवा देशों में गिना जाता है, लेकिन तस्वीर धीरे-धीरे बदल रही है। सांख्यिकी मंत्रालय (MoSPI) के आँकड़ों के अनुसार 2011 में भारत की मीडियन आयु (यानी वह उम्र जिससे आधी आबादी छोटी और आधी बड़ी है) लगभग 24.9 वर्ष थी। अनुमान है कि 2026 में यह लगभग 30.3 वर्ष होगी। साथ ही 60 वर्ष से अधिक उम्र के लोगों का हिस्सा 1991 के 6.8% से बढ़कर 2026 में लगभग 11.4% तक पहुँचने का अनुमान है। घटती जन्म दर और बढ़ती औसत आयु इसकी सबसे बड़ी वजहें हैं।
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">वर्ष</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">मीडियन आयु</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  60+ आबादी का हिस्सा
                </th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.median}</td>
                  <td className="py-3 px-4">{row.over60}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* अक्सर पूछे जाने वाले सवाल */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">अक्सर पूछे जाने वाले सवाल</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_SV = [
  'söndag',
  'måndag',
  'tisdag',
  'onsdag',
  'torsdag',
  'fredag',
  'lördag',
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
    return { error: 'Födelsedatumet kan inte vara senare än jämförelsedatumet.' };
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
  const nextBirthdayWeekday = WEEKDAYS_SV[nextBirthday.getDay()];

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

const EXAMPLE_STEPS = [
  { step: 'Hela år', calc: '1990-03-15 → 2026-03-15', result: '36 år' },
  { step: 'Hela månader', calc: '2026-03-15 → 2026-11-15', result: '8 månader' },
  {
    step: 'Resterande dagar',
    calc: '2026-11-15 → 2026-12-03 (november har 30 dagar)',
    result: '18 dagar',
  },
  { step: 'Nästa födelsedag', calc: '2026-12-03 → 2027-03-15', result: '102 dagar kvar' },
];

const RIKTALDER_TABLE = [
  { born: '1958–1959', target: '66 år', earliest: '63 år' },
  { born: '1960–1966', target: '67 år', earliest: '64 år' },
  { born: '1967–1980', target: '68 år', earliest: '65 år' },
  { born: '1981–1996', target: '69 år', earliest: '66 år' },
  { born: '1997–2014', target: '70 år', earliest: '67 år' },
];

const DEMOGRAPHICS = [
  { year: '1960', share: '11,8 %' },
  { year: '1970', share: '13,8 %' },
  { year: '1980', share: '16,4 %' },
  { year: '1990', share: '17,8 %' },
  { year: '2000', share: '17,2 %' },
  { year: '2010', share: '18,5 %' },
  { year: '2020', share: '20,1 %' },
  { year: '2025', share: '21,1 %' },
];

const FAQS = [
  {
    q: 'Jag är född den 29 februari. När fyller jag år?',
    a: 'Ett år som inte är skottår räknar de flesta system med att du fyller år den 1 mars. Räknaren följer samma princip, så åldern blir aldrig en dag för tidig.',
  },
  {
    q: 'När blir man myndig i Sverige?',
    a: 'Vid 18 år. Skriv in ditt födelsedatum så ser du exakt vilket datum det inträffar – praktiskt till exempel för ett barn som ska öppna ett eget konto.',
  },
  {
    q: 'Sparas mitt födelsedatum?',
    a: 'Nej. Uträkningen görs direkt i webbläsaren och datumet lagras inte.',
  },
  {
    q: 'Räknar ni med svensk tid?',
    a: 'Dagens datum hämtas från din enhet, så om du sitter i Sverige gäller svensk tid.',
  },
];

export default function SwedishAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1990-03-15');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'Åldersräknare – räkna ut exakt ålder i år, månader och dagar | Age Calculator Today';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Räkna ut din exakta ålder från födelsedatum på sekunder. Se år, månader, dagar och dagar kvar till födelsedagen – plus vad riktåldern betyder för just din årskull.'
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
          Åldersräknare – hur gammal är du, exakt?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Uppdaterad december 2026 · granskad av redaktionen
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Den 1 januari 2026 fick Sverige ett nytt sätt att tala om pensionsålder: riktåldern. För den som är född 1960–1966 ligger den på 67 år. För den som är född 1997 eller senare ligger den på 70. Två personer på samma arbetsplats kan alltså ha tre års skillnad i när systemet räknar med att de går i pension – bara beroende på födelseår.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Därför räcker det sällan med &quot;jag fyller 41 i år&quot;. Ibland behöver du veta exakt hur många år, månader och dagar du har levt, eller exakt vilket datum en åldersgräns passeras. Det är det Age Calculator Today gör: du skriver in ditt födelsedatum och får svaret direkt.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Födelsedatum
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
              Jämförelsedatum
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
              Födelsetid (valfritt)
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
                  Exakt ålder
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} år, {result.months} månader och {result.days} dagar
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Nästa födelsedag: {result.daysUntilBirthday} dagar kvar
                  </p>
                  <p className="text-slate-600">Infaller på en {result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Månader', value: result.totalMonths.toLocaleString('sv-SE') },
                { label: 'Veckor', value: result.totalWeeks.toLocaleString('sv-SE') },
                { label: 'Dagar', value: result.totalDays.toLocaleString('sv-SE') },
                { label: 'Timmar', value: result.totalHours.toLocaleString('sv-SE') },
                { label: 'Minuter', value: result.totalMinutes.toLocaleString('sv-SE') },
                { label: 'Sekunder', value: result.totalSeconds.toLocaleString('sv-SE') },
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

      {/* Så använder du räknaren */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">Så använder du räknaren</h2>
        <ol className="list-decimal pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>Skriv in födelsedatum, gärna i svenskt format ÅÅÅÅ-MM-DD (till exempel 1990-03-15).</li>
          <li>
            Dagens datum är förvalt – byt det om du vill veta din ålder ett visst datum, till exempel vid ett anställningsavtal eller en ansökan.
          </li>
          <li>
            Du får ålder i år, månader och dagar, totalt antal dagar och hur långt det är kvar till nästa födelsedag.
          </li>
        </ol>
      </section>

      {/* Ett räkneexempel, steg för steg */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Ett räkneexempel, steg för steg
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Anta att Elin är född 1990-03-15 och att vi räknar per 2026-12-03.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Steg</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Uträkning</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Resultat</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {EXAMPLE_STEPS.map((row) => (
                <tr key={row.step} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.step}</td>
                  <td className="py-3 px-4 font-mono text-xs sm:text-sm">{row.calc}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Elin är alltså <strong>36 år, 8 månader och 18 dagar</strong>. Lägg märke till ordningen: först hela år, sedan hela månader, och sist dagarna. Räknar man dagarna först blir det lätt fel kring månadsskiften, eftersom månaderna är olika långa.
        </p>
      </section>

      {/* Vilken riktålder har din årskull? */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Vilken riktålder har din årskull?
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Riktåldern styr bland annat när garantipension och bostadstillägg kan betalas ut, och den allmänna pensionen kan tas ut tidigast tre år före riktåldern. Så här ser den ut enligt Pensionsmyndigheten:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Född</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Riktålder</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Tidigaste uttag</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {RIKTALDER_TABLE.map((row) => (
                <tr key={row.born} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.born}</td>
                  <td className="py-3 px-4">{row.target}</td>
                  <td className="py-3 px-4">{row.earliest}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Tänk på att riktåldern för yngre årskullar bygger på prognoser om medellivslängd och kan justeras. Kontrollera alltid den aktuella siffran hos Pensionsmyndigheten innan du planerar något. Med räknaren kan du sedan se exakt vilket datum du passerar din gräns.
        </p>
      </section>

      {/* Personnumret */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Personnumret – ålder i tio siffror
        </h2>
        <p className="text-slate-700 leading-relaxed">
          I Sverige bär de flesta sin ålder synligt: de sex första siffrorna i personnumret är födelsedatumet (ÅÅMMDD). Det har en lustig konsekvens. När du fyller 100 år byts bindestrecket mot ett plustecken, eftersom 260315-1234 annars inte skiljer en hundraåring från ett nyfött barn. Räknaren behöver inget personnummer – bara datumet.
        </p>
      </section>

      {/* Sverige blir äldre */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Sverige blir äldre – då och nu
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Sverige har en av Europas äldsta befolkningar, och utvecklingen syns tydligt i andelen invånare som är 65 år eller äldre. 1960 var ungefär var åttonde svensk över 65. I dag är det ungefär var femte.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">År</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Andel 65 år och äldre
                </th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.share}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Källa: SCB – Sveriges befolkning i sammandrag 1960–2025.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Den lilla nedgången runt 2000 berodde på att de stora 1940-talskullarna ännu inte hade hunnit fylla 65. Efter 2010 gick de i pension, och kurvan tog fart igen. Det är också en av förklaringarna till att pensionsåldern nu kopplas till hur länge vi faktiskt lever.
        </p>
      </section>

      {/* Vanliga frågor */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Vanliga frågor</h2>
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

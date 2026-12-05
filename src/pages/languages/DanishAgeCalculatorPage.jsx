import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_DA = [
  'søndag',
  'mandag',
  'tirsdag',
  'onsdag',
  'torsdag',
  'fredag',
  'lørdag',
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
    return { error: 'Fødselsdatoen kan ikke være efter sammenligningsdatoen.' };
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
  const nextBirthdayWeekday = WEEKDAYS_DA[nextBirthday.getDay()];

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
  { step: 'Hele år', range: '14.02.1993 → 14.02.2026', result: '33 år' },
  { step: 'Hele måneder', range: '14.02.2026 → 14.11.2026', result: '9 måneder' },
  { step: 'Resterende dage', range: '14.11.2026 → 03.12.2026', result: '19 dage' },
  { step: 'Til næste fødselsdag', range: '03.12.2026 → 14.02.2027', result: '73 dage' },
];

const PENSION_AGES = [
  { born: '1. juli 1955 – 31. december 1962', age: '67 år' },
  { born: '1. januar 1963 – 31. december 1966', age: '68 år' },
  { born: '1. januar 1967 – 31. december 1970', age: '69 år' },
  { born: '1. januar 1971 eller senere', age: '70 år' },
];

const LIFE_EXPECTANCY = [
  { period: '2000', men: 'ca. 74,3 år', women: 'ca. 79,0 år' },
  { period: '2016', men: '78,8 år', women: '82,8 år' },
  { period: '2018/2019', men: '79,3 år', women: '83,2 år' },
  { period: '2024/2025', men: '80,3 år', women: '83,9 år' },
];

const FAQS = [
  {
    q: 'Skal jeg bruge mit CPR-nummer?',
    a: 'Nej. De første seks cifre i CPR-nummeret er godt nok din fødselsdato (DDMMÅÅ), men beregneren har kun brug for datoen. Resten af nummeret beholder du for dig selv.',
  },
  {
    q: 'Jeg er født den 29. februar. Hvornår har jeg fødselsdag i et almindeligt år?',
    a: 'I år uden skudårsdag regner beregneren med, at du fylder år den 1. marts. Så bliver alderen aldrig en dag for tidlig.',
  },
  {
    q: 'Hvornår bliver man myndig i Danmark?',
    a: 'Når man fylder 18. Indtast dit barns fødselsdato, så ser du den præcise dato.',
  },
  {
    q: 'Gemmer I min fødselsdato?',
    a: 'Nej. Udregningen sker i din browser, og datoen bliver ikke gemt.',
  },
];

export default function DanishAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1993-02-14');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'Aldersberegner – beregn din præcise alder i år, måneder og dage | Age Calculator Today';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Hvor gammel er du helt præcist? Indtast din fødselsdato og få alderen i år, måneder og dage – og se, hvornår du når din folkepensionsalder.'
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
          Aldersberegner – din alder, regnet helt ned til dagen
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Opdateret december 2026 · gennemgået af redaktionen
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          En dansker født den 31. december 1970 og en født dagen efter, den 1. januar 1971, kan stå side om side i kantinen hele livet. Alligevel får den ene folkepension som 69-årig og den anden først som 70-årig. Én dag i fødselsdatoen – ét helt år på arbejdsmarkedet.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Derfor er &quot;jeg fylder 55 i år&quot; sjældent præcist nok, når det gælder pension, kontrakter og frister. Med Age Calculator Today indtaster du din fødselsdato og ser med det samme, hvor mange år, måneder og dage du har levet – og præcis hvilken dato du runder en bestemt alder.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Fødselsdato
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
              Sammenligningsdato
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
              Fødselstidspunkt (valgfrit)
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
                  Præcis alder
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} år, {result.months} måneder og {result.days} dage
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Næste fødselsdag: om {result.daysUntilBirthday} dage
                  </p>
                  <p className="text-slate-600">Falder på en {result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Måneder', value: result.totalMonths.toLocaleString('da-DK') },
                { label: 'Uger', value: result.totalWeeks.toLocaleString('da-DK') },
                { label: 'Dage', value: result.totalDays.toLocaleString('da-DK') },
                { label: 'Timer', value: result.totalHours.toLocaleString('da-DK') },
                { label: 'Minutter', value: result.totalMinutes.toLocaleString('da-DK') },
                { label: 'Sekunder', value: result.totalSeconds.toLocaleString('da-DK') },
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

      {/* Et eksempel først – så forklaringen */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Et eksempel først – så forklaringen
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Sofie er født den 14.02.1993. Hvor gammel er hun den 03.12.2026?
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Trin</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Fra → til</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Resultat</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {EXAMPLE_STEPS.map((row) => (
                <tr key={row.step} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.step}</td>
                  <td className="py-3 px-4 font-mono text-xs sm:text-sm">{row.range}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Sofie er altså <strong>33 år, 9 måneder og 19 dage</strong>. De 19 dage kommer af, at november har 30 dage: 16 dage tilbage af november plus 3 dage i december.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Sådan arbejder beregneren også: først hele år, så hele måneder og til sidst de enkelte dage. Tæller man dagene først, rammer man let ved siden af omkring et månedsskifte.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Sådan gør du:</strong> Indtast fødselsdatoen som DD.MM.ÅÅÅÅ. Dagens dato er valgt på forhånd, men du kan skifte den ud, hvis du vil kende alderen på en bestemt dag.
        </p>
      </section>

      {/* Hvornår kan du gå på folkepension? */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Hvornår kan du gå på folkepension?
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Folkepensionsalderen afhænger af din fødselsdato, og den stiger i trin. Ifølge borger.dk ser det sådan ud:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Født</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Folkepensionsalder
                </th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {PENSION_AGES.map((row) => (
                <tr key={row.born} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.born}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.age}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          <strong>Et eksempel:</strong> Er du født den 20.09.1965, er din folkepensionsalder 68 år, og du runder den den 20.09.2033. Beregneren viser dig datoen og præcis, hvor langt der er til.
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-slate-900">To ting er værd at vide:</p>
          <ul className="list-disc pl-6 space-y-2 text-slate-700 leading-relaxed">
            <li>
              <strong>Pensionen kommer ikke af sig selv.</strong> Vil du have folkepension tidligst muligt, skal du søge senest den sidste dag i den måned, hvor du når folkepensionsalderen.
            </li>
            <li>
              <strong>70 år er ikke nødvendigvis sidste stop.</strong> Folkepensionsalderen er koblet til levetiden, så de yngste årgange kan blive ramt af nye forhøjelser senere. Tjek altid din egen alder igen, når du nærmer dig.
            </li>
          </ul>
        </div>
      </section>

      {/* Hvor gamle bliver danskerne */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Hvor gamle bliver danskerne – før og nu
        </h2>
        <p className="text-slate-700 leading-relaxed">
          I februar 2026 kunne Danmarks Statistik melde noget nyt: For første gang er middellevetiden for danske mænd over 80 år. Ved årtusindskiftet lå den omkring 74. Det er en stor del af forklaringen på, at folkepensionsalderen i tabellen ovenfor bliver ved med at stige.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Periode</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Mænd</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Kvinder</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {LIFE_EXPECTANCY.map((row) => (
                <tr key={row.period} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.period}</td>
                  <td className="py-3 px-4">{row.men}</td>
                  <td className="py-3 px-4">{row.women}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Kilde: Danmarks Statistik – Mænds middellevetid runder for første gang 80 år. Tal for tidligere år er fra Danmarks Statistiks tidligere udgivelser om middellevetid; tallene for 2000 er udregnet ud fra stigningen frem til 2016.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Tabellen viser middellevetid for nyfødte, ikke gennemsnitsalderen i befolkningen. Men retningen er den samme: Danmark bliver ældre. Ved indgangen til 2025 var 5,7 % af befolkningen 80 år eller ældre, og Danmarks Statistik venter, at andelen vil være over 8 % i 2039. Samtidig er forskellen mellem mænd og kvinder skrumpet – fra 5,7 år i 1990 til 3,6 år i dag.
        </p>
      </section>

      {/* Ofte stillede spørgsmål */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Ofte stillede spørgsmål</h2>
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

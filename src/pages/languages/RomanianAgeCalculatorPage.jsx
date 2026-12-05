import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_RO = [
  'duminică',
  'luni',
  'marți',
  'miercuri',
  'joi',
  'vineri',
  'sâmbătă',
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
    return { error: 'Data nașterii nu poate fi după data de comparație.' };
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
  const nextBirthdayWeekday = WEEKDAYS_RO[nextBirthday.getDay()];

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

const PENSION_WOMEN = [
  { period: 'prima jumătate a lui 2026', age: '62 ani și 6 luni' },
  { period: 'din iulie 2026', age: '62 ani și 7 luni' },
  { period: 'ianuarie 2030', age: '63 ani' },
  { period: 'ianuarie 2035', age: '65 ani' },
];

const DEMOGRAPHICS = [
  { date: '2005', avg: '37,9 ani' },
  { date: '2010', avg: '40,6 ani' },
  { date: '2015', avg: '41,3 ani' },
  { date: '2020', avg: '42,2 ani' },
  { date: '2021', avg: '42,3 ani' },
  { date: '2025', avg: '42,8 ani' },
];

const FAQS = [
  {
    q: 'Trebuie să introduc CNP-ul?',
    a: 'Nu. Este adevărat că în CNP se regăsește data nașterii (cifrele 2–7, în formatul AALLZZ), dar calculatorul are nevoie doar de dată. CNP-ul păstrează-l pentru tine.',
  },
  {
    q: 'M-am născut pe 29 februarie. Când îmi serbez ziua în anii obișnuiți?',
    a: 'În anii care nu sunt bisecți, calculatorul consideră că împlinești anii pe 1 martie. Astfel, vârsta nu crește niciodată cu o zi mai devreme.',
  },
  {
    q: 'Când devine cineva major?',
    a: 'La 18 ani. Introdu data nașterii copilului și vezi ziua exactă.',
  },
  {
    q: 'Îmi salvați data nașterii?',
    a: 'Nu. Calculul se face direct în browserul tău, iar data nu este stocată.',
  },
];

export default function RomanianAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1995-01-24');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'Calculator de vârstă – află vârsta exactă în ani, luni și zile | Age Calculator Today';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Câți ani ai, exact? Introdu data nașterii și vezi vârsta în ani, luni și zile, plus câte zile mai sunt până la următoarea aniversare.'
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
          Calculator de vârstă: câți ani ai, până la ultima zi
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Actualizat în decembrie 2026 · verificat de echipa editorială
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          România are astăzi mai mulți bunici decât nepoți. La 1 ianuarie 2025, la fiecare 100 de copii și tineri sub 15 ani reveneau 132 de persoane de 65 de ani și peste. Vârsta a devenit, astfel, un subiect de familie: când iese mama la pensie, când devine copilul major, câți ani mai are bunicul până la 90.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Pentru toate aceste întrebări, punctul de plecare e același: vârsta exactă. Age Calculator Today o calculează pentru tine. Introduci data nașterii și afli pe loc câți ani, luni și zile ai trăit și câte zile mai sunt până la următoarea zi de naștere.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Data nașterii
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
              Data de comparație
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
              Ora nașterii (opțional)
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
                  Vârsta exactă
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} ani, {result.months} luni și {result.days} zile
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Următoarea aniversare: peste {result.daysUntilBirthday} zile
                  </p>
                  <p className="text-slate-600 capitalize">
                    Cade {result.nextBirthdayWeekday}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Luni', value: result.totalMonths.toLocaleString('ro-RO') },
                { label: 'Săptămâni', value: result.totalWeeks.toLocaleString('ro-RO') },
                { label: 'Zile', value: result.totalDays.toLocaleString('ro-RO') },
                { label: 'Ore', value: result.totalHours.toLocaleString('ro-RO') },
                { label: 'Minute', value: result.totalMinutes.toLocaleString('ro-RO') },
                { label: 'Secunde', value: result.totalSeconds.toLocaleString('ro-RO') },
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

      {/* Cum calculează calculatorul – pe un exemplu real */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Cum calculează calculatorul – pe un exemplu real
        </h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Andrei s-a născut pe 24.01.1995, chiar de Ziua Unirii Principatelor. Ce vârstă are pe 03.12.2026?
          </p>
          <ul className="list-disc pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>
              <strong>Pasul 1 – anii întregi.</strong> De la 24.01.1995 la 24.01.2026 sunt 31 de ani.
            </li>
            <li>
              <strong>Pasul 2 – lunile întregi.</strong> De la 24.01.2026 la 24.11.2026 sunt 10 luni.
            </li>
            <li>
              <strong>Pasul 3 – zilele rămase.</strong> De la 24.11.2026 la 03.12.2026 sunt 9 zile: 6 zile rămase din noiembrie (care are 30 de zile) și 3 zile din decembrie.
            </li>
            <li>
              <strong>Bonus – următoarea aniversare.</strong> Până la 24.01.2027 mai sunt 52 de zile.
            </li>
          </ul>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            <strong>Rezultatul:</strong> Andrei are 31 de ani, 10 luni și 9 zile. Ordinea contează: întâi anii, apoi lunile, abia la final zilele. Dacă numeri zilele primele, greșești ușor la trecerea dintre luni, pentru că lunile au lungimi diferite.
          </p>
        </div>
        <p className="text-slate-700 leading-relaxed">
          <strong>Cum îl folosești:</strong> introdu data nașterii în formatul obișnuit în România, ZZ.LL.AAAA. Data de azi e completată automat, dar o poți schimba dacă vrei să afli vârsta la o anumită dată – de exemplu, ziua în care depui un dosar.
        </p>
      </section>

      {/* Vârsta de pensionare */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Vârsta de pensionare: 65 de ani, dar nu pentru toată lumea deodată
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Legea nr. 360/2023, în vigoare din 1 septembrie 2024, stabilește aceeași vârstă standard de pensionare pentru femei și bărbați: 65 de ani. Pentru bărbați, pragul se aplică deja. Pentru femei, el este atins treptat, lună cu lună, după un calendar stabilit în Anexa nr. 5 a legii:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Perioada</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Vârsta standard pentru femei
                </th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {PENSION_WOMEN.map((row) => (
                <tr key={row.period} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.period}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.age}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          O femeie născută în ianuarie 1970 va fi prima care iese la pensie la 65 de ani, în ianuarie 2035. Stagiul minim de cotizare rămâne de 15 ani, iar stagiul complet ajunge la 35 de ani.
        </p>
        <p className="text-slate-700 leading-relaxed">
          După 2035, vârsta de pensionare urmează să fie corelată cu speranța de viață și revizuită la fiecare trei ani. Data exactă la care poți depune dosarul depinde de luna și anul nașterii, așa că verifică situația ta la Casa Națională de Pensii Publice.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Calculatorul te ajută cu partea simplă: îți arată exact câte zile mai ai până la data respectivă.
        </p>
      </section>

      {/* Vârsta medie a românilor */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Vârsta medie a românilor – atunci și acum
        </h2>
        <p className="text-slate-700 leading-relaxed">
          În 2005, românul „mediu” avea sub 38 de ani. Douăzeci de ani mai târziu, trecuse de 42.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">La 1 ianuarie</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Vârsta medie a populației rezidente
                </th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.date} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.date}</td>
                  <td className="py-3 px-4">{row.avg}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Sursă: INS – comunicat de presă de Ziua mondială a populației (2005–2021). Valoarea pentru 2025 provine din datele INS publicate în 2025.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Două cauze explică această creștere: se nasc mai puțini copii, iar mulți tineri au plecat la muncă în străinătate. Diferențele dintre județe sunt mari. Teleormanul are una dintre cele mai îmbătrânite populații, cu o vârstă medie de aproape 47 de ani, în timp ce Iașiul este printre cele mai tinere județe, cu o medie de 39 de ani.
        </p>
      </section>

      {/* Întrebări frecvente */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Întrebări frecvente</h2>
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

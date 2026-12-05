import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_HU = [
  'vasárnap',
  'hétfő',
  'kedd',
  'szerda',
  'csütörtök',
  'péntek',
  'szombat',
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
    return { error: 'A születési dátum nem lehet későbbi az összehasonlítási dátumnál.' };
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
  const nextBirthdayWeekday = WEEKDAYS_HU[nextBirthday.getDay()];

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

const PENSION_ROUTES = [
  {
    route: 'Teljes öregségi nyugdíj',
    age: 'betöltött 65. év',
    time: 'legalább 20 év szolgálati idő',
  },
  {
    route: 'Résznyugdíj',
    age: 'betöltött 65. év',
    time: 'legalább 15 év szolgálati idő',
  },
  {
    route: 'Nők kedvezményes nyugdíja (Nők40)',
    age: 'életkortól független',
    time: 'legalább 40 év jogosultsági idő',
  },
];

const DEMOGRAPHICS = [
  { year: '1990', men: '35,5', women: '39,0', total: '37,3' },
  { year: '2000', men: '36,6', women: '40,6', total: '38,7' },
  { year: '2010', men: '38,7', women: '43,0', total: '40,9' },
  { year: '2020', men: '40,7', women: '44,8', total: '42,8' },
  { year: '2026', men: '41,6', women: '45,6', total: '43,7' },
];

const FAQS = [
  {
    q: 'Kiszámolja a kalkulátor a Nők40-hez szükséges jogosultsági időt?',
    a: 'Nem. A kalkulátor csak az életkort számolja. A jogosultsági időt a nyugdíjbiztosítási nyilvántartás alapján állapítják meg.',
  },
  {
    q: 'Február 29-én születtem. Mikor van a születésnapom nem szökőévben?',
    a: 'Nem szökőévekben a kalkulátor március 1-jét tekinti a születésnapodnak. Így a korod soha nem nő egy nappal korábban.',
  },
  {
    q: 'Mikor lesz valaki nagykorú?',
    a: 'A 18. életév betöltésével. Add meg a gyermeked születési dátumát, és látod a pontos napot.',
  },
  {
    q: 'Eltároljátok a születési dátumomat?',
    a: 'Nem. A számítás a böngésződben történik, a dátumot sehol nem tároljuk.',
  },
];

export default function HungarianAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1988-10-23');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'Életkor kalkulátor – számold ki pontos korod években, hónapokban és napokban | Age Calculator Today';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Hány éves vagy pontosan? Add meg a születési dátumodat, és azonnal látod a korodat években, hónapokban és napokban, valamint hogy hány nap van hátra a következő születésnapodig.'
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
          Életkor kalkulátor: hány éves vagy – napra pontosan
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Frissítve: 2026. december · a szerkesztőség ellenőrizte
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Magyarországon egy nő akár 58 évesen is nyugdíjba mehet, a szomszéd asztalnál ülő kollégája pedig csak 65 évesen. Nem kivételről van szó, hanem a Nők40 szabályról: aki összegyűjtött 40 év jogosultsági időt, annak az életkora nem számít. Mindenki másnál viszont a kor dönt – napra pontosan.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Az Age Calculator Today ezt számolja ki helyetted. Beírod a születési dátumodat, és azonnal látod, hány évet, hónapot és napot éltél eddig, és hány nap múlva lesz a következő születésnapod.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Születési dátum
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
              Összehasonlítási dátum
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
              Születési idő (opcionális)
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
                  Pontos életkor
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} év, {result.months} hónap és {result.days} nap
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Következő születésnap: {result.daysUntilBirthday} nap múlva
                  </p>
                  <p className="text-slate-600 capitalize">
                    Napja: {result.nextBirthdayWeekday}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Hónap', value: result.totalMonths.toLocaleString('hu-HU') },
                { label: 'Hét', value: result.totalWeeks.toLocaleString('hu-HU') },
                { label: 'Nap', value: result.totalDays.toLocaleString('hu-HU') },
                { label: 'Óra', value: result.totalHours.toLocaleString('hu-HU') },
                { label: 'Perc', value: result.totalMinutes.toLocaleString('hu-HU') },
                { label: 'Másodperc', value: result.totalSeconds.toLocaleString('hu-HU') },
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

      {/* Így számol a kalkulátor */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Így számol a kalkulátor – egy október 23-i születésnappal
        </h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Gábor 1988. október 23-án született, nemzeti ünnepünkön. Hány éves 2026. december 3-án?
          </p>
          <ul className="list-disc pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>Betöltött évek: 1988. 10. 23. → 2026. 10. 23. = 38 év</li>
            <li>Betöltött hónapok: 2026. 10. 23. → 2026. 11. 23. = 1 hónap</li>
            <li>
              Maradék napok: 2026. 11. 23. → 2026. 12. 03. = 10 nap (november 30 napos, így 7 nap marad belőle, plusz 3 nap decemberből)
            </li>
            <li>Következő születésnapig: 2027. 10. 23. még 324 nap</li>
          </ul>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            Gábor tehát <strong>38 éves, 1 hónapos és 10 napos</strong>. A sorrend a lényeg: előbb a teljes évek, aztán a teljes hónapok, és csak a végén a napok. Aki a napokkal kezdi, könnyen eltéveszti a hónapfordulónál, mert a hónapok nem egyforma hosszúak.
          </p>
        </div>
        <p className="text-slate-700 leading-relaxed">
          <strong>Használat:</strong> add meg a születési dátumot a magyar sorrendben, ÉÉÉÉ. HH. NN. formában. A mai dátum már be van állítva, de átírhatod, ha egy adott napra vonatkozó korodat szeretnéd tudni – például egy kérelem beadásának napjára.
        </p>
      </section>

      {/* Nyugdíjkorhatár: 65 év – és a Nők40 */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Nyugdíjkorhatár: 65 év – és a Nők40
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Aki 1957-ben vagy később született, annak az öregségi nyugdíjkorhatára férfiaknál és nőknél egyaránt a betöltött 65. életév. A korhatár önmagában azonban nem elég, szükség van szolgálati időre is:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Útvonal</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Életkor</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Szükséges idő</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {PENSION_ROUTES.map((row) => (
                <tr key={row.route} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.route}</td>
                  <td className="py-3 px-4">{row.age}</td>
                  <td className="py-3 px-4">{row.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          <strong>A Nők40 buktatója:</strong> a 40 év jogosultsági idő nem ugyanaz, mint a szolgálati idő. Például a tanulmányi idő a kedvezményes nyugdíjnál nem számít bele, a gyermekneveléssel töltött évek egy része viszont igen. A részletszabályokról az Adózóna 2026-os összefoglalója ad jó áttekintést.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Példa:</strong> aki 1961. június 20-án született, 2026. június 20-án töltötte be a 65. évét, tehát ettől a naptól járhat neki öregségi nyugdíj, ha megvan a szükséges szolgálati ideje. A kalkulátorral bárki ellenőrizheti, hány nap van hátra a saját 65. születésnapjáig.
        </p>
      </section>

      {/* Átlagéletkor Magyarországon */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Átlagéletkor Magyarországon – akkor és most
        </h2>
        <p className="text-slate-700 leading-relaxed">
          A rendszerváltás idején az átlagos magyar 37 éves volt. Ma már csaknem 44. Közben az ország népessége 10,4 millióról 9,5 millió alá csökkent.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Január 1.</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Férfiak</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Nők</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Összesen</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.men}</td>
                  <td className="py-3 px-4">{row.women}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Forrás: KSH STADAT – Népesség nem szerint, átlagéletkor, január 1.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Két dolog tűnik fel a táblázatban. Az egyik a tempó: 1990 és 2010 között az átlagéletkor 3,6 évvel nőtt, az utóbbi másfél évtizedben további 2,8 évvel. A másik a nemek közötti különbség: a nők átlagosan négy évvel idősebbek a férfiaknál, mert tovább élnek. Ez a különbség 1990 óta alig változott.
        </p>
      </section>

      {/* Gyakori kérdések */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Gyakori kérdések</h2>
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

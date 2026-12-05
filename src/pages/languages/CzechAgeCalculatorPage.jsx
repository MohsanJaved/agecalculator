import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_CS = [
  'neděle',
  'pondělí',
  'úterý',
  'středa',
  'čtvrtek',
  'pátek',
  'sobota',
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
    return { error: 'Datum narození nemůže být později než datum porovnání.' };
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
  const nextBirthdayWeekday = WEEKDAYS_CS[nextBirthday.getDay()];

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
  { step: 'Celé roky', range: '17. 11. 1979 → 17. 11. 2026', result: '47 let' },
  {
    step: 'Celé měsíce',
    range: '17. 11. 2026 → 3. 12. 2026',
    result: '0 měsíců (do 17. 12. chybí)',
  },
  {
    step: 'Zbývající dny',
    range: '17. 11. → 3. 12. (listopad má 30 dní)',
    result: '16 dní',
  },
  { step: 'Do dalších narozenin', range: '3. 12. 2026 → 17. 11. 2027', result: '349 dní' },
];

const DEMOGRAPHICS = [
  { year: '1990', avg: '36,3 roku' },
  { year: '2014', avg: '41,9 roku' },
  { year: '2024', avg: '43,1 roku' },
  { year: '2025', avg: '43,3 roku' },
];

const FAQS = [
  {
    q: 'Musím zadávat rodné číslo?',
    a: 'Ne. Prvních šest číslic rodného čísla sice obsahuje datum narození (u žen je k měsíci přičteno 50), ale kalkulačka potřebuje jen samotné datum. Rodné číslo si nechte pro sebe.',
  },
  {
    q: 'Narodil jsem se 29. února. Kdy mám narozeniny v nepřestupném roce?',
    a: 'Kalkulačka počítá s tím, že v letech bez přestupného dne máte narozeniny 1. března. Věk tak nikdy nenaskakuje o den dřív.',
  },
  {
    q: 'Kdy se člověk stává plnoletým?',
    a: 'V 18 letech. Zadejte datum narození dítěte a uvidíte přesný den.',
  },
  {
    q: 'Ukládáte moje datum narození?',
    a: 'Ne. Výpočet probíhá přímo ve vašem prohlížeči a datum se nikam neukládá.',
  },
];

export default function CzechAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1979-11-17');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'Kalkulačka věku – spočítejte si přesný věk v letech, měsících a dnech | Age Calculator Today';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Kolik vám je přesně? Zadejte datum narození a hned uvidíte svůj věk v letech, měsících a dnech i počet dní do příštích narozenin.'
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
          Kalkulačka věku: kolik vám je – přesně na den
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Aktualizováno v prosinci 2026 · zkontrolováno redakcí
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Průměrnému obyvateli Česka je dnes 43 let a necelé čtyři měsíce. V roce 1990 mu bylo zhruba 36. Za jednu generaci jsme jako země zestárli o sedm let – a s tím se mění i otázka, kterou si klade stále víc lidí: kdy vlastně půjdu do důchodu?
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Odpověď začíná u jednoho čísla, vašeho přesného věku. Age Calculator Today ho spočítá za vás: zadáte datum narození a hned vidíte, kolik let, měsíců a dní už máte za sebou a kolik dní zbývá do dalších narozenin.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Datum narození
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
              Datum porovnání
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
              Čas narození (volitelné)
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
                  Přesný věk
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} let, {result.months} měsíců a {result.days} dní
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Příští narozeniny: za {result.daysUntilBirthday} dní
                  </p>
                  <p className="text-slate-600">Den v týdnu: {result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Měsíce', value: result.totalMonths.toLocaleString('cs-CZ') },
                { label: 'Týdny', value: result.totalWeeks.toLocaleString('cs-CZ') },
                { label: 'Dny', value: result.totalDays.toLocaleString('cs-CZ') },
                { label: 'Hodiny', value: result.totalHours.toLocaleString('cs-CZ') },
                { label: 'Minuty', value: result.totalMinutes.toLocaleString('cs-CZ') },
                { label: 'Sekundy', value: result.totalSeconds.toLocaleString('cs-CZ') },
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

      {/* Příklad: narozen 17. listopadu */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Příklad: narozen 17. listopadu</h2>
        <p className="text-slate-700 leading-relaxed">
          Petr se narodil 17. 11. 1979 – na den, který si Česko připomíná jako státní svátek. Kolik mu je 3. 12. 2026?
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Krok</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Od → do</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Výsledek</th>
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
          Petrovi je tedy <strong>47 let, 0 měsíců a 16 dní</strong>. Nula měsíců není chyba: od narozenin ještě neuplynul celý měsíc. Přesně tady se ruční počítání nejčastěji pokazí. Kalkulačka proto postupuje vždy stejně: nejdřív celé roky, pak celé měsíce a nakonec dny.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Jak na to:</strong> Datum narození zadejte česky, tedy ve formátu DD. MM. RRRR. Dnešní datum je předvyplněné, ale můžete ho změnit – třeba když potřebujete znát svůj věk ke dni podpisu smlouvy nebo podání žádosti.
        </p>
      </section>

      {/* Důchodový věk */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Důchodový věk: co platí a co se může změnit
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Důchodový věk v Česku neurčuje jedno číslo pro všechny, ale rok narození (a u žen i počet vychovaných dětí). Podle důchodové reformy, která platí od 1. ledna 2025, vypadá situace takto:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>
            <strong>Ročníky do roku 1965</strong> – důchodový věk se postupně blíží hranici 65 let a reforma ho nad ni neposouvá.
          </li>
          <li>
            <strong>Ročník 1966</strong> – první, kterého se reforma týká: důchod v 65 letech a 1 měsíci.
          </li>
          <li>
            <strong>Ročníky 1967–1988</strong> – s každým dalším rokem narození přibývá zhruba jeden měsíc.
          </li>
          <li>
            <strong>Narození po roce 1988</strong> – strop 67 let. Tato hranice se poprvé uplatní v roce 2056.
          </li>
        </ul>
        <p className="text-slate-700 leading-relaxed">
          Podrobnou tabulku podle data narození najdete na stránce České správy sociálního zabezpečení.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Příklad:</strong> Muž narozený 10. 3. 1966 dosáhne důchodového věku 65 let a 1 měsíc 10. 4. 2031. Kalkulačka mu ukáže, kolik dní do toho data zbývá.
        </p>
        <p className="text-slate-700 leading-relaxed bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm sm:text-base">
          <strong>Pozor na možné změny:</strong> Současná vláda v programovém prohlášení slíbila vrátit strop důchodového věku na 65 let. První důchodová novela, kterou vláda schválila v červenci 2026, ale tuto změnu neobsahuje a má přijít až v některé další. K prosinci 2026 tedy platí hranice 67 let podle reformy z roku 2024. Pokud máte jít do důchodu po roce 2030, sledujte, jak se legislativa vyvíjí.
        </p>
      </section>

      {/* Průměrný věk v Česku */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Průměrný věk v Česku – dříve a dnes
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Rok</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Průměrný věk obyvatel
                </th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.avg}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Zdroj: Český statistický úřad – Česko mělo v roce 2025 rekordní počet obyvatel, ale minimum narozených (rok 2025). Starší hodnoty vycházejí z dřívějších údajů ČSÚ; vždy jde o stav ke konci roku.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Za čísly je jednoduchý příběh. Dětí se rodí méně – v roce 2025 nejméně v historii statistického zjišťování – a lidé žijí déle. Na konci roku 2025 bylo téměř 21 % obyvatel starších 65 let a do poloviny století by jejich podíl měl stoupnout na 29 %.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Zajímavý je i rozdíl mezi kraji. Nejmladší jsou obyvatelé Středočeského kraje a Prahy (shodně 42,0 roku), nejstarší ve Zlínském kraji (44,4 roku).
        </p>
      </section>

      {/* Časté dotazy */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Časté dotazy</h2>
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

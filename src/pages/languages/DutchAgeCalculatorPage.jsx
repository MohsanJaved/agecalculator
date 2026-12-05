import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_NL = [
  'zondag',
  'maandag',
  'dinsdag',
  'woensdag',
  'donderdag',
  'vrijdag',
  'zaterdag',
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
    return { error: 'De geboortedatum mag niet na de peildatum liggen.' };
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
  const nextBirthdayWeekday = WEEKDAYS_NL[nextBirthday.getDay()];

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

const FAQS = [
  {
    q: 'Ik ben op 29 februari geboren. Wanneer word ik een jaar ouder?',
    a: 'In jaren zonder 29 februari vieren de meeste mensen hun verjaardag op 28 februari of 1 maart. De calculator rekent je leeftijd in elk jaar correct uit, schrikkeljaar of niet.',
  },
  {
    q: 'Welke datumnotatie moet ik gebruiken?',
    a: 'Dag-maand-jaar, zoals op je paspoort: 05-04-1995 is 5 april, niet 4 mei.',
  },
  {
    q: 'Worden mijn gegevens opgeslagen?',
    a: 'Nee. De berekening gebeurt alleen in je browser en je geboortedatum wordt niet verstuurd of bewaard.',
  },
];

export default function DutchAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1984-08-07');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Leeftijd berekenen: hoe oud ben je precies? | Leeftijdscalculator';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Bereken je exacte leeftijd in jaren, maanden en dagen. Zie ook direct wanneer je AOW-leeftijd ingaat en vanaf welke dag je kind leerplichtig is.'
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
          Leeftijd berekenen: hoe oud ben je precies?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Bijgewerkt december 2026 · Gecontroleerd door de redactie van Age Calculator Today
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Je weet hoe oud je bent. Maar weet je ook hoeveel dagen je al leeft, op welke dag je precies 67 jaar en 3 maanden wordt, of vanaf welke datum je kind écht naar school moet? Dat zijn de vragen waar het verschil tussen &quot;ongeveer&quot; en &quot;precies&quot; ineens geld of een brief van de leerplichtambtenaar kan schelen.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Vul je geboortedatum in (dd-mm-jjjj) en de calculator geeft je leeftijd in jaren, maanden en dagen, plus het totaal aantal dagen en de tijd tot je volgende verjaardag. De berekening gebeurt in je eigen browser; je geboortedatum wordt nergens opgeslagen.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Geboortedatum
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
              Peildatum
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
              Geboortetijd (optioneel)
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
                  Exacte leeftijd
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} jaar, {result.months} maanden en {result.days} dagen
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Volgende verjaardag: over {result.daysUntilBirthday} dagen
                  </p>
                  <p className="text-slate-600 capitalize">
                    Valt op {result.nextBirthdayWeekday}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Maanden', value: result.totalMonths.toLocaleString('nl-NL') },
                { label: 'Weken', value: result.totalWeeks.toLocaleString('nl-NL') },
                { label: 'Dagen', value: result.totalDays.toLocaleString('nl-NL') },
                { label: 'Uren', value: result.totalHours.toLocaleString('nl-NL') },
                { label: 'Minuten', value: result.totalMinutes.toLocaleString('nl-NL') },
                { label: 'Seconden', value: result.totalSeconds.toLocaleString('nl-NL') },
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

      {/* Zo reken je het zelf na */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">Zo reken je het zelf na</h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Stel: je bent geboren op 07-08-1984 en je wilt weten hoe oud je bent op 03-12-2026.
          </p>
          <ol className="list-decimal pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>Je verjaardag (7 augustus) is dit jaar al geweest: 2026 − 1984 = 42 jaar</li>
            <li>Van 7 augustus tot 7 november: 3 maanden</li>
            <li>Van 7 november tot 3 december: 26 dagen (november heeft 30 dagen)</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            <strong>Uitkomst:</strong> 42 jaar, 3 maanden en 26 dagen. Werk je liever niet met kalenders en maandlengtes, dan doet de leeftijdscalculator het in één klik.
          </p>
        </div>
      </section>

      {/* Wanneer krijg je AOW? */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Wanneer krijg je AOW?</h2>
        <p className="text-slate-700 leading-relaxed">
          Dit is waarschijnlijk de leeftijdsvraag met de grootste gevolgen. De AOW-leeftijd hangt sinds een paar jaar af van de levensverwachting en wordt steeds vijf jaar vooraf vastgesteld. Eenmaal vastgesteld, gaat hij niet meer omlaag.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Je bereikt de AOW-leeftijd in
                </th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">AOW-leeftijd</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">2025 t/m 2027</td>
                <td className="py-3 px-4">67 jaar</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">2028 t/m 2031</td>
                <td className="py-3 px-4">67 jaar en 3 maanden</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          <strong>Voorbeeld:</strong> geboren op 15-05-1961. Voor wie geboren is tussen 1 januari en 30 september 1961 geldt een AOW-leeftijd van 67 jaar en 3 maanden. Op 15-05-2028 ben je 67, drie maanden later, op 15-08-2028, bereik je de AOW-leeftijd. Zet die datum als einddatum in de calculator en je ziet precies hoeveel tijd je nog hebt.
        </p>
      </section>

      {/* Vanaf wanneer is je kind leerplichtig? */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Vanaf wanneer is je kind leerplichtig?
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Veel ouders denken dat leerplicht op de vijfde verjaardag begint. Dat klopt net niet. De regels op een rij:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>
            <strong>3 jaar:</strong> je mag je kind aanmelden op een basisschool (doe dit minimaal 10 weken voor de vierde verjaardag)
          </li>
          <li>
            <strong>3 jaar en 10 maanden:</strong> wendagen op school
          </li>
          <li>
            <strong>4 jaar:</strong> je kind mag naar de basisschool, maar is nog niet leerplichtig
          </li>
          <li>
            <strong>Leerplicht:</strong> vanaf de 1e dag van de maand na de vijfde verjaardag
          </li>
        </ul>
        <p className="text-slate-700 leading-relaxed">
          Een kind dat op 18-03-2021 is geboren, mag vanaf 18-03-2025 naar groep 1, wordt op 18-03-2026 vijf en is leerplichtig vanaf 01-04-2026.
        </p>
      </section>

      {/* De gemiddelde leeftijd in Nederland */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          De gemiddelde leeftijd in Nederland: toen en nu
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Nederland is in 75 jaar flink ouder geworden. Volgens het CBS was de gemiddelde inwoner in 1950 nog 30,8 jaar oud. Op 1 januari 2026 is dat 42,9 jaar: 42,2 voor mannen en 43,7 voor vrouwen. De sterkste stijging zat tussen 1970 en 2010, toen de babyboomgeneratie ouder werd en er minder kinderen werden geboren. De laatste jaren gaat het trager, mede doordat er relatief veel jonge mensen naar Nederland verhuizen.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Jaar (1 januari)
                </th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Gemiddelde leeftijd
                </th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {[
                { year: '1950', age: '30,8 jaar' },
                { year: '1970', age: '32,5 jaar' },
                { year: '1990', age: '36,6 jaar' },
                { year: '2010', age: '40,1 jaar' },
                { year: '2026', age: '42,9 jaar' },
              ].map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.age}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Veelgestelde vragen */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Veelgestelde vragen</h2>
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

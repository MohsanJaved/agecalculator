import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_NO = [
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
    return { error: 'Fødselsdatoen kan ikke være etter sammenligningsdatoen.' };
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
  const nextBirthdayWeekday = WEEKDAYS_NO[nextBirthday.getDay()];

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

const IMPORTANT_AGES = [
  { age: '18 år', desc: 'Du blir myndig og kan inngå avtaler på egen hånd.' },
  {
    age: '62 år',
    desc: 'Laveste alder for å ta ut alderspensjon fra folketrygden, helt eller delvis. Jo tidligere du starter, jo lavere blir den årlige pensjonen.',
  },
  { age: '67 år', desc: 'Full uføretrygd går automatisk over til alderspensjon.' },
  {
    age: '72 år',
    desc: 'Den alminnelige aldersgrensen i arbeidslivet. Den ble hevet fra 70 til 72 år fra 1. januar 2026.',
  },
];

const DEMOGRAPHICS = [
  { year: '1971', avg: '35,5 år' },
  { year: '1980', avg: '36,5 år' },
  { year: '1990', avg: '37,7 år' },
  { year: '2000', avg: '38,2 år' },
  { year: '2010', avg: '39,1 år' },
  { year: '2019', avg: '40,3 år' },
  { year: '2020', avg: '40,5 år' },
];

const FAQS = [
  {
    q: 'Kan jeg bruke fødselsnummeret mitt?',
    a: 'Du trenger det ikke. De seks første sifrene i fødselsnummeret er riktignok fødselsdatoen (DDMMÅÅ), men kalkulatoren spør bare etter datoen. Resten av nummeret holder du for deg selv.',
  },
  {
    q: 'Jeg er født 29. februar. Når har jeg bursdag i vanlige år?',
    a: 'Kalkulatoren regner med at du fyller år 1. mars i år som ikke er skuddår. Da blir alderen aldri en dag for tidlig.',
  },
  {
    q: 'Lagres fødselsdatoen min?',
    a: 'Nei. Utregningen skjer i nettleseren din, og datoen blir ikke lagret.',
  },
  {
    q: 'Kan jeg regne ut alderen til noen andre?',
    a: 'Ja – for eksempel når barnet blir 18, eller når mor eller far fyller 62 og kan begynne å vurdere pensjonsuttak.',
  },
];

export default function NorwegianAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1984-07-28');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'Alderskalkulator – regn ut nøyaktig alder i år, måneder og dager | Age Calculator Today';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Hvor gammel er du helt nøyaktig? Skriv inn fødselsdatoen og få alderen i år, måneder og dager – og se når du passerer 18, 62 og 72.'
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
          Alderskalkulator: din alder, regnet ut til dagen
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Oppdatert desember 2026 · gjennomgått av redaksjonen
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Fra 1. januar 2026 kan du stå i jobb til du er 72, ikke lenger bare til 70. Samtidig kan du starte uttaket av alderspensjon allerede som 62-åring. Ti år mellom «tidligst mulig» og «senest påkrevd» – og hvor du selv står i det vinduet, avhenger av én ting: fødselsdatoen din.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Med Age Calculator Today skriver du inn datoen og får svaret med en gang: hvor mange år, måneder og dager du har levd, hvor mange dager det er til neste bursdag, og hvilken dato du passerer en bestemt alder.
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
              Fødselstidspunkt (valgfritt)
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
                  Nøyaktig alder
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} år, {result.months} måneder og {result.days} dager
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Neste bursdag: {result.daysUntilBirthday} dager igjen
                  </p>
                  <p className="text-slate-600">Faller på en {result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Måneder', value: result.totalMonths.toLocaleString('nb-NO') },
                { label: 'Uker', value: result.totalWeeks.toLocaleString('nb-NO') },
                { label: 'Dager', value: result.totalDays.toLocaleString('nb-NO') },
                { label: 'Timer', value: result.totalHours.toLocaleString('nb-NO') },
                { label: 'Minutter', value: result.totalMinutes.toLocaleString('nb-NO') },
                { label: 'Sekunder', value: result.totalSeconds.toLocaleString('nb-NO') },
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

      {/* Slik bruker du kalkulatoren */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">Slik bruker du kalkulatoren</h2>
        <p className="text-slate-700 leading-relaxed">
          Skriv inn fødselsdatoen slik nordmenn flest skriver den, DD.MM.ÅÅÅÅ (for eksempel 28.07.1984). Dagens dato er forhåndsvalgt, men du kan bytte den ut hvis du vil vite alderen på en bestemt dag – for eksempel datoen på en søknad eller en kontrakt.
        </p>
      </section>

      {/* Regnestykket, vist steg for steg */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Regnestykket, vist steg for steg
        </h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Si at Martin er født 28.07.1984, og at vi regner per 03.12.2026.
          </p>
          <ul className="list-disc pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>Hele år: fra 28.07.1984 til 28.07.2026 = 42 år</li>
            <li>Hele måneder: fra 28.07.2026 til 28.11.2026 = 4 måneder</li>
            <li>
              Resten: fra 28.11.2026 til 03.12.2026 = 5 dager (2 dager igjen av november, som har 30 dager, pluss 3 i desember)
            </li>
            <li>Neste bursdag: 28.07.2027, altså 237 dager unna</li>
          </ul>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            Martin er <strong>42 år, 4 måneder og 5 dager</strong>. Rekkefølgen er poenget: først hele år, så hele måneder, og dagene til slutt. Teller du dager først, blir det fort feil rundt månedsskifter, fordi månedene har ulik lengde.
          </p>
        </div>
      </section>

      {/* Fire aldre som betyr noe i Norge */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Fire aldre som betyr noe i Norge
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Alder</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Hva skjer</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {IMPORTANT_AGES.map((row) => (
                <tr key={row.age} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                    {row.age}
                  </td>
                  <td className="py-3 px-4">{row.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Tallene er hentet fra Regjeringens oversikt over viktige pensjonsbegreper.
        </p>
        <p className="text-slate-700 leading-relaxed">
          En ting å merke seg: 62-årsgrensen er ikke hugget i stein. Den nedre grensen skal etter planen øke i takt med den normerte pensjonsalderen, men det er ikke endelig bestemt når endringene får virkning. Er du i 50-årene, lønner det seg derfor å sjekke reglene på nytt når du nærmer deg.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Kalkulatoren gir deg den eksakte datoen. Er du født 10.05.1964, fylte du 62 år 10.05.2026 – og 72 år passerer du 10.05.2036.
        </p>
      </section>

      {/* Nordmenn blir eldre */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Nordmenn blir eldre – slik har gjennomsnittsalderen endret seg
        </h2>
        <p className="text-slate-700 leading-relaxed">
          I 1971 var gjennomsnittsnordmannen 35,5 år gammel. Ved inngangen til 2020 hadde tallet passert 40. På knapt femti år ble hele befolkningen i snitt fem år eldre.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">År</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Gjennomsnittsalder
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
          Kilde: SSB – Befolkningsvekst på 39 400 i 2019 (tall per 1. januar).
        </p>
        <p className="text-slate-700 leading-relaxed">
          Legg merke til tempoet: fra 1990 til 2000 steg snittet med under et halvt år, mens det fra 2010 til 2020 steg med nesten halvannet. Nå er de store etterkrigskullene blitt pensjonister, og de lever lenger enn generasjonene før dem. Det er noe av bakgrunnen for at aldersgrensen i arbeidslivet nå er hevet.
        </p>
      </section>

      {/* Spørsmål folk ofte stiller */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Spørsmål folk ofte stiller</h2>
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

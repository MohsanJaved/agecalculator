import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_FIL = [
  'Linggo',
  'Lunes',
  'Martes',
  'Miyerkules',
  'Huwebes',
  'Biyernes',
  'Sabado',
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
    return { error: 'Hindi puwedeng mas huli ang birthday kaysa sa comparison date.' };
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
  const nextBirthdayWeekday = WEEKDAYS_FIL[nextBirthday.getDay()];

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
  { step: 'Buong taon', range: 'Hun 12, 1998 → Hun 12, 2026', result: '28 taon' },
  { step: 'Buong buwan', range: 'Hun 12, 2026 → Nob 12, 2026', result: '5 buwan' },
  { step: 'Natitirang araw', range: 'Nob 12, 2026 → Dis 3, 2026', result: '21 araw' },
  { step: 'Bago ang susunod na birthday', range: 'Dis 3, 2026 → Hun 12, 2027', result: '191 araw' },
];

const SSS_RETIREMENT = [
  {
    type: 'Optional retirement',
    age: '60',
    condition: 'Hindi na nagtatrabaho o tumigil na sa self-employment',
  },
  {
    type: 'Technical retirement',
    age: '65',
    condition: 'May trabaho man o wala',
  },
];

const DEMOGRAPHICS = [
  { census: '2010', median: '23.3 taon' },
  { census: '2015', median: '24.3 taon' },
  { census: '2020', median: '25.3 taon' },
];

const FAQS = [
  {
    q: 'Kailan ang debut ko?',
    a: 'Sa Pilipinas, tradisyong ipinagdiriwang ang debut ng mga dalaga sa kanilang ika-18 kaarawan. Ilagay ang birthday at makikita mo kung ilang araw na lang bago ang malaking araw – sapat na panahon para sa 18 roses at 18 candles.',
  },
  {
    q: 'Kailan ako puwedeng bumoto?',
    a: 'Sa edad na 18 pataas. Ilagay ang iyong birthday para makita ang eksaktong petsa.',
  },
  {
    q: 'Ipinanganak ako noong Pebrero 29. Kailan ang birthday ko sa karaniwang taon?',
    a: 'Sa mga taong hindi leap year, itinuturing ng calculator na Marso 1 ang iyong kaarawan. Sa ganoon, hindi kailanman nauuna ng isang araw ang pagtaas ng edad mo.',
  },
  {
    q: 'Sine-save ba ninyo ang birthday ko?',
    a: 'Hindi. Sa iyong browser lang nangyayari ang computation, at hindi naiimbak ang petsa.',
  },
];

export default function FilipinoAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1998-06-12');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'Age Calculator – Alamin ang Eksaktong Edad sa Taon, Buwan at Araw | Age Calculator Today';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Ilang taon ka na talaga? Ilagay ang iyong birthday at makikita mo agad ang eksaktong edad mo sa taon, buwan at araw, pati kung ilang araw pa bago ang susunod mong kaarawan.'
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
          Age Calculator: Ilang Taon Ka na, Hanggang sa Araw?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Na-update noong Disyembre 2026 · sinuri ng editorial team
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Kalahati ng mga Pilipino ay wala pang 26 taong gulang. Ayon sa 2020 Census, ang median age ng bansa ay 25.3 taon pa lang – isa sa mga dahilan kung bakit puno ng debut, graduation at kasalan ang kalendaryo ng bawat pamilyang Pinoy. Pero pagdating sa mga papeles – school enrollment, unang trabaho, SSS, senior citizen ID – hindi sapat ang &quot;mga 30 na ako.&quot; Kailangan ang eksaktong edad.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Diyan pumapasok ang Age Calculator Today. Ilagay mo lang ang iyong birthday at makikita mo agad kung ilang taon, buwan at araw ka nang nabubuhay, at ilang araw pa bago ang susunod mong kaarawan.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Birthday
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
              Petsa ng paghahambing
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
              Oras ng kapanganakan (opsyonal)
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
                  Eksaktong edad
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} taon, {result.months} buwan at {result.days} araw
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Susunod na birthday: {result.daysUntilBirthday} araw na lang
                  </p>
                  <p className="text-slate-600">Tatama sa araw ng {result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Buwan', value: result.totalMonths.toLocaleString('en-PH') },
                { label: 'Linggo', value: result.totalWeeks.toLocaleString('en-PH') },
                { label: 'Araw', value: result.totalDays.toLocaleString('en-PH') },
                { label: 'Oras', value: result.totalHours.toLocaleString('en-PH') },
                { label: 'Minuto', value: result.totalMinutes.toLocaleString('en-PH') },
                { label: 'Segundo', value: result.totalSeconds.toLocaleString('en-PH') },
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

      {/* Halimbawa: Ipinanganak noong Araw ng Kalayaan */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Halimbawa: Ipinanganak noong Araw ng Kalayaan
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Si Joy ay ipinanganak noong Hunyo 12, 1998 – eksaktong 100 taon matapos ang proklamasyon ng kalayaan sa Kawit. Ilang taon na siya sa Disyembre 3, 2026?
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Hakbang</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Mula → Hanggang
                </th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Resulta</th>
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
          Kaya si Joy ay <strong>28 taon, 5 buwan at 21 araw</strong> na. Saan galing ang 21 araw? May 30 araw ang Nobyembre, kaya 18 araw ang natitira mula Nob 12, at dagdag pa ang 3 araw ng Disyembre.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Laging pareho ang pagkakasunod: buong taon muna, sunod ang buong buwan, at huli ang mga araw. Kapag araw ang inuna mo, madaling magkamali sa pagpapalit ng buwan dahil hindi pare-pareho ang haba ng mga buwan.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Isang paalala sa format:</strong> Sa Pilipinas, madalas isulat ang petsa bilang MM/DD/YYYY (halimbawa, 06/12/1998). Ibig sabihin, ang 06/12 ay Hunyo 12, hindi Disyembre 6. Siguraduhing tama ang pagkakalagay mo ng buwan at araw bago mag-compute. Naka-set na ang petsa ngayong araw, pero puwede mo itong palitan kung gusto mong malaman ang edad mo sa isang partikular na petsa.
        </p>
      </section>

      {/* Edad 60 at 65: Kailan ka puwedeng mag-retire sa SSS? */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Edad 60 at 65: Kailan ka puwedeng mag-retire sa SSS?
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Dalawa ang mahalagang edad sa SSS retirement benefit:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Uri ng retirement
                </th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Edad</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Kondisyon</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {SSS_RETIREMENT.map((row) => (
                <tr key={row.type} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.type}</td>
                  <td className="py-3 px-4">{row.age}</td>
                  <td className="py-3 px-4">{row.condition}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Pero hindi lang edad ang tinitingnan. Para makakuha ng buwanang pension, kailangang may hindi bababa sa 120 monthly contributions bago ang semester ng retirement. Kung kulang sa 120, lump sum ang matatanggap mo sa halip na pension. Ang detalye ay nasa opisyal na pahina ng SSS Retirement Benefit.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Isa pang dapat tandaan: kung nag-optional retirement ka sa 60 at bumalik sa trabaho bago mag-65, maaaring masuspinde ang iyong pension hanggang muling tumigil sa trabaho o umabot ng 65.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Halimbawa:</strong> Ang ipinanganak noong Marso 25, 1966 ay umabot ng 60 noong Marso 25, 2026 at aabot ng 65 sa Marso 25, 2031. Gamit ang calculator, makikita mo kung ilang araw pa bago ang bawat petsang iyon. Sa edad 60 din nagiging senior citizen ang isang Pilipino, kaya mahalagang petsa ito para sa senior citizen ID.
        </p>
      </section>

      {/* Gaano na katanda ang Pilipinas? */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Gaano na katanda ang Pilipinas? Noon at ngayon
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Bata pa ang Pilipinas kumpara sa maraming bansa, pero unti-unti na itong tumatanda. Sa bawat census, tumataas ang median age – ang edad na naghahati sa populasyon sa dalawang magkasinlaking grupo.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Census</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Median age</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.census} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.census}</td>
                  <td className="py-3 px-4">{row.median}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Pinagmulan: PSA – Age and Sex Distribution in the Philippine Population (2020 CPH)
        </p>
        <p className="text-slate-700 leading-relaxed">
          Isang taon ang idinagdag sa median age kada limang taon mula 2010. Sa 2020 Census, umabot sa 109,035,343 ang kabuuang populasyon ng bansa. Kahit tumatanda na ang populasyon, nananatiling kalahati ng mga Pilipino ang wala pang 26 taong gulang – kaya ang Pilipinas ay isa pa ring bansa ng kabataan.
        </p>
      </section>

      {/* Mga madalas itanong */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Mga madalas itanong</h2>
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

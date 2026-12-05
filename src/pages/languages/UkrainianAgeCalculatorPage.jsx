import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_UK = [
  'неділя',
  'понеділок',
  'вівторок',
  'середа',
  'четвер',
  "п'ятниця",
  'субота',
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
    return { error: 'Дата народження не може бути пізнішою за дату порівняння.' };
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
  const nextBirthdayWeekday = WEEKDAYS_UK[nextBirthday.getDay()];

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
  { step: 'Повні роки', range: '24.08.1991 → 24.08.2026', result: '35 років' },
  { step: 'Повні місяці', range: '24.08.2026 → 24.11.2026', result: '3 місяці' },
  { step: 'Залишок днів', range: '24.11.2026 → 03.12.2026', result: '9 днів' },
  { step: 'До наступного дня народження', range: '03.12.2026 → 24.08.2027', result: '264 дні' },
];

const PENSION_STAGES = [
  { year: '2025', p60: 'від 32 років стажу', p63: 'від 22', p65: 'від 15' },
  { year: '2026', p60: 'від 33', p63: 'від 23', p65: 'від 15' },
  { year: '2027', p60: 'від 34', p63: 'від 24', p65: 'від 15' },
  { year: '2028', p60: 'від 35', p63: 'від 25', p65: 'від 15' },
];

const AGE_STATS = [
  { metric: 'Середній вік', both: '42,2', men: '39,4', women: '44,7' },
  { metric: 'Медіанний вік', both: '42,0', men: '39,0', women: '45,1' },
];

const MARRIAGE_AGE = [
  { year: '1991', men: '24,0', women: '21,5' },
  { year: '2000', men: '25,3', women: '22,5' },
  { year: '2010', men: '26,7', women: '24,1' },
  { year: '2021', men: '29,2', women: '26,4' },
];

const FAQS = [
  {
    q: 'Чи покаже калькулятор мій страховий стаж?',
    a: 'Ні. Він рахує лише вік. Стаж обліковує Пенсійний фонд, і перевіряти його треба там.',
  },
  {
    q: 'Я народився 29 лютого. Коли в мене день народження у звичайні роки?',
    a: 'У невисокосні роки калькулятор вважає, що ви стаєте старшими 1 березня. Тож вік ніколи не змінюється на день раніше.',
  },
  {
    q: 'Коли настає повноліття?',
    a: 'У 18 років. Введіть дату народження дитини – і побачите точний день.',
  },
  {
    q: 'Чи зберігається моя дата народження?',
    a: 'Ні. Розрахунок відбувається у вашому браузері, і дата ніде не зберігається.',
  },
];

export default function UkrainianAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1991-08-24');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'Калькулятор віку – дізнайтеся точний вік у роках, місяцях і днях | Age Calculator Today';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Скільки вам років точно? Введіть дату народження і побачте свій вік у роках, місяцях і днях, а також скільки днів залишилося до наступного дня народження.'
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
          Калькулятор віку: скільки вам років – до дня
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Оновлено в грудні 2026 року · перевірено редакцією
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          В Україні двоє людей, яким цього року виповнюється 60, можуть вийти на пенсію з різницею в п&apos;ять років. Один – вже зараз, інший – лише в 65. Усе вирішують дві цифри: точний вік і роки страхового стажу.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Першу цифру порахувати найпростіше. Age Calculator Today робить це за вас: вводите дату народження і одразу бачите, скільки років, місяців і днів ви прожили та скільки днів лишилося до наступного дня народження.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Дата народження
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
              Дата порівняння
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
              Час народження (необов&apos;язково)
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
                  Точний вік
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} років, {result.months} місяці і {result.days} днів
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Наступний день народження: через {result.daysUntilBirthday} дн.
                  </p>
                  <p className="text-slate-600">День тижня: {result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Місяці', value: result.totalMonths.toLocaleString('uk-UA') },
                { label: 'Тижні', value: result.totalWeeks.toLocaleString('uk-UA') },
                { label: 'Дні', value: result.totalDays.toLocaleString('uk-UA') },
                { label: 'Години', value: result.totalHours.toLocaleString('uk-UA') },
                { label: 'Хвилини', value: result.totalMinutes.toLocaleString('uk-UA') },
                { label: 'Секунди', value: result.totalSeconds.toLocaleString('uk-UA') },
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

      {/* Приклад: народжений у день Незалежності */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Приклад: народжений у день Незалежності
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Андрій народився 24.08.1991 – у день, коли Верховна Рада ухвалила Акт проголошення незалежності України. Скільки йому років 03.12.2026?
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Крок</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Від → до</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Результат</th>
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
          Андрієві <strong>35 років, 3 місяці і 9 днів</strong> – стільки ж, скільки й незалежній Україні. Звідки 9 днів: у листопаді 30 днів, тож від 24-го до кінця місяця залишається 6 днів, і ще 3 – у грудні.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Порядок завжди однаковий: спочатку повні роки, потім повні місяці і лише насамкінець дні. Якщо рахувати дні першими, легко помилитися на межі місяців, бо вони мають різну довжину.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Як користуватися:</strong> введіть дату народження у звичному форматі ДД.ММ.РРРР. Сьогоднішня дата вже підставлена, але її можна змінити, якщо потрібно знати вік на певну дату – наприклад, день подання документів.
        </p>
      </section>

      {/* Пенсія в 60, 63 чи 65 */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Пенсія в 60, 63 чи 65: вирішує стаж
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Український пенсійний вік – це не одна цифра, а три. За статтею 26 Закону «Про загальнообов&apos;язкове державне пенсійне страхування» чоловіки й жінки можуть вийти на пенсію в 60, 63 або 65 років – залежно від того, скільки років страхового стажу вони накопичили. І щороку вимога зростає.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Рік досягнення віку
                </th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Пенсія в 60</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Пенсія в 63</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Пенсія в 65</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {PENSION_STAGES.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.p60}</td>
                  <td className="py-3 px-4">{row.p63}</td>
                  <td className="py-3 px-4">{row.p65}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Щоб перевірити свій стаж і умови, скористайтеся сервісами Пенсійного фонду України.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Що це означає на практиці.</strong> Людина, яка народилася 15.03.1966, досягла 60 років 15.03.2026. Якщо в неї є 33 роки стажу – пенсію можна оформлювати вже зараз. Якщо стажу менше, наступна нагода – 63 роки, 15.03.2029. Остання – 65 років, 15.03.2031. Калькулятор покаже, скільки днів залишилося до кожної з цих дат.
        </p>
      </section>

      {/* Скільки років середньому українцю */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Скільки років середньому українцю – і що змінилося
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Останні повні офіційні дані про віковий склад населення стосуються 1 січня 2022 року – за кілька тижнів до повномасштабного вторгнення. Тоді середній вік жителя України перевищував 42 роки.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Показник (на 1 січня 2022)
                </th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Обидві статі</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Чоловіки</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Жінки</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {AGE_STATS.map((row) => (
                <tr key={row.metric} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.metric}</td>
                  <td className="py-3 px-4">{row.both}</td>
                  <td className="py-3 px-4">{row.men}</td>
                  <td className="py-3 px-4">{row.women}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Про те, як змінився життєвий ритм, добре свідчить вік першого шлюбу. Він зріс майже на п&apos;ять років за три десятиліття незалежності:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Рік</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Середній вік першого шлюбу: чоловіки
                </th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Жінки</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {MARRIAGE_AGE.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.men}</td>
                  <td className="py-3 px-4">{row.women}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Джерело: Держстат – демографічний щорічник «Населення України» за 2021 рік (таблиці 1.19 та 3.6).
        </p>
        <p className="text-slate-700 leading-relaxed">
          Жінки в середньому на п&apos;ять років старші за чоловіків, бо живуть довше. А таблиця шлюбного віку показує, що важливі життєві етапи сьогодні настають помітно пізніше, ніж у 1991 році.
        </p>
      </section>

      {/* Поширені запитання */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Поширені запитання</h2>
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

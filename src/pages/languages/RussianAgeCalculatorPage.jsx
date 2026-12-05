import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_RU = [
  'воскресенье',
  'понедельник',
  'вторник',
  'среда',
  'четверг',
  'пятница',
  'суббота',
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
    return { error: 'Дата рождения не может быть позже даты расчёта.' };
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
  const nextBirthdayWeekday = WEEKDAYS_RU[nextBirthday.getDay()];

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
    q: 'В каком формате вводить дату?',
    a: 'ДД.ММ.ГГГГ, как в паспорте. 05.04.1995 — это 5 апреля, а не 4 мая.',
  },
  {
    q: 'Сколько дней я прожил?',
    a: 'Калькулятор покажет это число вместе с возрастом. Рубеж в 10 000 дней приходится примерно на 27 лет и 4 месяца.',
  },
  {
    q: 'Я родился 29 февраля. Как считается мой возраст?',
    a: 'В невисокосные годы день рождения обычно отмечают 28 февраля или 1 марта. Калькулятор корректно считает возраст в любом году.',
  },
  {
    q: 'Сохраняются ли мои данные?',
    a: 'Нет. Расчёт происходит на вашем устройстве, дата рождения не передаётся и не сохраняется.',
  },
];

export default function RussianAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('2020-02-20');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Калькулятор возраста: сколько мне лет точно?';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Рассчитайте точный возраст по дате рождения (ДД.ММ.ГГГГ) в годах, месяцах и днях. Проверьте возраст для школы на 1 сентября и сроки замены паспорта.'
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
          Калькулятор возраста: сколько мне лет точно?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Обновлено в декабре 2026 года · Проверено редакцией Age Calculator Today
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Введите дату рождения в формате ДД.ММ.ГГГГ — калькулятор покажет точный возраст в годах, месяцах и днях, а также сколько дней вы прожили и сколько осталось до следующего дня рождения. Вместо сегодняшнего числа можно поставить любую другую дату — и узнать возраст на 1 сентября, на день подачи документов или на любой день в будущем. Расчёт идёт прямо в браузере, дата рождения никуда не отправляется.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Дата рождения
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
              Дата расчёта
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
              Время рождения (необязательно)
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
                  Точный возраст
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} лет, {result.months} мес. и {result.days} дн.
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Следующий день рождения: через {result.daysUntilBirthday} дн.
                  </p>
                  <p className="text-slate-600 capitalize">
                    День недели: {result.nextBirthdayWeekday}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Месяцы', value: result.totalMonths.toLocaleString('ru-RU') },
                { label: 'Недели', value: result.totalWeeks.toLocaleString('ru-RU') },
                { label: 'Дни', value: result.totalDays.toLocaleString('ru-RU') },
                { label: 'Часы', value: result.totalHours.toLocaleString('ru-RU') },
                { label: 'Минуты', value: result.totalMinutes.toLocaleString('ru-RU') },
                { label: 'Секунды', value: result.totalSeconds.toLocaleString('ru-RU') },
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

      {/* В первый класс */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          В первый класс: хватает ли ребёнку 6 лет и 6 месяцев?
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Этот вопрос каждую весну задают тысячи родителей. По части 1 статьи 67 закона «Об образовании» начальная школа начинается с 6 лет и 6 месяцев (если нет противопоказаний по здоровью), но не позже 8 лет. Раньше или позже ребёнка могут принять только с разрешения учредителя школы.
        </p>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Считают возраст на 1 сентября. Пример: ребёнок родился 20.02.2020, проверяем на 01.09.2026.
          </p>
          <ul className="list-disc pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>Дни: 1 − 20 не вычесть. Занимаем месяц — 31 день августа: 32 − 20 = 12 дней.</li>
            <li>Месяцы: сентябрь превращается в август (8); 8 − 2 = 6 месяцев.</li>
            <li>Годы: 2026 − 2020 = 6 лет.</li>
          </ul>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            <strong>Итог:</strong> 6 лет, 6 месяцев и 12 дней — возраст подходит. Чтобы не считать вручную, поставьте в калькуляторе возраста дату рождения ребёнка и 1 сентября нужного года — он учтёт длину каждого месяца и високосные годы.
          </p>
        </div>
      </section>

      {/* Паспорт в 14, 20 и 45 лет */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">Паспорт в 14, 20 и 45 лет</h2>
        <p className="text-slate-700 leading-relaxed">
          Первый паспорт гражданина РФ получают в 14 лет, а в 20 и 45 лет его нужно заменить. На подачу заявления отводится 90 дней после дня рождения, заранее поменять документ нельзя. Если пропустить этот срок, паспорт считается недействительным.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Подсказка:</strong> чтобы не пропустить крайний срок, отметьте в календаре дату своего 20-летия или 45-летия и подайте заявление через Госуслуги, МФЦ или отдел МВД в первые недели после неё, не дожидаясь конца трёхмесячного срока.
        </p>
      </section>

      {/* Когда возраст считается наступившим */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Когда возраст считается наступившим
        </h2>
        <p className="text-slate-700 leading-relaxed">
          В быту всё просто: в день рождения вам исполняется новое число лет. Но в уголовном праве есть тонкость. По разъяснению Пленума Верховного Суда РФ от 01.02.2011 № 1 (п. 5), возраст, с которого наступает уголовная ответственность, считается достигнутым не в день рождения, а после него — с ноля часов следующих суток.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Для паспорта, школы и большинства бытовых ситуаций калькулятор считает привычным образом: новый год жизни начинается в день рождения.
        </p>
      </section>

      {/* Средний возраст россиян */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Средний возраст россиян: как он менялся
        </h2>
        <p className="text-slate-700 leading-relaxed">
          По данным Росстата, в 2024 году средний возраст жителя России составил 41 год: у мужчин — 38 лет, у женщин — 43 года. Разница между полами заметная и объясняется прежде всего тем, что женщины в России в среднем живут дольше. Для сравнения: по переписи 2002 года средний возраст был 37,7 года, по переписи 2010 года — 39 лет. За два десятилетия страна «постарела» больше чем на три года: малочисленные поколения 1990-х входят во взрослую жизнь, а доля людей старшего возраста растёт.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Год</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Средний возраст</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">2002 (перепись)</td>
                <td className="py-3 px-4">37,7 года</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">2010 (перепись)</td>
                <td className="py-3 px-4">39,0 года</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">2024</td>
                <td className="py-3 px-4">41 год</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Источник: «Российская газета» — итоги переписи 2010 года · Москва 24 — данные Росстата за 2024 год
        </p>
      </section>

      {/* Вопросы и ответы */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Вопросы и ответы</h2>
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

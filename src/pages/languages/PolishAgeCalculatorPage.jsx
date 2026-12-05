import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_PL = [
  'niedziela',
  'poniedziałek',
  'wtorek',
  'środa',
  'czwartek',
  'piątek',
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
    return { error: 'Data urodzenia nie może być późniejsza niż data końcowa.' };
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
  const nextBirthdayWeekday = WEEKDAYS_PL[nextBirthday.getDay()];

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

const DEMOGRAPHICS = [
  { year: '1990', median: '32,3', men: '30,9', women: '33,7' },
  { year: '2000', median: '35,4', men: '33,4', women: '37,4' },
  { year: '2010', median: '38,0', men: '36,3', women: '39,9' },
  { year: '2020', median: '41,6', men: '40,0', women: '43,2' },
  { year: '2025', median: '43,8', men: '42,3', women: '45,4' },
];

const FAQS = [
  {
    q: 'Czy z numeru PESEL można odczytać datę urodzenia?',
    a: 'Tak. Pierwsze sześć cyfr to rok, miesiąc i dzień urodzenia. U osób urodzonych w latach 2000–2099 do numeru miesiąca dodaje się 20, więc PESEL zaczynający się od 052103… oznacza 3 stycznia 2005 roku.',
  },
  {
    q: 'Urodziłem się 29 lutego. Jak liczy się mój wiek?',
    a: 'W latach nieprzestępnych większość osób świętuje 28 lutego lub 1 marca. Kalkulator poprawnie liczy wiek w każdym roku, przestępnym czy nie.',
  },
  {
    q: 'Czy moje dane są zapisywane?',
    a: 'Nie. Obliczenia wykonuje Twoja przeglądarka, a data urodzenia nie jest nigdzie wysyłana ani przechowywana.',
  },
];

export default function PolishAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1979-06-23');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Kalkulator wieku – oblicz wiek co do dnia z daty urodzenia';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Oblicz dokładny wiek w latach, miesiącach i dniach. Sprawdź, kiedy dziecko idzie do pierwszej klasy i ile zostało Ci do emerytury (60/65 lat).'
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
          Kalkulator wieku: ile dokładnie masz lat?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Aktualizacja: grudzień 2026 · Sprawdzone przez redakcję Age Calculator Today
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Ile masz lat? Łatwe. Ile dni zostało Ci do emerytury? Czy Twoje dziecko we wrześniu musi już iść do pierwszej klasy, czy jeszcze może zostać w zerówce? Tu już większość z nas sięga po kalendarz i zaczyna liczyć na palcach.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Wpisz datę urodzenia (DD.MM.RRRR), a kalkulator pokaże Twój wiek w latach, miesiącach i dniach, łączną liczbę przeżytych dni i czas do najbliższych urodzin. Datę końcową możesz zmienić na dowolną – np. 1 września albo dzień przejścia na emeryturę. Obliczenia odbywają się w Twojej przeglądarce, a data urodzenia nigdzie nie jest zapisywana.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Data urodzenia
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
              Data końcowa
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
              Godzina urodzenia (opcjonalnie)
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
                  Dokładny wiek
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} lat, {result.months} mies. i {result.days} dni
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Najbliższe urodziny: za {result.daysUntilBirthday} dni
                  </p>
                  <p className="text-slate-600 capitalize">
                    Wypadają w {result.nextBirthdayWeekday}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Miesiące', value: result.totalMonths.toLocaleString('pl-PL') },
                { label: 'Tygodnie', value: result.totalWeeks.toLocaleString('pl-PL') },
                { label: 'Dni', value: result.totalDays.toLocaleString('pl-PL') },
                { label: 'Godziny', value: result.totalHours.toLocaleString('pl-PL') },
                { label: 'Minuty', value: result.totalMinutes.toLocaleString('pl-PL') },
                { label: 'Sekundy', value: result.totalSeconds.toLocaleString('pl-PL') },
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

      {/* Przykład: jak policzyć wiek ręcznie */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Przykład: jak policzyć wiek ręcznie
        </h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Urodziłeś się 23.06.1979, a chcesz znać swój wiek na 03.12.2026.
          </p>
          <ol className="list-decimal pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>Tegoroczne urodziny (23 czerwca) już minęły: 2026 − 1979 = 47 lat</li>
            <li>Od 23 czerwca do 23 listopada: 5 miesięcy</li>
            <li>Od 23 listopada do 3 grudnia: 10 dni (listopad ma 30 dni)</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            <strong>Wynik:</strong> 47 lat, 5 miesięcy i 10 dni. Jeśli nie chcesz pamiętać, który miesiąc ma 30, a który 31 dni, kalkulator wieku zrobi to za Ciebie.
          </p>
        </div>
      </section>

      {/* Pierwsza klasa */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Pierwsza klasa: liczy się rok urodzenia, nie urodziny
        </h2>
        <p className="text-slate-700 leading-relaxed">
          To częsta pułapka. Według Prawa oświatowego obowiązek szkolny zaczyna się z początkiem roku szkolnego w roku kalendarzowym, w którym dziecko kończy 7 lat. Nie ma znaczenia, czy urodziny wypadają w styczniu, czy w grudniu.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Dziecko urodzone 14.11.2019 kończy 7 lat w 2026 roku, więc do pierwszej klasy idzie 1 września 2026 – choć tego dnia ma dopiero 6 lat, 9 miesięcy i 18 dni. Na wniosek rodziców naukę może rozpocząć także sześciolatek, a w uzasadnionych przypadkach obowiązek szkolny można odroczyć o rok. Rok wcześniej, w roku kalendarzowym, w którym dziecko kończy 6 lat, obowiązkowe jest roczne przygotowanie przedszkolne, czyli „zerówka”.
        </p>
      </section>

      {/* Ile zostało do emerytury? */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Ile zostało do emerytury?</h2>
        <p className="text-slate-700 leading-relaxed">
          Powszechny wiek emerytalny w Polsce to 60 lat dla kobiet i 65 lat dla mężczyzn. Wystarczy dodać te lata do daty urodzenia:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Data urodzenia</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Płeć</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Wiek emerytalny</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Osiągnięty</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">08.03.1967</td>
                <td className="py-3 px-4">kobieta</td>
                <td className="py-3 px-4">60 lat</td>
                <td className="py-3 px-4">08.03.2027</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">30.09.1962</td>
                <td className="py-3 px-4">mężczyzna</td>
                <td className="py-3 px-4">65 lat</td>
                <td className="py-3 px-4">30.09.2027</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Ustaw tę datę jako datę końcową w kalkulatorze, a zobaczysz, ile lat, miesięcy i dni dzieli Cię od emerytury. Pamiętaj, że sam wiek to nie wszystko: o wysokości świadczenia decyduje też staż i zgromadzony kapitał w ZUS.
        </p>
      </section>

      {/* Mediana wieku w Polsce */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Mediana wieku w Polsce: kiedyś i dziś
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Polska starzeje się szybciej niż wiele krajów Europy. Według GUS w 1990 roku połowa mieszkańców miała mniej niż 32,3 roku. W 2025 roku mediana wieku wynosiła już 43,8 roku – 42,3 dla mężczyzn i 45,4 dla kobiet. To ponad jedenaście lat w ciągu jednego pokolenia. Złożyło się na to kilka rzeczy naraz: coraz mniej urodzeń, coraz dłuższe życie i wchodzenie w wiek emerytalny licznych roczników powojennego wyżu demograficznego. Mieszkańcy wsi są przy tym wyraźnie młodsi niż mieszkańcy miast.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Rok</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Mediana wieku</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Mężczyźni</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Kobiety</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.median}</td>
                  <td className="py-3 px-4">{row.men}</td>
                  <td className="py-3 px-4">{row.women}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Najczęstsze pytania */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Najczęstsze pytania</h2>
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

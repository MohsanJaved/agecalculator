import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_DE = [
  'Sonntag',
  'Montag',
  'Dienstag',
  'Mittwoch',
  'Donnerstag',
  'Freitag',
  'Samstag',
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
    return { error: 'Das Geburtsdatum darf nicht nach dem Stichtag liegen.' };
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
  const nextBirthdayWeekday = WEEKDAYS_DE[nextBirthday.getDay()];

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

const LEGAL_LIMITS = [
  { age: '14 Jahre', rule: 'Religionsmündig; ab jetzt strafmündig', law: '§ 5 KErzG; § 19 StGB' },
  { age: '16 Jahre', rule: 'Wahlrecht bei der Europawahl', law: '§ 6 EuWG' },
  { age: '17 Jahre', rule: 'Autofahren mit Begleitung (BF17)', law: '§ 48a FeV' },
  { age: '18 Jahre', rule: 'Volljährigkeit; Wahlrecht bei der Bundestagswahl', law: '§ 2 BGB; Art. 38 GG' },
  { age: '67 Jahre', rule: 'Regelaltersgrenze für die Rente (Jahrgänge ab 1964)', law: '§ 235 SGB VI' },
];

const FAQS = [
  {
    q: 'Wie alt bin ich in Tagen?',
    a: 'Die Zahl der Lebenstage erscheint direkt neben Ihrem Alter. Mit 25 Jahren haben Sie zum Beispiel schon gut 9.100 Tage hinter sich – der 10.000. Tag folgt mit etwa 27 Jahren und 4 Monaten.',
  },
  {
    q: 'Wie berechne ich das Alter meines Kindes zum Einschulungsstichtag?',
    a: 'Geben Sie das Geburtsdatum des Kindes ein und wählen Sie den Stichtag Ihres Bundeslandes als Vergleichsdatum. Die Stichtage sind je nach Bundesland unterschiedlich – prüfen Sie sie beim Schulamt oder Kultusministerium.',
  },
  {
    q: 'Welches Datumsformat verwende ich?',
    a: 'TT.MM.JJJJ, also Tag.Monat.Jahr. Der 05.04.1995 ist der 5. April, nicht der 4. Mai.',
  },
  {
    q: 'Werden meine Daten gespeichert?',
    a: 'Nein. Die Berechnung erfolgt in Ihrem Browser, Ihr Geburtsdatum verlässt Ihr Gerät nicht.',
  },
];

export default function GermanAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('2001-11-07');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Alter berechnen: Wie alt bin ich genau? | Altersrechner';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Berechnen Sie Ihr genaues Alter in Jahren, Monaten und Tagen (TT.MM.JJJJ) – an jedem Stichtag, mit Lebenstagen und der BGB-Regel für den 29. Februar.'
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
          Alter berechnen: Wie alt bin ich genau?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Aktualisiert im Dezember 2026 · Geprüft von der Redaktion von Age Calculator Today
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Geben Sie Ihr Geburtsdatum im Format TT.MM.JJJJ ein – der Altersrechner zeigt sofort Ihr genaues Alter in Jahren, Monaten und Tagen. Dazu kommen Ihr Alter in Wochen, Tagen und Stunden sowie die Tage bis zum nächsten Geburtstag. Die Berechnung läuft vollständig in Ihrem Browser, Ihr Geburtsdatum wird nicht an einen Server übertragen.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Geburtsdatum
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
              Stichtag / Vergleichsdatum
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
              Geburtszeit (optional)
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
                  Genaues Alter
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} Jahre, {result.months} Monate und {result.days} Tage
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Nächster Geburtstag: in {result.daysUntilBirthday} Tagen
                  </p>
                  <p className="text-slate-600">
                    Fällt auf einen {result.nextBirthdayWeekday}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Monate', value: result.totalMonths.toLocaleString('de-DE') },
                { label: 'Wochen', value: result.totalWeeks.toLocaleString('de-DE') },
                { label: 'Tage', value: result.totalDays.toLocaleString('de-DE') },
                { label: 'Stunden', value: result.totalHours.toLocaleString('de-DE') },
                { label: 'Minuten', value: result.totalMinutes.toLocaleString('de-DE') },
                { label: 'Sekunden', value: result.totalSeconds.toLocaleString('de-DE') },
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

      {/* Ihr Alter – so genau, wie Sie es brauchen */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Ihr Alter – so genau, wie Sie es brauchen
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Für Formulare, Bewerbungen oder die Anmeldung zur Schule reicht „Jahrgang 1990“ oft nicht. Gefragt ist das Alter an einem bestimmten Stichtag. Ersetzen Sie dazu das heutige Datum durch den gewünschten Tag – etwa den Bewerbungsschluss oder den Einschulungsstichtag. So sehen Sie auch, wie alt Sie an einem Datum in der Vergangenheit waren oder in Zukunft sein werden.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Wenn Sie die Geburtszeit kennen, rechnet der Altersrechner sogar auf die Minute genau.
        </p>
      </section>

      {/* Der Rechenweg Schritt für Schritt */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Der Rechenweg Schritt für Schritt
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Nur das Geburtsjahr abzuziehen, führt vor dem Geburtstag zu einem falschen Ergebnis. Rechnen Sie wie bei einer schriftlichen Subtraktion – Tage, Monate, Jahre:
        </p>
        <ol className="list-decimal pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>Stichtag oben, Geburtsdatum darunter, beides als TT.MM.JJJJ.</li>
          <li>
            Tage abziehen. Reicht es nicht, leihen Sie sich einen Monat: Tage des Vormonats addieren, beim Monat 1 abziehen.
          </li>
          <li>
            Monate abziehen. Reicht es nicht, 12 Monate addieren und beim Jahr 1 abziehen.
          </li>
          <li>Jahre abziehen.</li>
        </ol>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Beispiel: Geburtsdatum 07.11.2001, Stichtag 03.12.2026.
          </p>
          <ul className="list-disc pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>Tage: 3 − 7 geht nicht. Wir leihen die 30 Tage des Novembers: 33 − 7 = 26 Tage.</li>
            <li>Monate: Aus Dezember wird 11; 11 − 11 = 0 Monate.</li>
            <li>Jahre: 2026 − 2001 = 25 Jahre.</li>
          </ul>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            <strong>Ergebnis:</strong> 25 Jahre, 0 Monate und 26 Tage. Der Rechner berücksichtigt dabei automatisch die unterschiedlichen Monatslängen und Schaltjahre.
          </p>
        </div>
      </section>

      {/* Ab wann ist man rechtlich ein Jahr älter? */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Ab wann ist man rechtlich ein Jahr älter?
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Im Alltag zählt der Geburtstag – das deutsche Recht ist hier genauer. Nach § 187 Abs. 2 BGB wird der Tag der Geburt bei der Berechnung des Lebensalters mitgezählt. Ein Lebensjahr endet deshalb nach § 188 Abs. 2 BGB mit Ablauf des Tages vor dem Geburtstag. Wer am 10.06.2008 geboren ist, ist also ab 0:00 Uhr am 10.06.2026 volljährig.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Sonderfall 29. Februar:</strong> In Jahren ohne Schalttag fehlt dieses Datum. Für diesen Fall bestimmt § 188 Abs. 3 BGB, dass die Frist mit Ablauf des letzten Tages des Monats endet. Für „Schalttagskinder“ beginnt das neue Lebensjahr rechtlich also mit Ablauf des 28. Februar.
        </p>
      </section>

      {/* Wichtige Altersgrenzen in Deutschland */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Wichtige Altersgrenzen in Deutschland
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Alter</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Was gilt</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Rechtsgrundlage</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {LEGAL_LIMITS.map((row) => (
                <tr key={row.age} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.age}</td>
                  <td className="py-3 px-4">{row.rule}</td>
                  <td className="py-3 px-4 text-slate-600">{row.law}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Für ältere Jahrgänge steigt die Regelaltersgrenze stufenweise von 65 auf 67. In Österreich und der Schweiz gelten zum Teil andere Altersgrenzen.
        </p>
      </section>

      {/* Durchschnittsalter in Deutschland */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Durchschnittsalter in Deutschland: früher und heute
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Der „Durchschnittsmensch" in Deutschland war Ende 2025 laut Statistischem Bundesamt 45,0 Jahre alt – Frauen im Schnitt 46,3, Männer 43,6 Jahre. Kurz nach der Wiedervereinigung lag der Wert noch bei 39,3 Jahren. Das am häufigsten vorkommende Alter ist inzwischen 61: Die geburtenstarken Jahrgänge der Babyboomer stehen kurz vor dem Rentenalter, während seit Jahrzehnten weniger Kinder nachkommen. Regional sind die Unterschiede deutlich – in Sachsen-Anhalt liegt das Durchschnittsalter bei 48,3 Jahren.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Jahr</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Durchschnittsalter</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">1990</td>
                <td className="py-3 px-4">39,3 Jahre</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">2010</td>
                <td className="py-3 px-4">43,7 Jahre</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">2025</td>
                <td className="py-3 px-4">45,0 Jahre</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Quelle: Destatis – Der Durchschnittsmensch in Deutschland · Statistisches Bundesamt (Werte 1990/2010)
        </p>
      </section>

      {/* Häufige Fragen */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Häufige Fragen</h2>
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

import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_IT = [
  'domenica',
  'lunedì',
  'martedì',
  'mercoledì',
  'giovedì',
  'venerdì',
  'sabato',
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
    return { error: 'La data di nascita non può essere successiva alla data di confronto.' };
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
  const nextBirthdayWeekday = WEEKDAYS_IT[nextBirthday.getDay()];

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
    q: 'In che formato inserisco la data?',
    a: 'GG/MM/AAAA, come sui documenti italiani. Il 05/04/1995 è quindi il 5 aprile, non il 4 maggio.',
  },
  {
    q: 'A che età si diventa maggiorenni?',
    a: 'A 18 anni compiuti, secondo l’articolo 2 del Codice civile. Il calcolatore ti dice il giorno esatto: chi è nato il 10/06/2008 diventa maggiorenne il 10/06/2026.',
  },
  {
    q: 'Sono nato il 29 febbraio: come si calcola la mia età?',
    a: 'Negli anni non bisestili molti festeggiano il 28 febbraio o il 1° marzo. Il calcolatore conta comunque la tua età in modo corretto in qualsiasi anno.',
  },
  {
    q: 'I miei dati vengono salvati?',
    a: 'No. Tutto viene calcolato sul tuo dispositivo e la data di nascita non viene né trasmessa né memorizzata.',
  },
];

export default function ItalianAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1960-10-27');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Calcolo età esatta: quanti anni ho oggi?';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        "Calcola l'età esatta in anni, mesi e giorni dalla data di nascita (GG/MM/AAAA): leggi la data nel codice fiscale e verifica l'età per l'iscrizione a scuola."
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
          Calcolo età esatta: quanti anni ho oggi?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Aggiornato a dicembre 2026 · Rivisto dalla redazione di Age Calculator Today
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Inserisci la data di nascita nel formato GG/MM/AAAA e scopri subito quanti anni, mesi e giorni hai. Il calcolatore ti mostra anche i giorni vissuti, l&apos;età in settimane e ore e il conto alla rovescia per il prossimo compleanno. Il calcolo avviene nel tuo browser: la data di nascita non viene inviata a nessun server.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Data di nascita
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
              Data di confronto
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
              Ora di nascita (opzionale)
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
                  Età esatta
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} anni, {result.months} mesi e {result.days} giorni
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Prossimo compleanno: tra {result.daysUntilBirthday} giorni
                  </p>
                  <p className="text-slate-600 capitalize">
                    Cade di {result.nextBirthdayWeekday}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Mesi', value: result.totalMonths.toLocaleString('it-IT') },
                { label: 'Settimane', value: result.totalWeeks.toLocaleString('it-IT') },
                { label: 'Giorni', value: result.totalDays.toLocaleString('it-IT') },
                { label: 'Ore', value: result.totalHours.toLocaleString('it-IT') },
                { label: 'Minuti', value: result.totalMinutes.toLocaleString('it-IT') },
                { label: 'Secondi', value: result.totalSeconds.toLocaleString('it-IT') },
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

      {/* La data di nascita è già nel tuo codice fiscale */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          La data di nascita è già nel tuo codice fiscale
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Se hai sotto mano solo una tessera sanitaria, non serve cercare altro: la data di nascita è scritta nel codice fiscale, basta saperla leggere. Dal 7° all&apos;11° carattere trovi:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>
            <strong>anno:</strong> le ultime due cifre (es. 60 = 1960);
          </li>
          <li>
            <strong>mese:</strong> una lettera, secondo la tabella dell&apos;Agenzia delle Entrate – A gennaio, B febbraio, C marzo, D aprile, E maggio, H giugno, L luglio, M agosto, P settembre, R ottobre, S novembre, T dicembre;
          </li>
          <li>
            <strong>giorno:</strong> due cifre, a cui per le donne si aggiunge 40.
          </li>
        </ul>
        <p className="text-slate-700 leading-relaxed">
          Prendiamo il codice d&apos;esempio dell&apos;Agenzia delle Entrate, <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-sm">RSSRRT60R27F205R</code>: 60 = 1960, R = ottobre, 27 = giorno 27, uomo. Data di nascita: 27/10/1960. Per una donna nata lo stesso giorno, il giorno sarebbe scritto 67.
        </p>
      </section>

      {/* Il conto a mano, in tre passaggi */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Il conto a mano, in tre passaggi
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Con quella data calcoliamo l&apos;età al 03/12/2026, sottraendo prima i giorni, poi i mesi, poi gli anni:
        </p>
        <ol className="list-decimal pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>
            Giorni: 3 − 27 non si può. Si prende in prestito un mese, cioè i 30 giorni di novembre: 33 − 27 = 6 giorni.
          </li>
          <li>Mesi: dicembre diventa 11; 11 − 10 = 1 mese.</li>
          <li>Anni: 2026 − 1960 = 66 anni.</li>
        </ol>
        <p className="text-slate-700 leading-relaxed">
          <strong>Risultato:</strong> 66 anni, 1 mese e 6 giorni. Il calcolatore di età segue lo stesso ragionamento e tiene conto in automatico della durata di ogni mese e degli anni bisestili.
        </p>
        <p className="text-slate-700 leading-relaxed bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm sm:text-base">
          <strong>Attenzione a un errore frequente:</strong> sottrarre solo gli anni dà un risultato giusto soltanto se il compleanno di quest&apos;anno è già passato. Prima, la persona ha un anno in meno di quanto sembra.
        </p>
      </section>

      {/* Età e iscrizione a scuola */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Età e iscrizione a scuola: 31 dicembre e anticipatari
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Per la scuola italiana conta l&apos;età compiuta entro una data precisa, non quella di oggi. Alla prima classe della primaria vanno iscritti i bambini che compiono 6 anni entro il 31 dicembre dell&apos;anno scolastico di riferimento. I genitori possono anche iscrivere in anticipo i bambini che compiono 6 anni entro il 30 aprile dell&apos;anno successivo: sono i cosiddetti anticipatari.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Per verificare in quale gruppo rientra tuo figlio, inserisci la sua data di nascita e usa come data di confronto il 31 dicembre o il 30 aprile. Le date esatte vengono confermate ogni anno dalla nota ministeriale sulle iscrizioni.
        </p>
      </section>

      {/* Età media degli italiani */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Età media degli italiani: da 24 a 47 anni
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Poche cifre raccontano l&apos;Italia di oggi come l&apos;età media. Secondo l&apos;Istat, all&apos;Unità d&apos;Italia, nel 1861, l&apos;età media era di circa 24 anni; al 1° gennaio 2025 è salita a 46,8 anni e a inizio 2026 ha raggiunto 47,1. Quasi un residente su quattro (24,7%) ha più di 65 anni, mentre gli under 14 sono appena l&apos;11,9%. La popolazione straniera, con un&apos;età media di 36,3 anni, è molto più giovane e attenua in parte l&apos;invecchiamento, ma non basta a invertire la tendenza: la fecondità resta tra le più basse d&apos;Europa.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Anno</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Età media</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">1861</td>
                <td className="py-3 px-4">24 anni</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">1° gennaio 2025</td>
                <td className="py-3 px-4">46,8 anni</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">Inizio 2026</td>
                <td className="py-3 px-4">47,1 anni</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Fonte: Istat – I cambiamenti della popolazione · Istat – Giornata mondiale della popolazione 2025
        </p>
      </section>

      {/* Domande frequenti */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Domande frequenti</h2>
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

import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_EL = [
  'Κυριακή',
  'Δευτέρα',
  'Τρίτη',
  'Τετάρτη',
  'Πέμπτη',
  'Παρασκευή',
  'Σάββατο',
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
    return { error: 'Η ημερομηνία γέννησης δεν μπορεί να είναι μεταγενέστερη από την ημερομηνία σύγκρισης.' };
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
  const nextBirthdayWeekday = WEEKDAYS_EL[nextBirthday.getDay()];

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
  { step: 'Συμπληρωμένα έτη', range: '25/03/1985 → 25/03/2026', result: '41 έτη' },
  { step: 'Συμπληρωμένοι μήνες', range: '25/03/2026 → 25/11/2026', result: '8 μήνες' },
  { step: 'Ημέρες που απομένουν', range: '25/11/2026 → 03/12/2026', result: '8 ημέρες' },
  { step: 'Έως τα επόμενα γενέθλια', range: '03/12/2026 → 25/03/2027', result: '112 ημέρες' },
];

const PENSION_LIMITS = [
  { age: '62 ετών', req: 'με 40 χρόνια ασφάλισης (12.000 ημέρες)' },
  { age: '67 ετών', req: 'με τουλάχιστον 15 χρόνια ασφάλισης (4.500 ημέρες)' },
];

const DEMOGRAPHICS = [
  { year: '1971', share: '11,1%' },
  { year: '1981', share: '13,2%' },
  { year: '1991', share: '13,8%' },
  { year: '2011', share: '19,3%' },
  { year: '2021', share: '22,8%' },
];

const FAQS = [
  {
    q: 'Μπορεί ο υπολογιστής να μου πει πότε γιορτάζω;',
    a: 'Όχι – η γιορτή εξαρτάται από το όνομα και το εορτολόγιο, όχι από την ημερομηνία γέννησης. Ο υπολογιστής σας δείχνει μόνο την ηλικία σας και πόσο απέχουν τα επόμενα γενέθλια.',
  },
  {
    q: 'Γεννήθηκα 29 Φεβρουαρίου. Πότε έχω γενέθλια στα κανονικά έτη;',
    a: 'Τα έτη που δεν είναι δίσεκτα, ο υπολογιστής θεωρεί ότι κλείνετε χρόνους την 1η Μαρτίου. Έτσι η ηλικία σας δεν αλλάζει ποτέ μία μέρα νωρίτερα.',
  },
  {
    q: 'Πότε ενηλικιώνεται κανείς;',
    a: 'Στα 18. Βάλτε την ημερομηνία γέννησης του παιδιού σας και θα δείτε την ακριβή μέρα.',
  },
  {
    q: 'Αποθηκεύετε την ημερομηνία γέννησής μου;',
    a: 'Όχι. Ο υπολογισμός γίνεται στον φυλλομετρητή σας και η ημερομηνία δεν αποθηκεύεται.',
  },
];

export default function GreekAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1985-03-25');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'Υπολογισμός ηλικίας – βρείτε την ακριβή σας ηλικία σε έτη, μήνες και ημέρες | Age Calculator Today';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Πόσο χρονών είστε ακριβώς; Βάλτε την ημερομηνία γέννησης και δείτε αμέσως την ηλικία σας σε έτη, μήνες και ημέρες, καθώς και πόσες μέρες μένουν ως τα επόμενα γενέθλια.'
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
          Υπολογισμός ηλικίας: πόσο χρονών είστε, με ακρίβεια ημέρας
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Ενημερώθηκε τον Δεκέμβριο του 2026 · ελέγχθηκε από τη συντακτική ομάδα
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Στην Ελλάδα πολλοί γιορτάζουν δύο φορές τον χρόνο: μία στα γενέθλιά τους και μία στη γιορτή τους. Συχνά η γιορτή είναι και η πιο «θορυβώδης», με τηλέφωνα από το πρωί και κεράσματα στο γραφείο. Τα γενέθλια όμως είναι αυτά που μετράνε τα χρόνια – και τα χρόνια είναι αυτά που μετράνε για τη σύνταξη, την ενηλικίωση και κάθε προθεσμία που ορίζει ο νόμος.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Με το Age Calculator Today βάζετε την ημερομηνία γέννησης και βλέπετε αμέσως πόσα έτη, μήνες και ημέρες έχετε ζήσει, και πόσες μέρες μένουν μέχρι να σβήσετε τα επόμενα κεράκια.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Ημερομηνία γέννησης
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
              Ημερομηνία σύγκρισης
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
              Ώρα γέννησης (προαιρετικό)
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
                  Ακριβής ηλικία
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} έτη, {result.months} μήνες και {result.days} ημέρες
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Επόμενα γενέθλια: σε {result.daysUntilBirthday} ημέρες
                  </p>
                  <p className="text-slate-600">Πέφτει {result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Μήνες', value: result.totalMonths.toLocaleString('el-GR') },
                { label: 'Εβδομάδες', value: result.totalWeeks.toLocaleString('el-GR') },
                { label: 'Ημέρες', value: result.totalDays.toLocaleString('el-GR') },
                { label: 'Ώρες', value: result.totalHours.toLocaleString('el-GR') },
                { label: 'Λεπτά', value: result.totalMinutes.toLocaleString('el-GR') },
                { label: 'Δευτερόλεπτα', value: result.totalSeconds.toLocaleString('el-GR') },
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

      {/* Παράδειγμα: ο Βαγγέλης της 25ης Μαρτίου */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Παράδειγμα: ο Βαγγέλης της 25ης Μαρτίου
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Ο Βαγγέλης γεννήθηκε στις 25/03/1985 – ανήκει στους τυχερούς που έχουν γενέθλια και γιορτή την ίδια μέρα. Πόσο χρονών είναι στις 03/12/2026;
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Βήμα</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Από → έως</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Αποτέλεσμα</th>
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
          Ο Βαγγέλης είναι λοιπόν <strong>41 ετών, 8 μηνών και 8 ημερών</strong>. Οι 8 ημέρες βγαίνουν επειδή ο Νοέμβριος έχει 30 μέρες: 5 μέρες από τον Νοέμβριο και 3 από τον Δεκέμβριο.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Η σειρά είναι πάντα η ίδια: πρώτα τα συμπληρωμένα έτη, μετά οι μήνες και στο τέλος οι ημέρες. Αν μετρήσετε πρώτα τις ημέρες, είναι εύκολο να κάνετε λάθος στην αλλαγή του μήνα, γιατί οι μήνες έχουν διαφορετική διάρκεια.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Πώς το χρησιμοποιείτε:</strong> γράψτε την ημερομηνία γέννησης όπως συνηθίζεται στην Ελλάδα, ΗΗ/ΜΜ/ΕΕΕΕ. Η σημερινή ημερομηνία είναι ήδη συμπληρωμένη, αλλά μπορείτε να την αλλάξετε, αν θέλετε την ηλικία σας σε μια συγκεκριμένη μέρα – για παράδειγμα, την ημέρα που καταθέτετε μια αίτηση.
        </p>
      </section>

      {/* Οι δύο αριθμοί της σύνταξης */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Οι δύο αριθμοί της σύνταξης: 62 και 67
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Σήμερα τα γενικά όρια ηλικίας για πλήρη σύνταξη είναι δύο:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Ηλικία</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Προϋπόθεση</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {PENSION_LIMITS.map((row) => (
                <tr key={row.age} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                    {row.age}
                  </td>
                  <td className="py-3 px-4">{row.req}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Ειδικές κατηγορίες, όπως όσοι είχαν θεμελιώσει δικαίωμα νωρίτερα, έχουν δικούς τους κανόνες. Για τη δική σας περίπτωση η αρμόδια πηγή είναι ο e-ΕΦΚΑ.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Τι μπορεί να αλλάξει:</strong> Τα όρια ηλικίας προβλέπεται να επανεξετάζονται με βάση το προσδόκιμο ζωής. Έχουν δημοσιευθεί σενάρια για σταδιακή αύξηση μετά το 2027, αλλά μέχρι σήμερα τα όρια των 62 και 67 ετών παραμένουν αμετάβλητα. Αν είστε στα 50 ή στα 55, αξίζει να παρακολουθείτε τις εξελίξεις.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Παράδειγμα:</strong> Αν γεννηθήκατε στις 14/09/1966, κλείνετε τα 62 στις 14/09/2028 και τα 67 στις 14/09/2033. Ο υπολογιστής σας δείχνει πόσες μέρες μένουν έως τότε.
        </p>
      </section>

      {/* Η Ελλάδα μεγαλώνει */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Η Ελλάδα μεγαλώνει – τότε και τώρα</h2>
        <p className="text-slate-700 leading-relaxed">
          Το 1971 ένας στους εννέα κατοίκους της Ελλάδας ήταν 65 ετών ή μεγαλύτερος. Στην απογραφή του 2021 ήταν περίπου ένας στους τέσσερις.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Έτος</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Ποσοστό ατόμων 65+
                </th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.share}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Πηγή: ΕΛΣΤΑΤ – «Οι 65+ μέσα από την Απογραφή Πληθυσμού-Κατοικιών 2021» (έτος 2021). Τα προηγούμενα έτη προέρχονται από τις αντίστοιχες απογραφές.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Στην απογραφή του 2021 καταγράφηκαν 2.388.507 άτομα ηλικίας 65 ετών και άνω. Από αυτούς, το 55,7% ήταν γυναίκες, αφού οι γυναίκες ζουν κατά μέσο όρο περισσότερο. Η αυξανόμενη αναλογία των ηλικιωμένων είναι ακριβώς ο λόγος που η συζήτηση για τα όρια σύνταξης δεν κλείνει ποτέ οριστικά.
        </p>
      </section>

      {/* Συχνές ερωτήσεις */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Συχνές ερωτήσεις</h2>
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

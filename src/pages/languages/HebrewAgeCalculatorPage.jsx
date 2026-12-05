import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_HE = [
  'יום ראשון',
  'יום שני',
  'יום שלישי',
  'יום רביעי',
  'יום חמישי',
  'יום שישי',
  'שבת',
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
    return { error: 'תאריך הלידה לא יכול להיות מאוחר מתאריך ההשוואה.' };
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
  const nextBirthdayWeekday = WEEKDAYS_HE[nextBirthday.getDay()];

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

const WOMEN_RETIREMENT = [
  { year: 'עד דצמבר 1959', age: '62' },
  { year: '1960', age: '62 ו-4 חודשים' },
  { year: '1961', age: '62 ו-8 חודשים' },
  { year: '1962', age: '63' },
  { year: '1963', age: '63 ו-3 חודשים' },
  { year: '1964', age: '63 ו-6 חודשים' },
  { year: '1965', age: '63 ו-9 חודשים' },
  { year: '1966', age: '64' },
  { year: '1967', age: '64 ו-3 חודשים' },
  { year: '1968', age: '64 ו-6 חודשים' },
  { year: '1969', age: '64 ו-9 חודשים' },
  { year: '1970 ואילך', age: '65' },
];

const DEMOGRAPHICS = [
  { year: '2000', median: '27.65' },
  { year: '2021', median: '30.09' },
  { year: '2022', median: '30.15' },
];

const FAQS = [
  {
    q: 'האם המחשבון מתאים לחישוב בר או בת מצווה?',
    a: 'לא במדויק. המחשבון עובד לפי הלוח הלועזי, ובר ובת מצווה נקבעים לפי התאריך העברי. השנה העברית והשנה הלועזית לא חופפות, ולכן התאריך הלועזי של יום ההולדת העברי משתנה משנה לשנה. המחשבון יתן לכם הערכה טובה, אבל את התאריך הסופי כדאי לבדוק בלוח עברי.',
  },
  {
    q: 'נולדתי ב-29 בפברואר. מתי יום ההולדת שלי בשנה רגילה?',
    a: 'בשנים שאינן מעוברות, המחשבון מניח שאתם משלימים שנה ב-1 במרץ. כך הגיל לעולם לא מקדים ביום.',
  },
  {
    q: 'מתי מגיעים לבגירות?',
    a: 'בגיל 18. הזינו את תאריך הלידה של הילד ותראו את התאריך המדויק.',
  },
  {
    q: 'האם תאריך הלידה שלי נשמר?',
    a: 'לא. החישוב מתבצע בדפדפן שלכם, והתאריך לא נשמר בשום מקום.',
  },
];

export default function HebrewAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1998-05-14');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'מחשבון גיל – חישוב גיל מדויק בשנים, חודשים וימים | Age Calculator Today';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'בן כמה אתם בדיוק? הזינו תאריך לידה וקבלו מיד את הגיל בשנים, חודשים וימים, וכמה ימים נשארו עד יום ההולדת הבא.'
      );
    }
  }, []);

  const result = useMemo(
    () => calculateExactAge(dob, targetDate, birthTime),
    [dob, targetDate, birthTime]
  );

  return (
    <div dir="rtl" className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-10 text-slate-800">
      {/* Hero Header */}
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          מחשבון גיל: בני כמה אתם – עד היום
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          עודכן בדצמבר 2026 · נבדק על ידי המערכת
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          בישראל לא מעט אנשים חוגגים יום הולדת פעמיים: פעם לפי התאריך הלועזי ופעם לפי התאריך העברי. אבל כשצריך לדעת מתי מגיעים לגיל פרישה, כמה זמן נשאר עד הגיוס או בן כמה הילד ביום שבו נחתם חוזה, התשובה צריכה להיות מדויקת עד ליום.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Age Calculator Today עושה את החשבון בשבילכם: מזינים תאריך לידה ומקבלים מיד כמה שנים, חודשים וימים עברו, וכמה ימים נשארו עד יום ההולדת הבא.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              תאריך לידה
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full pr-9 pl-3 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              תאריך השוואה
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full pr-9 pl-3 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              שעת לידה (לא חובה)
            </label>
            <div className="relative">
              <Clock className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="time"
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="w-full pr-9 pl-3 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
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
                  גיל מדויק
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} שנים, {result.months} חודשים ו-{result.days} ימים
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    יום ההולדת הבא: בעוד {result.daysUntilBirthday} ימים
                  </p>
                  <p className="text-slate-600">חל ב{result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'חודשים', value: result.totalMonths.toLocaleString('en-US') },
                { label: 'שבועות', value: result.totalWeeks.toLocaleString('en-US') },
                { label: 'ימים', value: result.totalDays.toLocaleString('en-US') },
                { label: 'שעות', value: result.totalHours.toLocaleString('en-US') },
                { label: 'דקות', value: result.totalMinutes.toLocaleString('en-US') },
                { label: 'שניות', value: result.totalSeconds.toLocaleString('en-US') },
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

      {/* דוגמה מהחיים */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          דוגמה מהחיים: נועה, ילידת 14 במאי
        </h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            נועה נולדה ב-14/05/1998 – בדיוק 50 שנה אחרי הכרזת העצמאות, לפי התאריך הלועזי. בת כמה היא ב-03/12/2026?
          </p>
          <ol className="list-decimal pr-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>שנים מלאות: מ-14/05/1998 עד 14/05/2026 – 28 שנים.</li>
            <li>חודשים מלאים: מ-14/05/2026 עד 14/11/2026 – 6 חודשים.</li>
            <li>
              ימים שנותרו: מ-14/11/2026 עד 03/12/2026 – 19 ימים (16 ימים נותרו בנובמבר, שיש בו 30 ימים, ועוד 3 בדצמבר).
            </li>
            <li>עד יום ההולדת הבא: עד 14/05/2027 נשארו 162 ימים.</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            נועה בת <strong>28 שנים, 6 חודשים ו-19 ימים</strong>. הסדר חשוב: קודם שנים מלאות, אחר כך חודשים מלאים, ורק בסוף ימים. מי שסופר ימים קודם מסתבך בקלות במעבר בין חודשים, כי לא כל החודשים באותו אורך.
          </p>
        </div>
        <p className="text-slate-700 leading-relaxed">
          <strong>איך משתמשים:</strong> מזינים תאריך לידה לועזי בפורמט המוכר, DD/MM/YYYY. התאריך של היום מופיע מראש, אבל אפשר לשנות אותו כדי לבדוק את הגיל בתאריך מסוים – למשל, ביום הגשת בקשה.
        </p>
      </section>

      {/* גיל פרישה בישראל */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          גיל פרישה בישראל: 67 לגברים, ואצל נשים – תלוי בשנת הלידה
        </h2>
        <p className="text-slate-700 leading-relaxed">
          גיל הפרישה לגברים קבוע על 67 כבר שנים רבות. אצל נשים התמונה מורכבת יותר: מאז ינואר 2022 גיל הפרישה שלהן עולה בהדרגה מ-62 ל-65, לפי תאריך הלידה.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  שנת לידה (נשים)
                </th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">גיל פרישה</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {WOMEN_RETIREMENT.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.age}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          הפירוט המלא, כולל הנסיבות שבהן גם חודש הלידה משפיע, מופיע בכל-זכות – גיל פרישה מהעבודה.
        </p>
        <div className="space-y-2">
          <p className="font-semibold text-slate-900">עוד שני מספרים שכדאי להכיר:</p>
          <ul className="list-disc pr-6 space-y-2 text-slate-700 leading-relaxed">
            <li>
              <strong>67 – גיל פרישת חובה לשני המינים:</strong> זה הגיל שבו מעסיק יכול לחייב עובד לפרוש, אחרי הליך מתאים.
            </li>
            <li>
              <strong>70 – גיל הזכאות:</strong> ממנו קצבת אזרח ותיק משולמת לכל המבוטחים ללא מבחן הכנסות.
            </li>
          </ul>
        </div>
        <p className="text-slate-700 leading-relaxed">
          <strong>דוגמה:</strong> אישה שנולדה ב-10/08/1966 תגיע לגיל פרישה 64 ב-10/08/2030. המחשבון יראה לה בדיוק כמה ימים נשארו עד אז.
        </p>
      </section>

      {/* מדינה צעירה שמתבגרת לאט */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          מדינה צעירה שמתבגרת לאט – אז ועכשיו
        </h2>
        <p className="text-slate-700 leading-relaxed">
          רוב מדינות אירופה עוסקות בהזדקנות מהירה. בישראל התמונה שונה: הגיל החציוני – הגיל שמחלק את האוכלוסייה לשתי קבוצות שוות – עדיין סביב 30, והוא עולה בקצב מתון.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">שנה</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  גיל חציוני – כלל האוכלוסייה
                </th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.median}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          מקור: מאירס-ג&apos;וינט-ברוקדייל – שנתון בני 65+ בישראל 2023, על בסיס נתוני הלשכה המרכזית לסטטיסטיקה. נתון 2021 לקוח ממהדורת 2022 של השנתון.
        </p>
        <p className="text-slate-700 leading-relaxed">
          מאחורי המספר הכללי מסתתרים פערים גדולים. בקרב יהודים ואחרים הגיל החציוני הוא 32.25, לעומת 24.40 בקרב הערבים. ובקרב בני 65 ומעלה, מחצית עברו כבר את גיל 73. שיעור הילודה הגבוה משאיר את ישראל צעירה, אבל גם כאן הגיל החציוני עלה בכ-2.5 שנים מאז 2000.
        </p>
      </section>

      {/* שאלות נפוצות */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">שאלות נפוצות</h2>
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
                  className="w-full px-5 py-4 text-right flex items-center justify-between gap-4 font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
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

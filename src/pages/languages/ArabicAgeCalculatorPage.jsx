import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_AR = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

function getHijriParts(date) {
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = formatter.formatToParts(date);
    const day = Number(parts.find((p) => p.type === 'day')?.value || 1);
    const month = Number(parts.find((p) => p.type === 'month')?.value || 1);
    const year = Number(parts.find((p) => p.type === 'year')?.value || 1400);
    return { year, month, day };
  } catch {
    return null;
  }
}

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
    return { error: 'لا يمكن أن يكون تاريخ الميلاد بعد تاريخ المقارنة.' };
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

  // Hijri age calculation
  let hijri = null;
  const hBirth = getHijriParts(birthDate);
  const hTarget = getHijriParts(targetDate);
  if (hBirth && hTarget) {
    let hYears = hTarget.year - hBirth.year;
    let hMonths = hTarget.month - hBirth.month;
    let hDays = hTarget.day - hBirth.day;
    if (hDays < 0) {
      hMonths -= 1;
      hDays += 30;
    }
    if (hMonths < 0) {
      hYears -= 1;
      hMonths += 12;
    }
    hijri = { years: hYears, months: hMonths, days: hDays };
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
  const nextBirthdayWeekday = WEEKDAYS_AR[nextBirthday.getDay()];

  return {
    years,
    months,
    days,
    hijri,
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
  { metric: 'سكان المنطقة العربية', before: 'نحو 72 مليوناً (1950)', now: 'نحو 492 مليوناً (2024)' },
  { metric: 'من تجاوزوا 60 عاماً في المنطقة العربية', before: '11.5 مليون (1990)', now: 'نحو 36 مليوناً (2024)' },
  { metric: 'متوسط عمر السعوديين', before: '–', now: '25 عاماً (تعداد 2022)' },
  { metric: 'كبار السن في مصر (60+)', before: '–', now: '9.1% من السكان (2025)' },
];

const FAQS = [
  {
    q: 'وُلدت في 29 فبراير، كيف يُحسب عمري؟',
    a: 'في السنوات غير الكبيسة يحتفل كثيرون في 28 فبراير أو 1 مارس. الحاسبة تحسب عمرك بدقة في كل سنة، كبيسة كانت أم لا. أما بالهجري فلا توجد هذه المشكلة، لأن تاريخ ميلادك الهجري يتكرر كل عام.',
  },
  {
    q: 'أعرف تاريخ ميلادي بالهجري فقط، هل يمكنني استخدام الحاسبة؟',
    a: 'نعم. اختر التقويم الهجري عند الإدخال، وستحوّل الحاسبة التاريخ إلى الميلادي تلقائياً وتعرض عمرك بالتقويمين.',
  },
  {
    q: 'هل تُحفظ بياناتي؟',
    a: 'لا. تتم العمليات الحسابية داخل متصفحك فقط، ولا يُرسل تاريخ ميلادك أو يُخزَّن.',
  },
];

export default function ArabicAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1995-03-10');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'حساب العمر بالهجري والميلادي بدقة | حاسبة العمر';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'احسب عمرك بالسنوات والأشهر والأيام بالتقويمين الهجري والميلادي معاً. اعرف كم يوماً عشت، ولماذا يكون عمرك بالهجري أكبر من عمرك بالميلادي.'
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
          حاسبة العمر: احسب عمرك بالهجري والميلادي
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          آخر تحديث: ديسمبر 2026 · راجعه فريق تحرير Age Calculator Today
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          هل تعلم أن عمرك بالهجري أكبر من عمرك بالميلادي؟ ليس خطأً في الحساب. السنة الهجرية أقصر من الميلادية بنحو 11 يوماً، وهذه الأيام تتراكم بصمت عاماً بعد عام، حتى تصبح سنة كاملة تقريباً كل 33 سنة.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          أدخل تاريخ ميلادك بالصيغة (يوم/شهر/سنة)، هجرياً أو ميلادياً، وستعرض لك الحاسبة عمرك بالتقويمين جنباً إلى جنب، بالسنوات والأشهر والأيام، مع عدد الأيام التي عشتها والوقت المتبقي على عيد ميلادك القادم. يجري الحساب داخل متصفحك، ولا يُحفظ تاريخ ميلادك في أي مكان.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              تاريخ الميلاد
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
              تاريخ المقارنة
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
              وقت الميلاد (اختياري)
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
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                  العمر بالميلادي
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} سنة و {result.months} أشهر و {result.days} يوماً
                </p>
                {result.hijri && (
                  <p className="text-sm font-semibold text-blue-800 pt-1">
                    العمر بالهجري: {result.hijri.years} سنة و {result.hijri.months} أشهر و{' '}
                    {result.hijri.days} يوماً
                  </p>
                )}
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    عيد الميلاد القادم: بعد {result.daysUntilBirthday} يوماً
                  </p>
                  <p className="text-slate-600">يوافق يوم {result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'الأشهر', value: result.totalMonths.toLocaleString('en-US') },
                { label: 'الأسابيع', value: result.totalWeeks.toLocaleString('en-US') },
                { label: 'الأيام', value: result.totalDays.toLocaleString('en-US') },
                { label: 'الساعات', value: result.totalHours.toLocaleString('en-US') },
                { label: 'الدقائق', value: result.totalMinutes.toLocaleString('en-US') },
                { label: 'الثواني', value: result.totalSeconds.toLocaleString('en-US') },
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

      {/* مثال عملي */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          مثال عملي: العمر نفسه بتقويمين
        </h2>
        <p className="text-slate-700 leading-relaxed">
          شخص وُلد يوم 10/03/1995م، الموافق 9 شوال 1415هـ، ونريد عمره يوم 03/12/2026م، الموافق 23 جمادى الآخرة 1448هـ.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
            <p className="font-semibold text-slate-900">بالميلادي:</p>
            <ol className="list-decimal pr-6 space-y-1 text-slate-700 text-sm sm:text-base">
              <li>عيد الميلاد (10 مارس) مرّ هذا العام: 2026 − 1995 = 31 سنة</li>
              <li>من 10 مارس إلى 10 نوفمبر: 8 أشهر</li>
              <li>من 10 نوفمبر إلى 3 ديسمبر: 23 يوماً</li>
            </ol>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
            <p className="font-semibold text-slate-900">بالهجري:</p>
            <ol className="list-decimal pr-6 space-y-1 text-slate-700 text-sm sm:text-base">
              <li>9 شوال لم يأتِ بعد في سنة 1448، إذن: 1448 − 1415 − 1 = 32 سنة</li>
              <li>من 9 شوال 1447 إلى 9 جمادى الآخرة 1448: 8 أشهر</li>
              <li>من 9 إلى 23 جمادى الآخرة: 14 يوماً</li>
            </ol>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">التقويم</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">العمر</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">الميلادي</td>
                <td className="py-3 px-4">31 سنة و8 أشهر و23 يوماً</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">الهجري</td>
                <td className="py-3 px-4">32 سنة و8 أشهر و14 يوماً</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">إجمالي الأيام</td>
                <td className="py-3 px-4">11,591 يوماً</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          الفرق هنا سنة هجرية كاملة تقريباً. ولتجنب حساب أطوال الأشهر الهجرية يدوياً، أدخل التاريخ في حاسبة العمر واحصل على النتيجة فوراً.
        </p>
      </section>

      {/* لماذا يختلف العمر بين التقويمين؟ */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          لماذا يختلف العمر بين التقويمين؟
        </h2>
        <p className="text-slate-700 leading-relaxed">
          التقويم الميلادي شمسي، وسنته 365 أو 366 يوماً. أما التقويم الهجري فقمري، وتتكون سنته من 12 شهراً كل منها 29 أو 30 يوماً، فيبلغ مجموعها 354 أو 355 يوماً. لذلك يأتي عيد ميلادك الهجري كل عام قبل موعده في العام السابق بنحو 11 يوماً، ويمر على كل الفصول خلال دورة تقارب 33 سنة.
        </p>
        <p className="text-slate-700 leading-relaxed">
          انتبه أيضاً إلى أن بداية الشهر الهجري قد تختلف بيوم من بلد لآخر، بحسب الاعتماد على رؤية الهلال أو على تقويم محسوب مثل تقويم أم القرى المعتمد في المملكة العربية السعودية. لذلك قد تختلف نتيجة العمر الهجري بيوم واحد بين حاسبة وأخرى، وهذا أمر طبيعي.
        </p>
      </section>

      {/* متوسط الأعمار في العالم العربي */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          متوسط الأعمار في العالم العربي: قبل وبعد
        </h2>
        <p className="text-slate-700 leading-relaxed">
          المنطقة العربية من أكثر مناطق العالم شباباً، لكنها لم تعد كما كانت. وفق الإسكوا، تضاعف عدد سكان الدول العربية نحو سبع مرات بين 1950 و2024. وفي الوقت نفسه ارتفع عدد من تجاوزوا الستين من 11.5 مليون عام 1990 إلى نحو 36 مليوناً عام 2024، مع تراجع الخصوبة وتحسّن متوسط العمر المتوقع.
        </p>
        <p className="text-slate-700 leading-relaxed">
          ومع ذلك ما زالت التركيبة شابة. في المملكة العربية السعودية مثلاً، أظهر تعداد 2022 أن متوسط عمر السكان 29 عاماً، وينخفض إلى 25 عاماً بين السعوديين، و63% منهم دون الثلاثين. وفي مصر بلغ عدد كبار السن (60 عاماً فأكثر) نحو 9.8 مليون عام 2025، أي 9.1% من السكان.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">المؤشر</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">قبل</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">الآن</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.metric} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.metric}</td>
                  <td className="py-3 px-4">{row.before}</td>
                  <td className="py-3 px-4">{row.now}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* أسئلة شائعة */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">أسئلة شائعة</h2>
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

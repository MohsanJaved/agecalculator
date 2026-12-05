import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_UR = [
  'اتوار',
  'پیر',
  'منگل',
  'بدھ',
  'جمعرات',
  'جمعہ',
  'ہفتہ',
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
    return { error: 'تاریخ پیدائش، موازنہ کی تاریخ سے بعد کی نہیں ہو سکتی۔' };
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
  const nextBirthdayWeekday = WEEKDAYS_UR[nextBirthday.getDay()];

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

const NADRA_STAGES = [
  { age: 'پیدائش سے 3 سال تک', doc: 'ب فارم (تصویر کے بغیر)' },
  { age: '3 سے 10 سال', doc: 'ب فارم (تصویر اور آنکھ کا اسکین)' },
  { age: '10 سے 18 سال', doc: 'ب فارم (تصویر، فنگر پرنٹس اور آنکھ کا اسکین) یا جووینائل کارڈ' },
  { age: '18 سال پورے ہونے پر', doc: 'شناختی کارڈ (CNIC)' },
];

const DEMOGRAPHICS = [
  { metric: 'وسطی عمر', c2017: 'تقریباً 19 سال', c2023: 'آدھی آبادی 20 سال سے کم' },
  { metric: '15 سال سے کم عمر', c2017: '40.3%', c2023: '40.56%' },
  { metric: '65 سال اور زیادہ', c2017: '3.7%', c2023: '3.55%' },
  { metric: 'کل آبادی', c2017: '20 کروڑ 77 لاکھ', c2023: '24 کروڑ 15 لاکھ' },
];

const FAQS = [
  {
    q: 'سرکاری کاموں میں کون سی تاریخ پیدائش مانی جاتی ہے؟',
    a: 'عام طور پر وہی تاریخ جو نادرا کے ریکارڈ (ب فارم/شناختی کارڈ) اور میٹرک کی سند پر درج ہو۔ عمر نکالتے وقت وہی تاریخ ڈالیں۔',
  },
  {
    q: '29 فروری کو پیدائش ہو تو عمر کیسے گنی جاتی ہے؟',
    a: 'جن سالوں میں 29 فروری نہیں ہوتی، ان میں اکثر لوگ 28 فروری یا یکم مارچ کو سالگرہ مناتے ہیں۔ کیلکولیٹر ہر سال درست عمر بتاتا ہے۔',
  },
  {
    q: 'کیا میری تاریخ پیدائش محفوظ ہوتی ہے؟',
    a: 'نہیں۔ حساب صرف آپ کے براؤزر میں ہوتا ہے، کوئی معلومات بھیجی یا محفوظ نہیں کی جاتیں۔',
  },
];

export default function UrduAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1990-08-14');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'عمر کیلکولیٹر: تاریخ پیدائش سے اپنی درست عمر معلوم کریں';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'تاریخ پیدائش ڈالیں اور سال، مہینے اور دن میں درست عمر جانیں۔ CSS کی کٹ آف تاریخ، شناختی کارڈ یا کسی بھی تاریخ تک عمر نکالیں۔'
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
          عمر کیلکولیٹر: تاریخ پیدائش سے درست عمر جانیں
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          اپ ڈیٹ: دسمبر 2026 · Age Calculator Today کی ادارتی ٹیم کی جانچ شدہ
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          ہمارے ہاں بہت سے لوگوں کی دو عمریں ہوتی ہیں: ایک جو گھر والے بتاتے ہیں، اور ایک جو میٹرک کی سند یا ب فارم پر لکھی ہے۔ سرکاری کام، نوکری کی درخواست یا مقابلے کے امتحان میں صرف دوسری عمر چلتی ہے، اور وہ بھی دنوں کے حساب سے۔
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          اپنی تاریخ پیدائش دن/مہینہ/سال کی صورت میں ڈالیں، اور وہ تاریخ منتخب کریں جس تک عمر چاہیے۔ کیلکولیٹر آپ کی عمر سال، مہینوں اور دنوں میں بتائے گا، ساتھ ہی کل دن اور اگلی سالگرہ تک کا وقت بھی۔ سارا حساب آپ کے براؤزر میں ہوتا ہے، تاریخ پیدائش کہیں محفوظ نہیں کی جاتی۔
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              تاریخ پیدائش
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
              موازنہ کی تاریخ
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
              پیدائش کا وقت (اختیاری)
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
                  درست عمر
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} سال، {result.months} مہینے، {result.days} دن
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    اگلی سالگرہ: {result.daysUntilBirthday} دن باقی
                  </p>
                  <p className="text-slate-600">دن: {result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'کل مہینے', value: result.totalMonths.toLocaleString('en-US') },
                { label: 'کل ہفتے', value: result.totalWeeks.toLocaleString('en-US') },
                { label: 'کل دن', value: result.totalDays.toLocaleString('en-US') },
                { label: 'کل گھنٹے', value: result.totalHours.toLocaleString('en-US') },
                { label: 'کل منٹ', value: result.totalMinutes.toLocaleString('en-US') },
                { label: 'کل سیکنڈ', value: result.totalSeconds.toLocaleString('en-US') },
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

      {/* مثال: عمر خود کیسے نکالیں */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">مثال: عمر خود کیسے نکالیں</h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            فرض کریں تاریخ پیدائش 14/08/1990 ہے اور آج 03/12/2026 ہے:
          </p>
          <ol className="list-decimal pr-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>اس سال سالگرہ (14 اگست) گزر چکی ہے: 2026 − 1990 = 36 سال</li>
            <li>14 اگست سے 14 نومبر تک: 3 مہینے</li>
            <li>14 نومبر سے 3 دسمبر تک: 19 دن (نومبر 30 دن کا ہوتا ہے)</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            <strong>جواب:</strong> 36 سال، 3 مہینے، 19 دن۔ اگر مہینوں کے 30 اور 31 دن یاد رکھنے کی زحمت نہیں اٹھانا چاہتے تو عمر کیلکولیٹر یہ کام ایک لمحے میں کر دیتا ہے۔
          </p>
        </div>
      </section>

      {/* CSS میں عمر کی حد */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          CSS میں عمر کی حد: ایک دن بھی اہم ہے
        </h2>
        <p className="text-slate-700 leading-relaxed">
          FPSC کے قواعد کے مطابق CSS کے امیدوار کی عمر کٹ آف تاریخ پر 21 سے 30 سال کے درمیان ہونی چاہیے۔ کٹ آف تاریخ امتحان کے سال سے پچھلے سال کی 31 دسمبر ہوتی ہے، یعنی CSS 2027 کے لیے 31/12/2026۔ مخصوص کیٹیگریز کو اوپری حد میں 2 سال کی رعایت ملتی ہے، جس سے حد 32 سال ہو جاتی ہے۔
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>مثال:</strong> ایک امیدوار کی تاریخ پیدائش 15/08/1996 ہے۔ 31/12/2026 کو اس کی عمر 30 سال، 4 مہینے، 16 دن ہوگی۔ عام کیٹیگری میں وہ CSS 2027 کے لیے اہل نہیں، لیکن اگر وہ رعایت والی کسی کیٹیگری میں آتا ہے تو اہل ہے۔ اپنی تاریخ پیدائش اور کٹ آف تاریخ کیلکولیٹر میں ڈال کر خود تصدیق کر لیں، اور حتمی فیصلے کے لیے FPSC کا تازہ اشتہار دیکھیں۔
        </p>
      </section>

      {/* ب فارم سے شناختی کارڈ تک */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">ب فارم سے شناختی کارڈ تک</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">عمر</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">نادرا کا دستاویز</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {NADRA_STAGES.map((row) => (
                <tr key={row.age} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.age}</td>
                  <td className="py-3 px-4">{row.doc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          بچے کی تاریخ پیدائش ڈال کر آپ دیکھ سکتے ہیں کہ اگلا مرحلہ (10 سال یا 18 سال) کس تاریخ کو آئے گا، تاکہ پاسپورٹ یا داخلے کے وقت پرانا ب فارم مسئلہ نہ بنے۔
        </p>
      </section>

      {/* پاکستان کی اوسط عمر */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          پاکستان کی اوسط عمر: پہلے اور اب
        </h2>
        <p className="text-slate-700 leading-relaxed">
          دنیا کے بہت سے ملکوں میں اوسط عمر تیزی سے بڑھ رہی ہے، لیکن پاکستان اب بھی دنیا کے نوجوان ترین ملکوں میں ہے۔ 2017 کی مردم شماری میں ملک کی وسطی عمر (میڈین ایج) تقریباً 19 سال تھی۔ 2023 کی پہلی ڈیجیٹل مردم شماری کے مطابق اب بھی آدھی آبادی کی عمر 20 سال سے کم ہے، اور تقریباً 80 فیصد لوگ 40 سال سے نیچے ہیں۔ 15 سال سے کم عمر کے بچوں کا حصہ چھ سال میں تقریباً وہیں کا وہیں ہے، جبکہ آبادی 1998 کے 13 کروڑ 23 لاکھ سے بڑھ کر 2023 میں 24 کروڑ 15 لاکھ ہو چکی ہے۔ وجہ سیدھی ہے: شرح پیدائش اب بھی زیادہ ہے، اس لیے ہر سال نئے بچے اوسط عمر کو اوپر نہیں جانے دیتے۔
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">اشاریہ</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">مردم شماری 2017</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">مردم شماری 2023</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.metric} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.metric}</td>
                  <td className="py-3 px-4">{row.c2017}</td>
                  <td className="py-3 px-4">{row.c2023}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          ماخذ (اوسط عمر کا ڈیٹا): پاکستان بیورو آف اسٹیٹسٹکس – نیشنل مردم شماری رپورٹ 2023 · PBS – مردم شماری 2023 پریس ریلیز · مردم شماری 2017 کے عمر کے اعداد و شمار (Demographics of Pakistan)
        </p>
      </section>

      {/* اکثر پوچھے جانے والے سوالات */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">اکثر پوچھے جانے والے سوالات</h2>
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

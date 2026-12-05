import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_BN = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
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
    return { error: 'জন্ম তারিখ তুলনার তারিখের পরের হতে পারে না।' };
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
  const nextBirthdayWeekday = WEEKDAYS_BN[nextBirthday.getDay()];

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
  { metric: 'মোট জনসংখ্যা', c2011: '১৪ কোটি ৪০ লাখ', c2022: '১৬ কোটি ৫১ লাখ' },
  { metric: 'নির্ভরশীলতা অনুপাত', c2011: '৭৩.০০', c2022: '৫২.৬৪' },
  { metric: '২৯ বছরের কম বয়সী', c2011: '–', c2022: 'প্রায় ৫৭%' },
  { metric: '৬০ বছর ও তার বেশি', c2011: '–', c2022: '৯.২৮%' },
];

const FAQS = [
  {
    q: 'কোন জন্ম তারিখ ধরে বয়স হিসাব করব?',
    a: 'সরকারি কাজে সাধারণত জাতীয় পরিচয়পত্র, জন্মনিবন্ধন সনদ বা এসএসসি সনদে যে তারিখ লেখা আছে সেটিই গ্রহণযোগ্য। বয়স বের করার সময় সেই তারিখই দিন।',
  },
  {
    q: '২৯ ফেব্রুয়ারি জন্ম হলে বয়স কীভাবে গোনা হয়?',
    a: 'যে বছরগুলোতে ২৯ ফেব্রুয়ারি নেই, সেগুলোতে অনেকে ২৮ ফেব্রুয়ারি বা ১ মার্চ জন্মদিন পালন করেন। ক্যালকুলেটর প্রতি বছর সঠিক বয়সই দেখায়।',
  },
  {
    q: 'আমার জন্ম তারিখ কি সংরক্ষণ করা হয়?',
    a: 'না। সব হিসাব আপনার ব্রাউজারেই হয়, কোনো তথ্য পাঠানো বা সংরক্ষণ করা হয় না।',
  },
];

export default function BengaliAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1995-12-16');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'বয়স ক্যালকুলেটর: জন্ম তারিখ থেকে সঠিক বয়স বের করুন';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'জন্ম তারিখ দিন, বছর-মাস-দিনে সঠিক বয়স জানুন। স্কুলে ভর্তির বয়স আর সরকারি চাকরির ৩২ বছরের সীমা এখনই যাচাই করুন।'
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
          বয়স ক্যালকুলেটর: জন্ম তারিখ থেকে নিখুঁত বয়স
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          হালনাগাদ: ডিসেম্বর ২০২৬ · Age Calculator Today সম্পাদকীয় দল কর্তৃক যাচাইকৃত
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          ডিসেম্বর এলেই অনেক বাবা-মায়ের একটাই প্রশ্ন: আমার বাচ্চা কি এবার প্রথম শ্রেণিতে ভর্তির লটারিতে আবেদন করতে পারবে? আর চাকরিপ্রত্যাশীদের প্রশ্ন: বিজ্ঞপ্তির দিনে আমার বয়স কি ৩২ পেরিয়ে গেছে? দুটি ক্ষেত্রেই এক দিনের ভুল হিসাবের মাশুল অনেক বড়।
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          জন্ম তারিখ দিন/মাস/বছর আকারে দিন, আর যে তারিখ পর্যন্ত বয়স লাগবে সেটি বেছে নিন। ক্যালকুলেটর আপনার বয়স বছর, মাস ও দিনে দেখাবে, সঙ্গে মোট দিন আর পরের জন্মদিন কত দিন পর। সব হিসাব হয় আপনার ব্রাউজারেই, জন্ম তারিখ কোথাও সংরক্ষণ করা হয় না।
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              জন্ম তারিখ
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
              শেষ তারিখ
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
              জন্ম সময় (ঐচ্ছিক)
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
                  সঠিক বয়স
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} বছর, {result.months} মাস, {result.days} দিন
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    পরের জন্মদিন: {result.daysUntilBirthday} দিন বাকি
                  </p>
                  <p className="text-slate-600">বার: {result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'মোট মাস', value: result.totalMonths.toLocaleString('en-US') },
                { label: 'মোট সপ্তাহ', value: result.totalWeeks.toLocaleString('en-US') },
                { label: 'মোট দিন', value: result.totalDays.toLocaleString('en-US') },
                { label: 'মোট ঘণ্টা', value: result.totalHours.toLocaleString('en-US') },
                { label: 'মোট মিনিট', value: result.totalMinutes.toLocaleString('en-US') },
                { label: 'মোট সেকেন্ড', value: result.totalSeconds.toLocaleString('en-US') },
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

      {/* উদাহরণ: নিজেই বয়স বের করুন */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">উদাহরণ: নিজেই বয়স বের করুন</h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            ধরা যাক, জন্ম তারিখ ১৬/১২/১৯৯৫, আর আজ ০৩/১২/২০২৬:
          </p>
          <ol className="list-decimal pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>এ বছরের জন্মদিন (১৬ ডিসেম্বর) এখনো আসেনি, তাই: ২০২৬ − ১৯৯৫ − ১ = ৩০ বছর</li>
            <li>১৬/১২/২০২৫ থেকে ১৬/১১/২০২৬: ১১ মাস</li>
            <li>১৬ নভেম্বর থেকে ৩ ডিসেম্বর: ১৭ দিন (নভেম্বর ৩০ দিনের)</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            <strong>ফলাফল:</strong> ৩০ বছর ১১ মাস ১৭ দিন। মাসের ৩০-৩১ দিনের হিসাব মাথায় রাখতে না চাইলে বয়স ক্যালকুলেটর এক নিমিষে কাজটা করে দেবে।
          </p>
        </div>
      </section>

      {/* প্রথম শ্রেণিতে ভর্তি */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          প্রথম শ্রেণিতে ভর্তি: ২০২৭ সালে নতুন নিয়ম
        </h2>
        <p className="text-slate-700 leading-relaxed">
          ২০২৭ শিক্ষাবর্ষের ভর্তি নীতিমালায় প্রথম শ্রেণিতে ভর্তির ন্যূনতম বয়স ৫ বছর থেকে বাড়িয়ে ৬ বছর করা হয়েছে। নিয়ম অনুযায়ী, শিক্ষাবর্ষের ১ জানুয়ারি তারিখে শিশুর বয়স কমপক্ষে ৬ বছর হতে হবে, কিন্তু ৭ বছরের কম। অর্থাৎ ২০২৭ সালে প্রথম শ্রেণিতে ভর্তির জন্য জন্ম হতে হবে ১ জানুয়ারি থেকে ৩১ ডিসেম্বর ২০২০-এর মধ্যে।
        </p>
        <p className="text-slate-700 leading-relaxed">
          যেমন, ২০/০৭/২০২০ তারিখে জন্ম নেওয়া শিশুর বয়স ১ জানুয়ারি ২০২৭-এ হবে ৬ বছর ৫ মাস ১২ দিন, তাই সে আবেদনের যোগ্য। ক্যালকুলেটরে শেষ তারিখ ০১/০১/২০২৭ দিলেই আপনার সন্তানের বয়স নিশ্চিত হয়ে যাবেন।
        </p>
      </section>

      {/* সরকারি চাকরি: ৩২ বছরের সীমা */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">সরকারি চাকরি: ৩২ বছরের সীমা</h2>
        <p className="text-slate-700 leading-relaxed">
          ১৮ নভেম্বর ২০২৪ তারিখে জারি করা অধ্যাদেশ অনুযায়ী সরকারি চাকরিতে প্রবেশের সর্বোচ্চ বয়সসীমা ৩২ বছর। আগে এই সীমা ছিল ৩০ বছর। বয়স গোনা হয় নিয়োগ বিজ্ঞপ্তিতে উল্লেখিত নির্দিষ্ট তারিখ অনুযায়ী, তাই সেই তারিখটিই ক্যালকুলেটরে দিন।
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>উদাহরণ:</strong> জন্ম ১০/০৫/১৯৯৪। বিজ্ঞপ্তিতে নির্ধারিত তারিখ যদি হয় ০১/১২/২০২৬, তবে সেদিন বয়স হবে ৩২ বছর ৬ মাস ২১ দিন, অর্থাৎ সাধারণ প্রার্থী হিসেবে সীমা পেরিয়ে গেছেন। বিশেষ কোটার ছাড় থাকলে তা বিজ্ঞপ্তিতেই লেখা থাকে, তাই মূল বিজ্ঞপ্তি অবশ্যই পড়ে নিন।
        </p>
      </section>

      {/* বাংলাদেশের মানুষের বয়স */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          বাংলাদেশের মানুষের বয়স: আগে ও এখন
        </h2>
        <p className="text-slate-700 leading-relaxed">
          বাংলাদেশ এখনও তরুণদের দেশ। জনশুমারি ও গৃহগণনা ২০২২ অনুযায়ী দেশের প্রায় ৫৭ শতাংশ মানুষের বয়স ২৯ বছরের কম, আর ১৫–২৯ বছর বয়সী তরুণ মোট জনসংখ্যার ২৭.৮২ শতাংশ। তবে চিত্র বদলাচ্ছে। ২০১১ সালে কর্মক্ষম প্রতি ১০০ জনের উপর নির্ভরশীল ছিল ৭৩ জন, ২০২২ সালে তা কমে দাঁড়িয়েছে ৫২.৬৪ জনে। শিশুর সংখ্যা কমছে আর মানুষ বেশি দিন বাঁচছে, তাই ২০২২ সালেই ৫৯ বছরের বেশি বয়সী মানুষ ছিল মোট জনসংখ্যার ৯.২৮ শতাংশ।
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">সূচক</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">জনশুমারি ২০১১</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">জনশুমারি ২০২২</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.metric} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.metric}</td>
                  <td className="py-3 px-4">{row.c2011}</td>
                  <td className="py-3 px-4">{row.c2022}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          উৎস (বয়সভিত্তিক তথ্য): বিবিএস – Key Findings of Population &amp; Housing Census 2022 · বিডিনিউজ২৪ – ৫৭ শতাংশের বয়স ২৯-এর কম
        </p>
      </section>

      {/* সচরাচর জিজ্ঞাসা */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">সচরাচর জিজ্ঞাসা</h2>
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

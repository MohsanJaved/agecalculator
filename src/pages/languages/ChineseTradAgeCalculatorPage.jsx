import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_TW = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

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
    return { error: '出生日期不能晚於截止日期。' };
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

  const nominalAge = ty - by + 1;
  const rocYear = by - 1911;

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
  const nextBirthdayWeekday = WEEKDAYS_TW[nextBirthday.getDay()];

  return {
    years,
    months,
    days,
    nominalAge,
    rocYear,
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

const PENSION_OPTIONS = [
  { method: '提前請領', amount: '每提前1年減給4%', limit: '最多提前5年' },
  { method: '法定年齡請領', amount: '全額', limit: '–' },
  { method: '延後請領', amount: '每延後1年增給4%', limit: '最多延後5年' },
];

const DEMOGRAPHICS = [
  { time: '1993年', metric: '65歲以上占比達高齡化社會門檻', value: '7%' },
  { time: '2018年', metric: '65歲以上占比達高齡社會門檻', value: '14%' },
  { time: '2024年', metric: '年齡中位數', value: '45.1歲' },
  { time: '2025年底', metric: '65歲以上占比', value: '20.06%' },
  { time: '2030年（推估）', metric: '年齡中位數', value: '48.7歲' },
];

const FAQS = [
  {
    q: '實歲和虛歲差在哪？',
    a: '實歲以出生為0歲，每過一次生日加1歲；虛歲則是出生就1歲，每過一個農曆年加1歲。政府文件、法律規定一律以實歲為準。',
  },
  {
    q: '2月29日出生怎麼算？',
    a: '平年沒有2月29日，很多人會在2月28日或3月1日過生日，計算機在任何年份都能算出正確的實歲。',
  },
  {
    q: '我的生日會被儲存嗎？',
    a: '不會。計算完全在你的瀏覽器中進行，不會傳送或保存任何資料。',
  },
];

export default function ChineseTradAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1990-06-20');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = '年齡計算機｜民國年、西元年都能算，實歲虛歲一次搞懂';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        '輸入生日（民國或西元），精準算出實歲幾歲幾個月幾天。還能查國小入學年齡、勞保老年年金65歲請領時點。'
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
          年齡計算機：民國年、西元年都能精準算
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          115年12月更新 · Age Calculator Today 編輯團隊審閱
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          「我是79年次的。」在台灣，這句話比直接說幾歲還常聽到。問題是，網路表單、國外簽證、保險合約不一定用民國年；一不小心把民國79年當成西元1979年，年齡就硬生生多了十一歲。換算公式其實很簡單：西元年 = 民國年 + 1911。
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          輸入生日（年/月/日，民國或西元皆可），計算機會顯示實歲（精確到年、月、天）、虛歲、已經活了幾天，以及距離下次生日還有多久。所有計算都在你的瀏覽器內完成，生日資料不會被儲存。
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              出生日期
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
              截止日期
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
              出生時間（選填）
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
                  實歲（虛歲：{result.nominalAge}歲
                  {result.rocYear > 0 ? ` · 民國${result.rocYear}年次` : ''}）
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years}歲 {result.months}個月 {result.days}天
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    距離下次生日：還有 {result.daysUntilBirthday} 天
                  </p>
                  <p className="text-slate-600">{result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: '總月數', value: result.totalMonths.toLocaleString('zh-TW') },
                { label: '總週數', value: result.totalWeeks.toLocaleString('zh-TW') },
                { label: '總天數', value: result.totalDays.toLocaleString('zh-TW') },
                { label: '總小時', value: result.totalHours.toLocaleString('zh-TW') },
                { label: '總分鐘', value: result.totalMinutes.toLocaleString('zh-TW') },
                { label: '總秒數', value: result.totalSeconds.toLocaleString('zh-TW') },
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

      {/* 實例：自己算一次實歲 */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">實例：自己算一次實歲</h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            生日為 民國79年6月20日（西元1990年），計算到 115年12月3日：
          </p>
          <ol className="list-decimal pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>今年生日（6月20日）已過：115 − 79 = 36歲</li>
            <li>6月20日到11月20日：5個月</li>
            <li>11月20日到12月3日：13天（11月有30天）</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            實歲是 <strong>36歲5個月13天</strong>，虛歲則是 <strong>37歲</strong>。不想自己數大小月，直接用年齡計算機就好。
          </p>
        </div>
      </section>

      {/* 孩子幾時可以讀國小？ */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          孩子幾時可以讀國小？關鍵是9月1日
        </h2>
        <p className="text-slate-700 leading-relaxed">
          台灣的國小入學以 9月1日 為切點：當年9月1日（含當天）以前滿6足歲，就屬於當年9月應入國小的學童。以臺北市114學年度為例，一年級新生是107年9月2日至108年9月1日出生者。依此類推，116學年度的新生就是109年9月2日至110年9月1日出生的孩子。
        </p>
        <p className="text-slate-700 leading-relaxed">
          9月2日出生的孩子，只差一天就要晃到隔年才能入學，這也是「大小月」家長最常問的問題。把生日和當年9月1日輸入計算機，就知道孩子屆時滿幾歲幾個月。
        </p>
      </section>

      {/* 勞保老年年金 */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          勞保老年年金：115年起65歲請領
        </h2>
        <p className="text-slate-700 leading-relaxed">
          勞保老年年金的法定請領年齡逐步提高，自115年1月1日起為65歲，51年次（含）以後出生者一律適用。另外可以選擇提前或延後請領：
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">請領方式</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">年金金額</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">上限</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {PENSION_OPTIONS.map((row) => (
                <tr key={row.method} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.method}</td>
                  <td className="py-3 px-4">{row.amount}</td>
                  <td className="py-3 px-4">{row.limit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          例如民國51年次的勞工，滿65歲是116年；把自己的滿65歲日期設為截止日，就能看到距離請領還有多少天。請領方式一經核付就不能變更，建議先用勞保局的試算服務評估。
        </p>
      </section>

      {/* 台灣人口的年齡 */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          台灣人口的年齡：過去與現在
        </h2>
        <p className="text-slate-700 leading-relaxed">
          台灣老得比想像中快。按世界衛生組織的定義，65歲以上人口超過7%為「高齡化社會」、14%為「高齡社會」、20%為「超高齡社會」。台灣於1993年進入高齡化社會、2018年進入高齡社會，2025年底 65歲以上人口占比達 20.06%，正式進入超高齡社會。年齡中位數在民國113年已達 45.1歲，國發會推估2030年會升至48.7歲。2025年全年新生兒只有10萬7,812人，是人口加速老化的主要原因。
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">時間</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">指標</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">數值</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={`${row.time}-${row.metric}`} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.time}</td>
                  <td className="py-3 px-4">{row.metric}</td>
                  <td className="py-3 px-4">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          資料來源（年齡結構）：聯合新聞網 – 內政部2025年12月戶口統計：65歲以上占 20.06% · 科技新報 – 國發會人口推估（年齡中位數45.1歲、48.7歲） · 主計總處 – 115年常住人口統計
        </p>
      </section>

      {/* 常見問題 */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">常見問題</h2>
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

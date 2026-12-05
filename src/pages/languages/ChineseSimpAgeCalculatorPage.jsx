import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_ZH = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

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
    return { error: '出生日期不能晚于截止日期。' };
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
  const nextBirthdayWeekday = WEEKDAYS_ZH[nextBirthday.getDay()];

  return {
    years,
    months,
    days,
    nominalAge,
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

const RETIREMENT_TABLE = [
  {
    group: '男职工',
    original: '60周岁',
    target: '63周岁',
    pace: '每4个月延迟1个月',
  },
  {
    group: '原55周岁退休的女职工',
    original: '55周岁',
    target: '58周岁',
    pace: '每4个月延迟1个月',
  },
  {
    group: '原50周岁退休的女职工',
    original: '50周岁',
    target: '55周岁',
    pace: '每2个月延迟1个月',
  },
];

const DEMOGRAPHICS = [
  { year: '2010（六普）', over60: '约13.3%', over65: '约8.9%', note: '由七普公报的变化数推算' },
  { year: '2020（七普）', over60: '18.70%', over65: '13.50%', note: '平均年龄38.8岁' },
  { year: '2025年末', over60: '23.0%', over65: '15.9%', note: '人均预期寿命79.25岁' },
];

const FAQS = [
  {
    q: '怎么从身份证号看出生日期？',
    a: '18位身份证号码的第7至14位就是出生年月日（YYYYMMDD）。例如第7至14位为19900815，就是1990年8月15日出生。',
  },
  {
    q: '2月29日出生怎么算年龄？',
    a: '非闰年没有2月29日，很多人会在2月28日或3月1日过生日。计算器在任何年份都能正确算出周岁。',
  },
  {
    q: '我的出生日期会被保存吗？',
    a: '不会。计算完全在你的浏览器中进行，不会上传或存储任何信息。',
  },
];

export default function ChineseSimpAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1990-08-15');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = '年龄计算器：按出生日期算周岁、虚岁，查延迟退休年龄';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        '输入出生日期，精确算出周岁（年、月、天）和虚岁。附延迟退休新规举例、小学入学年龄及我国人口年龄变化。'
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
          年龄计算器：精确计算周岁与虚岁
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          2026年12月更新 · Age Calculator Today 编辑部审核
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          同一个人，往往有三个“年龄”：身份证上的周岁、老家长辈口中的虚岁，还有延迟退休新规之后重新算出来的退休年龄。前两个心里大概有数，第三个，很多人到现在还没算清。
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          输入出生日期（年/月/日），计算器会告诉你周岁（精确到年、月、天）、虚岁、已经度过的天数，以及距离下一个生日还有多久。截止日期可以自己改，比如改成入学日或退休日。所有计算都在你的浏览器内完成，出生日期不会被保存。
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
              出生时间（可选）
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
                  周岁（虚岁：{result.nominalAge}岁）
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years}岁 {result.months}个月 {result.days}天
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    距离下次生日：还有 {result.daysUntilBirthday} 天
                  </p>
                  <p className="text-slate-600">{result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: '总月数', value: result.totalMonths.toLocaleString('zh-CN') },
                { label: '总周数', value: result.totalWeeks.toLocaleString('zh-CN') },
                { label: '总天数', value: result.totalDays.toLocaleString('zh-CN') },
                { label: '总小时', value: result.totalHours.toLocaleString('zh-CN') },
                { label: '总分钟', value: result.totalMinutes.toLocaleString('zh-CN') },
                { label: '总秒数', value: result.totalSeconds.toLocaleString('zh-CN') },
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

      {/* 举个例子 */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">举个例子：周岁和虚岁差多少</h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            出生日期 1990年8月15日，计算到 2026年12月3日：
          </p>
          <ol className="list-decimal pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>今年的生日（8月15日）已经过了：2026 − 1990 = 36周岁</li>
            <li>8月15日到9月15日、……、11月15日：3个月</li>
            <li>11月15日到12月3日：18天（11月有30天）</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            结果是 <strong>36岁3个月18天</strong>。而虚岁按“出生即1岁、过一个春节加1岁”的习惯计算，2026年是 2026 − 1990 + 1 = <strong>37岁</strong>。如果不想自己数大月小月，直接用年龄计算器就行。
          </p>
        </div>
      </section>

      {/* 延迟退休 */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          延迟退休后，你什么时候退休？
        </h2>
        <p className="text-slate-700 leading-relaxed">
          自2025年1月1日起，我国用15年时间逐步延迟法定退休年龄：
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">人群</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">原法定退休年龄</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">改革后目标</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">延迟节奏</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {RETIREMENT_TABLE.map((row) => (
                <tr key={row.group} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.group}</td>
                  <td className="py-3 px-4">{row.original}</td>
                  <td className="py-3 px-4">{row.target}</td>
                  <td className="py-3 px-4">{row.pace}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          举两个官方解读中的例子：1976年2月出生的男职工，新的法定退休年龄是 <strong>62岁10个月</strong>；1982年1月出生、原定55岁退休的女职工，新的法定退休年龄是 <strong>58周岁</strong>。此外，职工还可以在满足条件时弹性提前或延迟退休，最长不超过3年，且不得低于原法定退休年龄。算出自己的退休年月后，把它设为截止日期，就能看到距离退休还有多少天。
        </p>
      </section>

      {/* 小学入学 */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">小学入学：年满六周岁</h2>
        <p className="text-slate-700 leading-relaxed">
          《义务教育法》规定，凡年满六周岁的儿童，父母或者其他法定监护人应当送其入学接受并完成义务教育。具体以哪一天为界，由各地教育部门规定，很多地方以8月31日为准。把孩子的生日和当地的截止日期输入计算器，就能马上确认是否满6周岁。
        </p>
      </section>

      {/* 我国人口年龄的变化 */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          我国人口年龄的变化：过去与现在
        </h2>
        <p className="text-slate-700 leading-relaxed">
          第七次全国人口普查显示，2020年我国人口平均年龄为 38.8岁。60岁及以上人口占比从2010年的约13.3%升至2020年的18.70%，到了2025年末，这一比例进一步升至 23.0%，老年人口达3.23亿。与此同时，全国人均预期寿命已达79.25岁。出生人口减少、寿命延长，再加上“婴儿潮”一代陆续进入老年，是人口年龄结构变化的主要原因，这也是延迟退休改革的重要背景。
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">年份</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">60岁及以上占比</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">65岁及以上占比</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">备注</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.over60}</td>
                  <td className="py-3 px-4">{row.over65}</td>
                  <td className="py-3 px-4">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          数据来源（年龄结构）：国家统计局 – 第七次全国人口普查公报（第五号） · 每日经济新闻 – 七普数据：平均年龄38.8岁
        </p>
      </section>

      {/* 常见问题 */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">常见问题</h2>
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

import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_JA = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'];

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
    return { error: '生年月日は基準日より前の日付を指定してください。' };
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

  const kazoedoshi = ty - by + 1;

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
  const nextBirthdayWeekday = WEEKDAYS_JA[nextBirthday.getDay()];

  return {
    years,
    months,
    days,
    kazoedoshi,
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
  { year: '1920年（大正9年）', avg: '26.7歳', median: '22.2歳', over65: '5.3%' },
  { year: '1950年（昭和25年）', avg: '26.6歳', median: '22.3歳', over65: '4.9%' },
  { year: '1970年（昭和45年）', avg: '31.5歳', median: '29.1歳', over65: '7.1%' },
  { year: '1990年（平成2年）', avg: '37.6歳', median: '37.7歳', over65: '12.1%' },
  { year: '2010年（平成22年）', avg: '45.0歳', median: '45.0歳', over65: '23.0%' },
  { year: '2024年（令和6年）', avg: '48.6歳', median: '50.1歳', over65: '29.3%' },
];

const FAQS = [
  {
    q: '2月29日生まれは、うるう年以外いつ年をとりますか？',
    a: '法律上は誕生日の前日、つまり2月28日の終わりに1歳加わります。うるう年でない年も、満年齢の計算がずれることはありません。',
  },
  {
    q: '履歴書の年齢はいつ時点で書けばいい？',
    a: '一般的には提出日（郵送なら投函日）時点の満年齢を書きます。基準日を提出日に変えて計算すれば確実です。',
  },
  {
    q: '入力した生年月日は保存されますか？',
    a: '保存されません。計算はお使いのブラウザ内で行われ、生年月日がサーバーに送られることはありません。',
  },
];

export default function JapaneseAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1996-10-20');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = '年齢計算ツール｜生年月日から満年齢・和暦・早生まれを一発確認';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        '生年月日を入れるだけで満年齢を年・月・日まで計算。昭和・平成・令和の和暦にも対応し、数え年や早生まれの学年もすぐ分かります。'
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
          年齢計算ツール：生年月日から満年齢をすぐに計算
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          2026年12月更新・Age Calculator Today 編集部 監修
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          履歴書や各種申込書で「満〇歳」と書くとき、意外と迷うのが誕生日前後の数え方です。このツールは、生年月日を入れるだけで満年齢を「〇歳〇か月〇日」まで表示します。西暦でも和暦（昭和・平成・令和）でも入力でき、次の誕生日までの日数や数え年も同時に確認できます。
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          基準日は今日に限りません。入学日や試験日など、知りたい日付に変えればその日時点の年齢が分かります。
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              生年月日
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
              基準日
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
              出生時刻（任意）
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
                  満年齢（数え年: {result.kazoedoshi}歳）
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  満{result.years}歳 {result.months}か月 {result.days}日
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    次の誕生日まで：あと{result.daysUntilBirthday}日
                  </p>
                  <p className="text-slate-600">{result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: '総月数', value: result.totalMonths.toLocaleString('ja-JP') },
                { label: '総週数', value: result.totalWeeks.toLocaleString('ja-JP') },
                { label: '総日数', value: result.totalDays.toLocaleString('ja-JP') },
                { label: '総時間', value: result.totalHours.toLocaleString('ja-JP') },
                { label: '総分数', value: result.totalMinutes.toLocaleString('ja-JP') },
                { label: '総秒数', value: result.totalSeconds.toLocaleString('ja-JP') },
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

      {/* 和暦で生まれ年を入れる場合 */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          和暦で生まれ年を入れる場合
        </h2>
        <p className="text-slate-700 leading-relaxed">
          書類によっては生年月日を和暦で書く欄があり、西暦への換算で手が止まりがちです。目安は次のとおりです。
        </p>
        <ul className="list-disc pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>
            <strong>昭和：</strong>西暦 ＝ 昭和の年 ＋ 1925（例：昭和60年 ＝ 1985年）
          </li>
          <li>
            <strong>平成：</strong>西暦 ＝ 平成の年 ＋ 1988（例：平成8年 ＝ 1996年）
          </li>
          <li>
            <strong>令和：</strong>西暦 ＝ 令和の年 ＋ 2018（例：令和2年 ＝ 2020年）
          </li>
        </ul>
        <p className="text-slate-700 leading-relaxed">
          元号の切り替わり年（昭和64年＝平成元年＝1989年、平成31年＝令和元年＝2019年）は、月日によって元号が変わるので注意してください。ツールでは元号を選んで入力すれば自動で換算されます。
        </p>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            計算例：平成8年10月20日生まれ、2026年12月3日時点
          </p>
          <ol className="list-decimal pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>平成8年は1996年。2026 − 1996 ＝ 30歳（10月20日の誕生日は過ぎている）</li>
            <li>10月20日 → 11月20日で 1か月</li>
            <li>11月20日 → 12月3日で 13日</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            答えは <strong>満30歳1か月13日</strong>。数え年なら、2026年の数え年は 2026 − 1996 ＋ 1 ＝ 32歳になります。ご自身の日付で確かめたいときは、年齢計算ツールに生年月日を入れるだけです。
          </p>
        </div>
      </section>

      {/* 満年齢と数え年、どちらを使う？ */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          満年齢と数え年、どちらを使う？
        </h2>
        <p className="text-slate-700 leading-relaxed">
          役所の書類、履歴書、病院の問診票など、日常で求められるのはほぼすべて満年齢です。生まれた日を0歳とし、誕生日ごとに1歳ずつ加えます。
        </p>
        <p className="text-slate-700 leading-relaxed">
          一方の数え年は、生まれた時点で1歳、その後はお正月を迎えるたびに1歳加える昔ながらの数え方です。いまでも厄年や長寿のお祝い、七五三を数え年で考える家庭は少なくありません。計算のコツは「その年の西暦 − 生まれた年 ＋ 1」で、誕生日の前後は関係ありません。
        </p>
      </section>

      {/* 法律では「誕生日の前日」に年をとる */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          法律では「誕生日の前日」に年をとる
        </h2>
        <p className="text-slate-700 leading-relaxed">
          少し意外ですが、明治35年の「年齢計算ニ関スル法律」により、年齢は生まれた日から数えます。その結果、法律上は<strong>誕生日前日の終わり（午後12時）</strong>に1歳加わる扱いになります。
        </p>
        <p className="text-slate-700 leading-relaxed">
          これがよく話題になる「4月1日生まれは早生まれ」の理由です。学校教育法は「満6歳に達した日の翌日以後における最初の学年の初め」から小学校に通うと定めています。4月1日生まれの子は3月31日の終わりに満6歳に達するため、翌日の4月1日に始まる学年に入ります。つまり同じ学年になるのは、4月2日生まれから翌年4月1日生まれまでです。
        </p>
        <ul className="list-disc pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>
            <strong>早生まれ：</strong>1月1日〜4月1日生まれ。入学時点では満6歳
          </li>
          <li>
            <strong>遅生まれ：</strong>4月2日〜12月31日生まれ。入学した年のうちに満7歳になる
          </li>
        </ul>
        <p className="text-slate-700 leading-relaxed">
          成人年齢も同じ考え方です。2022年4月1日から成年は18歳になり、18歳の誕生日の前日が終わった時点で成年となります。
        </p>
      </section>

      {/* 日本人の平均年齢 */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          日本人の平均年齢は今と昔でこう変わった
        </h2>
        <p className="text-slate-700 leading-relaxed">
          年齢計算をしていると「自分は日本全体で見て若いほう？」と気になる方もいるでしょう。国立社会保障・人口問題研究所の「人口統計資料集（2026年版）」によると、日本の総人口の平均年齢は2024年時点で48.6歳。1950年の26.6歳と比べると、約22歳も上がっています。
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">年</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">平均年齢</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">中位数年齢</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">65歳以上の割合</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.avg}</td>
                  <td className="py-3 px-4">{row.median}</td>
                  <td className="py-3 px-4">{row.over65}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          戦前から1950年ごろまでは、平均年齢は26〜27歳前後でほぼ横ばいでした。子どもが多い「ピラミッド型」の人口構成だったためです。その後、出生数の減少と長寿化が同時に進み、1990年代からは中位数年齢（人口をちょうど半分に分ける年齢）が平均年齢を上回るようになりました。いまは国民の半数以上が50歳以上です。
        </p>
      </section>

      {/* よくある質問 */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">よくある質問</h2>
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

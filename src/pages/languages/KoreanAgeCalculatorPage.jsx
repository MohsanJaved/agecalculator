import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_KO = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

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
    return { error: '생년월일은 기준일보다 이후 날짜일 수 없습니다.' };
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

  const yeonAge = ty - by;
  const koreanAge = ty - by + 1;
  const insuranceAge = months >= 6 ? years + 1 : years;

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
  const nextBirthdayWeekday = WEEKDAYS_KO[nextBirthday.getDay()];

  return {
    years,
    months,
    days,
    yeonAge,
    koreanAge,
    insuranceAge,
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

const AGE_TYPES = [
  {
    type: '만 나이',
    method: '태어난 날 0세, 생일마다 1세 추가',
    usage: '법령·계약·공문서 (기본 원칙)',
  },
  {
    type: '연 나이',
    method: '올해 연도 − 출생 연도',
    usage: '병역, 술·담배 구매 연령 등 일부 법령',
  },
  {
    type: '세는 나이',
    method: '올해 연도 − 출생 연도 + 1',
    usage: '법적 효력 없음, 일상 대화에서만',
  },
];

const DEMOGRAPHICS = [
  { year: '1970년', avg: '23.6세', median: '18.5세' },
  { year: '1980년', avg: '25.9세', median: '21.8세' },
  { year: '1990년', avg: '29.5세', median: '27.0세' },
  { year: '2000년', avg: '33.1세', median: '31.8세' },
  { year: '2020년', avg: '–', median: '43.7세' },
  { year: '2023년', avg: '44.8세 (주민등록 기준)', median: '–' },
];

const FAQS = [
  {
    q: '만 나이는 생일 당일에 바뀌나요, 전날에 바뀌나요?',
    a: '생일 당일에 1세가 늘어난다고 보면 됩니다. 계산기에서도 기준일이 생일과 같으면 한 살 더 먹은 나이로 표시됩니다.',
  },
  {
    q: '이력서나 지원서에는 어떤 나이를 쓰나요?',
    a: '별도 안내가 없으면 만 나이를 씁니다. 마감일 기준 나이가 필요하다면 기준일을 마감일로 바꿔 계산하세요.',
  },
  {
    q: '입력한 생년월일은 저장되나요?',
    a: '아니요. 계산은 사용 중인 브라우저 안에서만 이루어지며, 생년월일이 서버로 전송되거나 저장되지 않습니다.',
  },
];

export default function KoreanAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1993-09-15');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = '만 나이 계산기｜생년월일로 만 나이·연 나이·보험나이 한 번에';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        '생년월일만 넣으면 만 나이를 년·개월·일까지 계산합니다. 만 나이 통일법 이후에도 남아 있는 연 나이, 세는 나이, 보험나이까지 바로 비교해 보세요.'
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
          만 나이 계산기: 생년월일로 정확한 나이 계산
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          2026년 12월 업데이트 · Age Calculator Today 편집팀 검수
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          2023년 6월 28일부터 법과 공문서의 나이는 원칙적으로 만 나이로 통일됐습니다. 그런데 막상 서류를 쓰거나 보험에 가입하려고 하면 &quot;그래서 내가 몇 살이지?&quot; 하고 다시 헷갈리기 쉽습니다. 생년월일을 입력하면 이 계산기가 만 나이를 년·개월·일 단위로 보여 주고, 연 나이와 세는 나이도 함께 표시합니다.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          기준일은 오늘이 아니어도 됩니다. 입사 지원 마감일이나 계약일처럼 필요한 날짜로 바꾸면 그날 기준 나이가 바로 나옵니다.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              생년월일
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
              기준일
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
              출생 시간 (선택)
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
                  만 나이 (연 나이 {result.yeonAge}세 · 세는 나이 {result.koreanAge}세 · 보험나이 {result.insuranceAge}세)
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  만 {result.years}세 {result.months}개월 {result.days}일
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    다음 생일까지: {result.daysUntilBirthday}일 남음
                  </p>
                  <p className="text-slate-600">{result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: '총 개월', value: result.totalMonths.toLocaleString('ko-KR') },
                { label: '총 주수', value: result.totalWeeks.toLocaleString('ko-KR') },
                { label: '총 일수', value: result.totalDays.toLocaleString('ko-KR') },
                { label: '총 시간', value: result.totalHours.toLocaleString('ko-KR') },
                { label: '총 분', value: result.totalMinutes.toLocaleString('ko-KR') },
                { label: '총 초', value: result.totalSeconds.toLocaleString('ko-KR') },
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

      {/* 한국에서 쓰는 세 가지 나이 */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          한국에서 쓰는 세 가지 나이
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">구분</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">계산 방법</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">주로 쓰이는 곳</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {AGE_TYPES.map((row) => (
                <tr key={row.type} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.type}</td>
                  <td className="py-3 px-4">{row.method}</td>
                  <td className="py-3 px-4">{row.usage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            계산 예시: 1993년 9월 15일생, 2026년 12월 3일 기준
          </p>
          <ol className="list-decimal pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>올해 생일(9월 15일)이 지났으므로 2026 − 1993 = 만 33세</li>
            <li>9월 15일 → 11월 15일: 2개월</li>
            <li>11월 15일 → 12월 3일: 18일</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            결과는 <strong>만 33세 2개월 18일</strong>입니다. 같은 사람의 연 나이는 33세, 세는 나이는 34세입니다. 생일이 아직 안 지났다면 연도 차이에서 1을 빼면 된다는 것만 기억해 두면, 웬만한 경우는 암산으로도 확인할 수 있습니다. 날짜가 복잡할 땐 만 나이 계산기에 생년월일만 넣으세요.
          </p>
        </div>
      </section>

      {/* 만 나이 통일법 이후에도 '연 나이'가 남은 곳 */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          만 나이 통일법 이후에도 &apos;연 나이&apos;가 남은 곳
        </h2>
        <p className="text-slate-700 leading-relaxed">
          민법 제158조와 행정기본법 제7조의2가 개정되면서 나이는 출생일을 포함해 만 나이로 계산하고, 1세 미만은 개월 수로도 표시할 수 있게 됐습니다. 다만 다른 법령에 특별한 규정이 있으면 그 규정이 우선합니다. 그래서 아래 경우는 지금도 생일과 관계없이 출생 연도로 따집니다.
        </p>
        <ul className="list-disc pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>
            <strong>술·담배 구매:</strong> 청소년보호법은 연 나이 기준입니다. 생일이 지나지 않았어도 만 19세가 되는 해의 1월 1일부터 구매할 수 있습니다.
          </li>
          <li>
            <strong>병역:</strong> 병역법상 징병검사·입영 대상도 연 나이로 정해집니다.
          </li>
          <li>
            <strong>초등학교 입학:</strong> 만 6세가 된 해의 다음 해 3월 1일에 입학합니다. 생일이 1월이든 12월이든 같은 해에 태어나면 같은 학년입니다.
          </li>
        </ul>
      </section>

      {/* 보험나이는 또 다르다 */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">보험나이는 또 다르다</h2>
        <p className="text-slate-700 leading-relaxed">
          보험사는 만 나이를 반올림한 보험나이를 씁니다. 계약일 기준 만 나이에서 6개월 미만은 버리고, 6개월 이상이면 1세를 올립니다. 이후에는 계약 해당일마다 보험나이가 올라갑니다.
        </p>
        <p className="text-slate-700 leading-relaxed">
          예를 들어 1990년 4월 10일생이 2026년 12월 3일에 가입하면 만 나이는 36세 7개월 23일입니다. 6개월을 넘겼으므로 보험나이는 37세가 됩니다. 보험료는 보험나이에 따라 달라지므로, 상령일(보험나이가 바뀌는 날) 전에 가입하면 보험료가 조금 낮을 수 있습니다.
        </p>
      </section>

      {/* 한국인의 평균 나이 */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          한국인의 평균 나이, 예전과 지금
        </h2>
        <p className="text-slate-700 leading-relaxed">
          한국은 세계에서 가장 빠르게 나이 든 나라 중 하나입니다. 통계청 자료에 따르면 1970년 한국인의 평균 연령은 23.6세, 중위연령(인구를 나이순으로 세웠을 때 정가운데 사람의 나이)은 18.5세에 불과했습니다. 국민 절반이 10대였던 셈입니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">연도</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">평균 연령</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">중위연령</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.avg}</td>
                  <td className="py-3 px-4">{row.median}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          50여 년 사이 평균 연령이 20세 넘게 올라간 가장 큰 이유는 출산율 감소입니다. 여기에 기대수명이 늘면서 고령 인구 비중도 커졌고, 2025년 말 주민등록 인구 중 65세 이상은 21.21%로 이미 다섯 명 중 한 명꼴입니다. 1970년에는 &apos;젊은 나라&apos;의 기준이 10대였다면, 지금은 인구의 절반이 40대 중반 이상입니다.
        </p>
      </section>

      {/* 자주 묻는 질문 */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">자주 묻는 질문</h2>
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

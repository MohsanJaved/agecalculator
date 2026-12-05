import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_VI = [
  'Chủ nhật',
  'Thứ hai',
  'Thứ ba',
  'Thứ tư',
  'Thứ năm',
  'Thứ sáu',
  'Thứ bảy',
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
    return { error: 'Ngày sinh không thể sau ngày kết thúc.' };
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

  const tuoiMu = ty - by + 1;
  const tuoiTheoNam = ty - by;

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
  const nextBirthdayWeekday = WEEKDAYS_VI[nextBirthday.getDay()];

  return {
    years,
    months,
    days,
    tuoiMu,
    tuoiTheoNam,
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

const AGE_METHODS = [
  {
    type: 'Tuổi thật (tuổi dương lịch)',
    formula: 'Tính theo ngày sinh, qua sinh nhật mới thêm 1 tuổi',
    usage: 'Giấy tờ, hợp đồng, hồ sơ xin việc',
  },
  {
    type: 'Tuổi mụ',
    formula: 'Năm hiện tại − năm sinh + 1, thêm tuổi vào dịp Tết',
    usage: 'Cưới hỏi, xét tuổi, làm nhà theo phong tục',
  },
  {
    type: 'Tuổi tính theo năm',
    formula: 'Năm hiện tại − năm sinh',
    usage: 'Tuyển sinh các cấp học',
  },
];

const RETIREMENT_ROADMAP = [
  { year: '2025', male: '61 tuổi 3 tháng', female: '56 tuổi 8 tháng' },
  { year: '2026', male: '61 tuổi 6 tháng', female: '57 tuổi' },
  { year: '2028', male: '62 tuổi', female: '58 tuổi' },
  { year: 'Từ 2035', male: '62 tuổi', female: '60 tuổi' },
];

const DEMOGRAPHICS = [
  { metric: 'Tuổi thọ trung bình', before: '65,2 tuổi (1989)', now: '74,7 tuổi' },
  { metric: 'Người từ 60 tuổi trở lên', before: '11,4 triệu (2019)', now: '14,2 triệu' },
  { metric: 'Trẻ em dưới 15 tuổi', before: '24,3% (2019)', now: '23,3%' },
  { metric: 'Người từ 65 tuổi trở lên', before: '7,7% (2019)', now: '9,3%' },
];

const FAQS = [
  {
    q: 'Tôi sinh ngày 29/2, tuổi của tôi được tính thế nào?',
    a: 'Những năm không nhuận, nhiều người tổ chức sinh nhật vào 28/2 hoặc 1/3. Công cụ vẫn tính đúng tuổi của bạn trong mọi năm, dù năm đó có nhuận hay không.',
  },
  {
    q: 'Tuổi mụ có giá trị pháp lý không?',
    a: 'Không. Tuổi ghi trong giấy tờ và dùng trong các quy định pháp luật là tuổi thật, tính theo ngày sinh dương lịch. Tuổi mụ chỉ dùng theo phong tục.',
  },
  {
    q: 'Dữ liệu của tôi có bị lưu không?',
    a: 'Không. Phép tính được thực hiện trong trình duyệt của bạn, ngày sinh không được gửi đi hay lưu trữ.',
  },
];

export default function VietnameseAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('2000-12-25');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Tính tuổi theo ngày sinh: tuổi thật, tuổi mụ chính xác';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Tính tuổi chính xác theo năm, tháng, ngày từ ngày sinh. So sánh tuổi thật với tuổi mụ, xem tuổi vào lớp 1 và lộ trình tuổi nghỉ hưu mới nhất.'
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
          Tính tuổi theo ngày sinh: bạn thật sự bao nhiêu tuổi?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Cập nhật tháng 12/2026 · Kiểm duyệt bởi ban biên tập Age Calculator Today
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Hỏi &quot;Em bao nhiêu tuổi?&quot; ở Việt Nam, bạn có thể nhận ba câu trả lời khác nhau cho cùng một người: tuổi ghi trong giấy tờ, tuổi mụ bà nội hay nói, và tuổi &quot;tính theo năm&quot; khi đi học. Với người sinh cuối năm, tuổi mụ có thể &quot;già&quot; hơn tuổi thật tới gần hai tuổi.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Nhập ngày sinh theo dạng ngày/tháng/năm, công cụ sẽ cho bạn tuổi chính xác theo năm, tháng và ngày, tổng số ngày đã sống và số ngày còn lại đến sinh nhật kế tiếp. Bạn cũng có thể đổi ngày kết thúc, ví dụ ngày khai giảng hoặc ngày nộp hồ sơ. Mọi phép tính diễn ra ngay trên trình duyệt, ngày sinh của bạn không được lưu lại.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Ngày sinh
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
              Ngày kết thúc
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
              Giờ sinh (không bắt buộc)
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
                  Tuổi thật (Tuổi mụ: {result.tuoiMu} tuổi · Theo năm: {result.tuoiTheoNam} tuổi)
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} tuổi {result.months} tháng {result.days} ngày
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Sinh nhật kế tiếp: còn {result.daysUntilBirthday} ngày
                  </p>
                  <p className="text-slate-600">Rơi vào {result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Tổng tháng', value: result.totalMonths.toLocaleString('vi-VN') },
                { label: 'Tổng tuần', value: result.totalWeeks.toLocaleString('vi-VN') },
                { label: 'Tổng ngày', value: result.totalDays.toLocaleString('vi-VN') },
                { label: 'Tổng giờ', value: result.totalHours.toLocaleString('vi-VN') },
                { label: 'Tổng phút', value: result.totalMinutes.toLocaleString('vi-VN') },
                { label: 'Tổng giây', value: result.totalSeconds.toLocaleString('vi-VN') },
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

      {/* Tuổi thật và tuổi mụ */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Tuổi thật và tuổi mụ: ví dụ cụ thể
        </h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Một người sinh ngày 25/12/2000, tính đến ngày 03/12/2026:
          </p>
          <ol className="list-decimal pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>Sinh nhật năm nay (25/12) chưa tới, nên: 2026 − 2000 − 1 = 25 tuổi</li>
            <li>Từ 25/12/2025 đến 25/11/2026: 11 tháng</li>
            <li>Từ 25/11 đến 03/12: 8 ngày (tháng 11 có 30 ngày)</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            <strong>Tuổi thật:</strong> 25 tuổi 11 tháng 8 ngày. Trong khi đó, tuổi mụ của người này là 2026 − 2000 + 1 = <strong>27 tuổi</strong>.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Cách tính</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Công thức</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Dùng khi nào</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {AGE_METHODS.map((row) => (
                <tr key={row.type} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.type}</td>
                  <td className="py-3 px-4">{row.formula}</td>
                  <td className="py-3 px-4">{row.usage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Không muốn tự mình đếm tháng 30 hay 31 ngày? Chỉ cần nhập ngày sinh vào công cụ tính tuổi.
        </p>
      </section>

      {/* Con sinh tháng 12 */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Con sinh tháng 12 có được vào lớp 1 cùng bạn không?
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Có. Theo Luật Giáo dục 2019, tuổi vào lớp một là 06 tuổi và được tính theo năm, không xét ngày hay tháng sinh. Vì vậy trẻ sinh năm 2020, dù sinh tháng 1 hay tháng 12, đều vào lớp 1 trong năm học 2026–2027.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Một bé sinh ngày 31/12/2020, vào ngày khai giảng 05/09/2026 thực tế mới 5 tuổi 8 tháng 5 ngày. Đó là lý do trong cùng một lớp, các bé có thể chênh nhau gần tròn một tuổi.
        </p>
      </section>

      {/* Tuổi nghỉ hưu */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Tuổi nghỉ hưu đang tăng dần theo lộ trình
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Theo Bộ luật Lao động 2019 và Nghị định 135/2020/NĐ-CP, tuổi nghỉ hưu của người lao động trong điều kiện bình thường tăng mỗi năm 3 tháng với nam và 4 tháng với nữ, cho đến khi đạt 62 tuổi (nam, năm 2028) và 60 tuổi (nữ, năm 2035).
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Năm nghỉ hưu</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Lao động nam</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Lao động nữ</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {RETIREMENT_ROADMAP.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.male}</td>
                  <td className="py-3 px-4">{row.female}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Muốn biết còn bao lâu nữa đến lúc nghỉ hưu, hãy đặt thời điểm đó làm ngày kết thúc trong công cụ tính tuổi.
        </p>
      </section>

      {/* Người Việt đang già đi nhanh hơn */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Người Việt đang già đi nhanh hơn
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Việt Nam vẫn trong thời kỳ &quot;cơ cấu dân số vàng&quot;, nhưng các con số của Tổng cục Thống kê cho thấy dân số đang già đi rõ rệt. Theo Điều tra dân số và nhà ở giữa kỳ 2024, số người từ 60 tuổi trở lên đã lên tới 14,2 triệu, tăng 2,8 triệu người chỉ sau 5 năm. Tỷ trọng trẻ em dưới 15 tuổi giảm còn 23,3%, còn nhóm từ 65 tuổi trở lên tăng lên 9,3%. Cùng lúc đó, tuổi thọ trung bình đã tăng từ 65,2 tuổi năm 1989 lên 74,7 tuổi năm 2024. Theo dự báo, khoảng năm 2034 số người cao tuổi sẽ vượt số trẻ em.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Chỉ tiêu</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Trước đây</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Hiện nay (2024)</th>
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

      {/* Câu hỏi thường gặp */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Câu hỏi thường gặp</h2>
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

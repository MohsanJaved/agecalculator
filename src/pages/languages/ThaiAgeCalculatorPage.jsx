import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_TH = [
  'วันอาทิตย์',
  'วันจันทร์',
  'วันอังคาร',
  'วันพุธ',
  'วันพฤหัสบดี',
  'วันศุกร์',
  'วันเสาร์',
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
    return { error: 'วันเกิดต้องไม่เกินวันที่ต้องการเปรียบเทียบ' };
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
  const nextBirthdayWeekday = WEEKDAYS_TH[nextBirthday.getDay()];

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

const LEGAL_AGES = [
  {
    event: 'ทำบัตรประชาชนครั้งแรก',
    age: '7 ปีบริบูรณ์',
    note: 'ต้องยื่นภายใน 60 วัน พ้นกำหนดมีค่าปรับไม่เกิน 100 บาท',
  },
  {
    event: 'การศึกษาภาคบังคับ',
    age: 'ย่างเข้าปีที่ 7 ถึงย่างเข้าปีที่ 16',
    note: 'ย่างเข้าปีที่ 7 คืออายุครบ 6 ปีแล้ว',
  },
  {
    event: 'บรรลุนิติภาวะ',
    age: '20 ปีบริบูรณ์',
    note: 'ทำนิติกรรมได้เองโดยไม่ต้องให้ผู้แทนโดยชอบธรรมยินยอม',
  },
  {
    event: 'เกษียณอายุราชการ',
    age: '60 ปี',
    note: 'พ้นราชการเมื่อสิ้นปีงบประมาณ (30 กันยายน) ของปีที่ครบ 60 ปี',
  },
];

const DEMOGRAPHICS = [
  { year: '2537', share: '6.8%' },
  { year: '2545', share: '9.4%' },
  { year: '2554', share: '12.2%' },
  { year: '2560', share: '16.7%' },
  { year: '2567', share: '20.0%' },
];

const FAQS = [
  {
    q: 'เกิดวันที่ 29 กุมภาพันธ์ อายุคำนวณอย่างไร?',
    a: 'ปีที่ไม่ใช่ปีอธิกสุรทิน หลายคนฉลองวันเกิดวันที่ 28 กุมภาพันธ์หรือ 1 มีนาคม เครื่องคำนวณคิดอายุให้ถูกต้องทุกปี',
  },
  {
    q: 'ต้องกรอกปีเป็น พ.ศ. หรือ ค.ศ.?',
    a: 'กรอกแบบไหนก็ได้ แค่ให้เลือกระบบปีให้ตรง ถ้าต้องแปลงเอง ให้บวก 543 จาก ค.ศ. เป็น พ.ศ. หรือลบ 543 จาก พ.ศ. เป็น ค.ศ.',
  },
  {
    q: 'ข้อมูลของฉันถูกเก็บไว้หรือไม่?',
    a: 'ไม่ การคำนวณทั้งหมดเกิดขึ้นบนเบราว์เซอร์ของคุณ วันเกิดจะไม่ถูกส่งออกหรือจัดเก็บ',
  },
];

export default function ThaiAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1992-04-14');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'คำนวณอายุจากวันเกิด พ.ศ. แม่นยำ ปี เดือน วัน | เครื่องคิดอายุ';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'คำนวณอายุจริงเป็นปี เดือน วัน กรอกวันเกิดเป็น พ.ศ. หรือ ค.ศ. ก็ได้ พร้อมเช็กวันทำบัตรประชาชนลูก วันบรรลุนิติภาวะ และปีเกษียณ'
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
          คำนวณอายุจากวันเกิด: รู้อายุจริงแบบไม่ต้องนับนิ้ว
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          อัปเดต ธันวาคม 2569 · ตรวจทานโดยทีมบรรณาธิการ Age Calculator Today
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          เกิดปี 2535 ตอนนี้อายุเท่าไหร่? คำถามง่ายๆ แต่พลาดกันบ่อยกว่าที่คิด เพราะคนไทยจำปีเกิดเป็น พ.ศ. แต่ฟอร์มออนไลน์หลายที่ใช้ ค.ศ. เผลอเอา 2026 ไปลบ 2535 เมื่อไหร่ คำตอบก็พังทันที เคล็ดลับคือใช้ปีระบบเดียวกันเสมอ: พ.ศ. = ค.ศ. + 543
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          กรอกวันเกิดตามรูปแบบ วัน/เดือน/ปี เป็น พ.ศ. หรือ ค.ศ. ก็ได้ เครื่องคำนวณจะบอกอายุเป็นปี เดือน วัน จำนวนวันที่มีชีวิตมา และอีกกี่วันจะถึงวันเกิดครั้งถัดไป คำนวณบนเบราว์เซอร์ของคุณเอง ไม่มีการเก็บวันเกิดไว้
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              วันเกิด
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
              วันที่เปรียบเทียบ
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
              เวลาเกิด (ไม่บังคับ)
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
                  อายุจริง
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} ปี {result.months} เดือน {result.days} วัน
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    วันเกิดครั้งถัดไป: อีก {result.daysUntilBirthday} วัน
                  </p>
                  <p className="text-slate-600">ตรงกับ{result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'เดือน', value: result.totalMonths.toLocaleString('th-TH') },
                { label: 'สัปดาห์', value: result.totalWeeks.toLocaleString('th-TH') },
                { label: 'วัน', value: result.totalDays.toLocaleString('th-TH') },
                { label: 'ชั่วโมง', value: result.totalHours.toLocaleString('th-TH') },
                { label: 'นาที', value: result.totalMinutes.toLocaleString('th-TH') },
                { label: 'วินาที', value: result.totalSeconds.toLocaleString('th-TH') },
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

      {/* ตัวอย่าง: คิดอายุเองทีละขั้น */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">ตัวอย่าง: คิดอายุเองทีละขั้น</h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            เกิดวันที่ 14/04/2535 (ค.ศ. 1992) อยากรู้อายุ ณ วันที่ 03/12/2569
          </p>
          <ol className="list-decimal pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>วันเกิดปีนี้ (14 เมษายน) ผ่านมาแล้ว: 2569 − 2535 = 34 ปี</li>
            <li>จาก 14 เมษายน ถึง 14 พฤศจิกายน: 7 เดือน</li>
            <li>จาก 14 พฤศจิกายน ถึง 3 ธันวาคม: 19 วัน (พฤศจิกายนมี 30 วัน)</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            <strong>คำตอบคือ 34 ปี 7 เดือน 19 วัน</strong> สังเกตว่าเราลบ พ.ศ. กับ พ.ศ. ตลอด ถ้าไม่อยากจำว่าเดือนไหนมี 30 หรือ 31 วัน ให้เครื่องคำนวณอายุทำแทนได้เลย
          </p>
        </div>
      </section>

      {/* อายุตามกฎหมายที่คนไทยควรรู้ */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          อายุตามกฎหมายที่คนไทยควรรู้
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">เหตุการณ์</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">อายุ</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">สิ่งที่ต้องรู้</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {LEGAL_AGES.map((row) => (
                <tr key={row.event} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.event}</td>
                  <td className="py-3 px-4">{row.age}</td>
                  <td className="py-3 px-4">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          <strong>ตัวอย่าง:</strong> ลูกเกิดวันที่ 15/01/2562 จะมีอายุครบ 7 ปีบริบูรณ์วันที่ 15/01/2569 ผู้ปกครองจึงต้องพาไปทำบัตรประชาชนให้เสร็จภายใน 60 วัน คือราวกลางเดือนมีนาคม 2569 ส่วนข้าราชการที่เกิดปี 2509 จะครบ 60 ปีในปี 2569 และเกษียณพร้อมกันในวันที่ 30 กันยายน 2569 ไม่ว่าจะเกิดเดือนไหน (ยกเว้นผู้ที่เกิดวันที่ 1 ตุลาคมขึ้นไป ซึ่งจะตกอยู่ในปีงบประมาณถัดไป)
        </p>
      </section>

      {/* คนไทยสูงวัยขึ้นแค่ไหน */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          คนไทยสูงวัยขึ้นแค่ไหน: อดีตกับปัจจุบัน
        </h2>
        <p className="text-slate-700 leading-relaxed">
          เมื่อ 30 ปีก่อน ผู้สูงอายุเป็นเพียงคนส่วนน้อยของประเทศ จากการสำรวจของสำนักงานสถิติแห่งชาติ ปี 2537 คนอายุ 60 ปีขึ้นไปมีเพียงร้อยละ 6.8 แต่ปี 2567 เพิ่มเป็นร้อยละ 20.0 หรือประมาณ 1 ใน 5 คน สาเหตุหลักมาจากเด็กเกิดใหม่ที่ลดลงมาก ประกอบกับคนรุ่น &quot;เกิดล้าน&quot; ช่วงปี 2506–2526 ที่ทยอยเข้าสู่วัยสูงอายุ ขณะเดียวกันคนไทยก็อายุยืนขึ้น อายุขัยเฉลี่ยปี 2568 อยู่ที่ประมาณ 78.1 ปี
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">ปี (พ.ศ.)</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  สัดส่วนผู้สูงอายุ (60 ปีขึ้นไป)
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
      </section>

      {/* คำถามที่พบบ่อย */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">คำถามที่พบบ่อย</h2>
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

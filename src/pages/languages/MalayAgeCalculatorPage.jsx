import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_MS = [
  'Ahad',
  'Isnin',
  'Selasa',
  'Rabu',
  'Khamis',
  'Jumaat',
  'Sabtu',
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
    return { error: 'Tarikh lahir tidak boleh melebihi tarikh rujukan.' };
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
  const nextBirthdayWeekday = WEEKDAYS_MS[nextBirthday.getDay()];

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

const MYKAD_STAGES = [
  {
    age: '12 tahun',
    action: 'Daftar MyKad pertama di JPN',
    note: 'Percuma jika dalam tempoh 30 hari; RM10 selepas itu hingga umur 16',
  },
  {
    age: '16 tahun ke atas',
    action: 'Pendaftaran lewat',
    note: 'Denda dikenakan',
  },
  {
    age: '18 tahun',
    action: 'Gantian wajib MyKad',
    note: 'Mesti dibuat sebelum umur 26 tahun',
  },
];

const DEMOGRAPHICS = [
  { year: '1970', median: '–', over65: '3.3%' },
  { year: '2000', median: '–', over65: '4.0%' },
  { year: '2021', median: '30.1 tahun', over65: '–' },
  { year: '2025', median: '31.3 tahun', over65: '8.0%' },
  { year: '2026', median: '31.7 tahun', over65: '8.4%' },
];

const FAQS = [
  {
    q: 'Boleh ke saya tahu tarikh lahir daripada nombor IC?',
    a: 'Boleh. Enam digit pertama nombor MyKad ialah tahun, bulan dan hari lahir (YYMMDD). Contohnya, IC yang bermula dengan 880909 bermaksud lahir pada 9 September 1988.',
  },
  {
    q: 'Lahir 29 Februari, bagaimana umur dikira?',
    a: 'Pada tahun bukan lompat, ramai menyambut hari jadi pada 28 Februari atau 1 Mac. Kalkulator tetap mengira umur dengan tepat setiap tahun.',
  },
  {
    q: 'Adakah tarikh lahir saya disimpan?',
    a: 'Tidak. Pengiraan dibuat sepenuhnya dalam pelayar anda dan tiada data dihantar atau disimpan.',
  },
];

export default function MalayAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1988-09-09');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Kalkulator Umur: Kira Umur Tepat dari Tarikh Lahir | Tahun Satu 2027';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Kira umur anda dalam tahun, bulan dan hari dari tarikh lahir. Semak kelayakan anak masuk Tahun Satu 2027 dan tarikh wajib daftar MyKad 12 tahun.'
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
          Kalkulator umur: kira umur tepat dari tarikh lahir
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Dikemas kini Disember 2026 · Disemak oleh pasukan editorial Age Calculator Today
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Anak lahir 2020 atau 2021? Pada 2027, kedua-duanya boleh masuk Tahun Satu serentak buat kali pertama dalam sejarah sekolah kita. Bagi ibu bapa, persoalannya bukan lagi &quot;berapa umur anak saya&quot;, tetapi &quot;berapa umurnya pada hari pertama persekolahan&quot;.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Masukkan tarikh lahir (hari/bulan/tahun) dan pilih tarikh rujukan. Kalkulator akan memaparkan umur dalam tahun, bulan dan hari, jumlah hari yang telah dilalui serta kiraan detik ke hari jadi seterusnya. Semua pengiraan dibuat dalam pelayar anda; tarikh lahir tidak disimpan di mana-mana.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Tarikh lahir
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
              Tarikh rujukan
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
              Waktu lahir (pilihan)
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
                  Umur tepat
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} tahun, {result.months} bulan, {result.days} hari
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Hari jadi seterusnya: {result.daysUntilBirthday} hari lagi
                  </p>
                  <p className="text-slate-600">Jatuh pada hari {result.nextBirthdayWeekday}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Bulan', value: result.totalMonths.toLocaleString('ms-MY') },
                { label: 'Minggu', value: result.totalWeeks.toLocaleString('ms-MY') },
                { label: 'Hari', value: result.totalDays.toLocaleString('ms-MY') },
                { label: 'Jam', value: result.totalHours.toLocaleString('ms-MY') },
                { label: 'Minit', value: result.totalMinutes.toLocaleString('ms-MY') },
                { label: 'Saat', value: result.totalSeconds.toLocaleString('ms-MY') },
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

      {/* Contoh: kira umur sendiri */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">Contoh: kira umur sendiri</h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Tarikh lahir 09/09/1988, dan hari ini 03/12/2026:
          </p>
          <ol className="list-decimal pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>Hari jadi tahun ini (9 September) sudah berlalu: 2026 − 1988 = 38 tahun</li>
            <li>9 September hingga 9 November: 2 bulan</li>
            <li>9 November hingga 3 Disember: 24 hari (November ada 30 hari)</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            <strong>Jawapannya 38 tahun 2 bulan 24 hari.</strong> Tak mahu pening dengan bulan 30 dan 31 hari? Biar kalkulator umur yang uruskan.
          </p>
        </div>
      </section>

      {/* Tahun Satu 2027 */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Tahun Satu 2027: dua kohort serentak
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Mulai sesi persekolahan 2027, kanak-kanak berumur enam tahun boleh masuk Tahun Satu secara pilihan, bukan wajib. Kohort enam tahun (5+) ialah kanak-kanak yang lahir antara 2 Januari dan 31 Disember 2021, manakala kohort tujuh tahun kekal mengikut laluan biasa. Ibu bapa yang memilih laluan enam tahun tidak perlu mendaftarkan anak ke prasekolah, dan KPM memberi jaminan tiada penolakan tempat.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Kenapa 2 Januari, bukan 1 Januari? Itu cara sistem menetapkan kohort mengikut tahun persekolahan. Untuk melihat berapa tepat umur anak pada hari pertama sekolah, masukkan tarikh lahirnya dan tarikh pembukaan sekolah sebagai tarikh rujukan dalam kalkulator.
        </p>
      </section>

      {/* MyKad: 12 tahun dan 18 tahun */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          MyKad: 12 tahun dan 18 tahun
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Umur</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Apa yang perlu dibuat</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Perkara penting</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {MYKAD_STAGES.map((row) => (
                <tr key={row.age} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.age}</td>
                  <td className="py-3 px-4">{row.action}</td>
                  <td className="py-3 px-4">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          <strong>Contoh:</strong> anak lahir 20/03/2014 genap 12 tahun pada 20/03/2026. Untuk mendaftar percuma, permohonan perlu dibuat dalam tempoh 30 hari, iaitu sekitar 19/04/2026.
        </p>
      </section>

      {/* Umur penengah rakyat Malaysia */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Umur penengah rakyat Malaysia: dulu dan sekarang
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Malaysia sedang menua, cuma lebih perlahan berbanding Jepun atau Korea. Menurut Jabatan Perangkaan Malaysia (DOSM), umur penengah penduduk, iaitu umur yang membahagikan penduduk kepada dua kumpulan sama besar, meningkat daripada 30.1 tahun pada 2021 kepada 31.7 tahun pada 2026. Pada tahun 1970, hanya 3.3% penduduk berumur 65 tahun ke atas; pada 2026 bahagian itu sudah mencecah 8.4%, dan 12 negeri kini berstatus menua. Kadar kesuburan yang jatuh daripada 4.0 anak bagi setiap wanita pada 1980 kepada 1.8 pada 2020 ialah punca utamanya.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Tahun</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Umur penengah</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Penduduk 65 tahun ke atas
                </th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {DEMOGRAPHICS.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.median}</td>
                  <td className="py-3 px-4">{row.over65}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Sumber (data umur): DOSM – Anggaran Penduduk Semasa, Malaysia, 2026 · Sinar Harian – Umur penengah 31.7 tahun (DOSM 2026)
        </p>
      </section>

      {/* Soalan lazim */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Soalan lazim</h2>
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

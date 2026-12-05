import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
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
    return { error: 'Tanggal lahir tidak boleh lebih lambat dari tanggal pembanding.' };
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
  const nextBirthdayWeekday = WEEKDAYS_ID[nextBirthday.getDay()];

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

const FAQS = [
  {
    q: 'Format tanggal apa yang dipakai?',
    a: 'Hari/bulan/tahun (DD/MM/YYYY), sama seperti di KTP dan akta kelahiran. Jadi 05/04/1995 berarti 5 April, bukan 4 Mei.',
  },
  {
    q: 'Saya lahir 29 Februari, bagaimana umur saya dihitung?',
    a: 'Di tahun yang bukan kabisat, banyak orang merayakan ulang tahun pada 28 Februari atau 1 Maret. Kalkulator tetap menghitung umur Anda dengan benar di tahun berapa pun.',
  },
  {
    q: 'Apakah data saya disimpan?',
    a: 'Tidak. Perhitungan dilakukan di perangkat Anda, dan tanggal lahir tidak dikirim maupun disimpan.',
  },
];

export default function IndonesianAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('2020-01-12');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Kalkulator Umur: Hitung Umur dari Tanggal Lahir';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Hitung umur tepat dalam tahun, bulan, dan hari dari tanggal lahir (DD/MM/YYYY). Cek usia masuk SD per 1 Juli serta usia 17 tahun untuk KTP dan SIM.'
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
          Kalkulator umur: hitung umur dari tanggal lahir secara tepat
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Diperbarui Desember 2026 · Diperiksa oleh tim redaksi Age Calculator Today
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Masukkan tanggal lahir dengan format hari/bulan/tahun, lalu kalkulator langsung menampilkan umur Anda dalam tahun, bulan, dan hari. Anda juga bisa melihat sudah berapa hari Anda hidup dan berapa lama lagi menuju ulang tahun berikutnya. Semua perhitungan berjalan di browser Anda, jadi tanggal lahir tidak dikirim ke server mana pun.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Tanggal pembanding tidak harus hari ini. Ganti dengan tanggal yang Anda perlukan – misalnya batas usia pendaftaran sekolah atau tanggal seleksi kerja – untuk tahu umur tepat pada hari itu.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Tanggal lahir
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
              Tanggal pembanding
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
              Jam lahir (opsional)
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
                    Ulang tahun berikutnya: {result.daysUntilBirthday} hari lagi
                  </p>
                  <p className="text-slate-600">
                    Jatuh pada hari {result.nextBirthdayWeekday}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Bulan', value: result.totalMonths.toLocaleString('id-ID') },
                { label: 'Minggu', value: result.totalWeeks.toLocaleString('id-ID') },
                { label: 'Hari', value: result.totalDays.toLocaleString('id-ID') },
                { label: 'Jam', value: result.totalHours.toLocaleString('id-ID') },
                { label: 'Menit', value: result.totalMinutes.toLocaleString('id-ID') },
                { label: 'Detik', value: result.totalSeconds.toLocaleString('id-ID') },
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

      {/* Cek usia masuk SD */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Cek usia masuk SD: patokannya 1 Juli
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Setiap musim pendaftaran, banyak orang tua bertanya apakah anaknya sudah cukup umur untuk masuk SD. Menurut Permendikdasmen Nomor 3 Tahun 2025 tentang SPMB, usia dihitung per 1 Juli tahun berjalan:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>
            <strong>7 tahun ke atas:</strong> diprioritaskan diterima di kelas 1 SD.
          </li>
          <li>
            <strong>Minimal 6 tahun:</strong> boleh mendaftar.
          </li>
          <li>
            <strong>Minimal 5 tahun 6 bulan:</strong> bisa mendaftar jika memiliki kecerdasan atau bakat istimewa dan kesiapan psikis, dengan rekomendasi tertulis.
          </li>
        </ul>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Contoh: anak lahir 12/01/2020, dihitung per 01/07/2026.
          </p>
          <ol className="list-decimal pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>
              Hari: 1 − 12 tidak bisa, jadi kita “meminjam” satu bulan, yaitu 30 hari bulan Juni: 31 − 12 = 19 hari.
            </li>
            <li>Bulan: Juli menjadi Juni (6); 6 − 1 = 5 bulan.</li>
            <li>Tahun: 2026 − 2020 = 6 tahun.</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            Hasilnya <strong>6 tahun 5 bulan 19 hari</strong>. Artinya anak ini sudah boleh mendaftar SD, tetapi belum masuk kelompok prioritas usia 7 tahun. Untuk anak Anda sendiri, cukup masukkan tanggal lahirnya di kalkulator umur dan pilih 1 Juli sebagai tanggal pembanding.
          </p>
        </div>
      </section>

      {/* Genap 17 tahun */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Genap 17 tahun: waktunya urus KTP-el dan SIM
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Usia 17 tahun punya arti khusus di Indonesia. Pasal 63 ayat (1) UU Administrasi Kependudukan menyebutkan bahwa WNI yang telah berumur 17 tahun, atau sudah atau pernah kawin, wajib memiliki KTP-el. Di banyak daerah, perekaman data bahkan sudah bisa dilakukan lebih awal agar KTP-el bisa langsung terbit saat genap 17 tahun.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Usia yang sama juga menjadi batas minimal untuk SIM A dan SIM C menurut Pasal 81 UU Nomor 22 Tahun 2009 tentang Lalu Lintas dan Angkutan Jalan. Yang dihitung adalah umur yang sudah genap, bukan tahun lahir: anak yang lahir 20/12/2009 baru genap 17 tahun pada 20/12/2026.
        </p>
      </section>

      {/* Umur bayi */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Umur bayi lebih tepat dalam bulan
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Untuk bayi dan balita, umur hampir selalu disebut dalam bulan – “anak saya 14 bulan”, bukan “satu tahun”. Begitu juga saat mencatat tumbuh kembang di Posyandu atau buku KIA. Kalkulator ini menampilkan umur dalam bulan dan minggu sekaligus, sehingga Anda tidak perlu menghitung manual.
        </p>
      </section>

      {/* Penduduk Indonesia */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Penduduk Indonesia masih muda, tapi mulai menua
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Dibanding Jepang atau Eropa, Indonesia masih tergolong negara muda. Namun hasil Sensus Penduduk 2020 dari BPS menunjukkan pergeseran yang jelas. Pada 1971, hampir separuh penduduk (44,12%) adalah anak usia 0–14 tahun; pada 2020 porsinya tinggal 23,33%. Sebaliknya, penduduk usia produktif 15–64 tahun naik dari 53,39% menjadi 70,72%, dan penduduk 65 tahun ke atas bertambah dari 2,49% menjadi 5,95%. Inilah yang disebut masa bonus demografi: jumlah penduduk usia kerja jauh lebih besar daripada anak-anak dan lansia. Generasi Z (27,94%) dan milenial (25,87%) kini menjadi kelompok terbesar.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Kelompok umur</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">SP1971</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">SP2020</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">0–14 tahun</td>
                <td className="py-3 px-4">44,12%</td>
                <td className="py-3 px-4">23,33%</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">15–64 tahun</td>
                <td className="py-3 px-4">53,39%</td>
                <td className="py-3 px-4">70,72%</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">65 tahun ke atas</td>
                <td className="py-3 px-4">2,49%</td>
                <td className="py-3 px-4">5,95%</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Sumber: BPS, Berita Resmi Statistik Hasil Sensus Penduduk 2020 (21 Januari 2021) · Sekretariat Kabinet RI – Hasil Sensus Penduduk 2020
        </p>
      </section>

      {/* Pertanyaan umum */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Pertanyaan umum</h2>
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

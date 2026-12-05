import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_TR = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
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
    return { error: 'Doğum tarihi, karşılaştırma tarihinden sonra olamaz.' };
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
  const nextBirthdayWeekday = WEEKDAYS_TR[nextBirthday.getDay()];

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
    q: 'Tarihi hangi biçimde girmeliyim?',
    a: "GG.AA.YYYY, yani gün.ay.yıl. 05.04.1995 tarihi 5 Nisan'dır, 4 Mayıs değil.",
  },
  {
    q: "29 Şubat'ta doğdum, yaşım nasıl hesaplanır?",
    a: "Artik yıl olmayan yıllarda pek çok kişi doğum gününü 28 Şubat'ta ya da 1 Mart'ta kutlar. Hesaplayıcı yaşınızı her yıl doğru sayar.",
  },
  {
    q: 'Verilerim kaydediliyor mu?',
    a: 'Hayır. Hesaplama cihazınızda yapılır; doğum tarihiniz ne gönderilir ne de saklanır.',
  },
];

export default function TurkishAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('2020-11-15');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Yaş Hesaplama: Doğum Tarihine Göre Kaç Yaşındayım?';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Doğum tarihinize göre tam yaşınızı yıl, ay ve gün olarak hesaplayın (GG.AA.YYYY). Okul kaydı için çocuğunuzun kaç aylık olduğunu da hemen öğrenin.'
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
          Yaş hesaplama: Doğum tarihine göre kaç yaşındayım?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Aralık 2026&apos;da güncellendi · Age Calculator Today editör ekibi tarafından kontrol edildi
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Doğum tarihinizi GG.AA.YYYY biçiminde girin; yaşınızı yıl, ay ve gün olarak hemen görün. Hesaplayıcı ayrıca kaç gündür yaşadığınızı, yaşınızın ay ve hafta karşılığını ve bir sonraki doğum gününüze kaç gün kaldığını gösterir. Hesaplama tarayıcınızda yapılır; doğum tarihiniz hiçbir sunucuya gönderilmez.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Doğum tarihi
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
              Karşılaştırma tarihi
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
              Doğum saati (isteğe bağlı)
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
                  Tam yaş
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} yıl, {result.months} ay ve {result.days} gün
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Sonraki doğum günü: {result.daysUntilBirthday} gün sonra
                  </p>
                  <p className="text-slate-600">
                    {result.nextBirthdayWeekday} gününe denk geliyor
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Ay', value: result.totalMonths.toLocaleString('tr-TR') },
                { label: 'Hafta', value: result.totalWeeks.toLocaleString('tr-TR') },
                { label: 'Gün', value: result.totalDays.toLocaleString('tr-TR') },
                { label: 'Saat', value: result.totalHours.toLocaleString('tr-TR') },
                { label: 'Dakika', value: result.totalMinutes.toLocaleString('tr-TR') },
                { label: 'Saniye', value: result.totalSeconds.toLocaleString('tr-TR') },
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

      {/* Okul kaydında yaş */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Okul kaydında yaş, yılla değil ayla sayılır
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Türkiye&apos;de veliler çoğu zaman “çocuğum kaç yaşında” diye değil, “kaç aylık” diye sorar. Çünkü Milli Eğitim Bakanlığı ilkokul kaydında çocuğun kayıt yılının eylül ayı sonu itibarıyla kaç ayını doldurduğuna bakar. Mevcut yönetmeliğe göre:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>69 ayını dolduran çocuklar ilkokul birinci sınıfa kaydedilir.</li>
          <li>66, 67 ve 68 aylık çocuklar, velinin yazılı isteğiyle ilkokula başlayabilir.</li>
          <li>69–71 aylık çocukların kaydı, veli dilekçesiyle bir yıl ertelenebilir.</li>
        </ul>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="text-slate-700 text-sm sm:text-base">
            <strong>Örnek:</strong> Çocuğunuz 15.11.2020&apos;de doğdu ve 30.09.2026 itibarıyla hesaplama yapıyorsunuz. Kasım 2020&apos;den Kasım 2025&apos;e 60 ay, Kasım 2025&apos;ten Eylül 2026&apos;ya 10 ay geçer; üstüne 15 gün eklenir. Sonuç: <strong>70 ay 15 gün</strong>. Çocuğunuz 69–71 ay grubundadır: kaydı yapılır, hazır olmadığını düşünüyorsanız dilekçeyle erteleyebilirsiniz.
          </p>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Kendi çocuğunuz için yaş hesaplama aracına doğum tarihini girin ve karşılaştırma tarihi olarak ilgili yılın 30 Eylül&apos;ünü seçin. Bakanlık bu kuralları değiştirebildiği için kayıt dönemi öncesinde MEB&apos;in güncel duyurusuna da göz atın.
        </p>
      </section>

      {/* Ehliyet ve reşit olma */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Ehliyet ve reşit olma: günü gününe
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Resmi işlemlerde doğum yılı değil, yaşın doldurulmuş olması esas alınır. Türk Medeni Kanunu&apos;na göre ergenlik 18 yaşın doldurulmasıyla başlar; B sınıfı ehliyet için de 18 yaşı doldurmuş olmak gerekir.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Yani 2008 doğumlu herkes 2026&apos;da 18 yaşında sayılmaz. 10.06.2008&apos;de doğan biri, 18 yaşını ancak 10.06.2026&apos;da doldurur.
        </p>
      </section>

      {/* Excel'de yaş hesaplamak isteyenler için */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Excel&apos;de yaş hesaplamak isteyenler için
        </h2>
        <p className="text-slate-700 leading-relaxed">
          İnsan kaynakları ya da okul listelerinde çok sayıda kişinin yaşını hesaplamanız gerekiyorsa Excel&apos;in ETARİHLİ fonksiyonu işinizi görür. Doğum tarihi B2 hücresindeyse:
        </p>
        <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 font-mono text-sm overflow-x-auto">
          =ETARİHLİ(B2;BUGÜN();&quot;Y&quot;)
        </pre>
        <p className="text-slate-700 leading-relaxed">
          Bu formül tam yıl olarak yaşı verir. Son tam yıldan sonra geçen aylar için &quot;Y&quot; yerine &quot;YM&quot; yazılır. Gün hesabında kullanılan &quot;MD&quot; birimi bazı tarihlerde hatalı sonuç verebildiğinden, günü gününe kesin sonuç için yaş hesaplayıcıyı kullanmak daha güvenlidir.
        </p>
      </section>

      {/* Türkiye'nin ortanca yaşı */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Türkiye&apos;nin ortanca yaşı: genç nüfustan orta yaşa
        </h2>
        <p className="text-slate-700 leading-relaxed">
          TÜİK&apos;in Adrese Dayalı Nüfus Kayıt Sistemi sonuçlarına göre Türkiye&apos;nin ortanca yaşı 2025&apos;te 34,9&apos;a yükseldi; erkeklerde 34,2, kadınlarda 35,7. Ortanca yaş, nüfus yaşa göre sıralandığında tam ortada kalan kişinin yaşıdır. 2007&apos;de bu değer 28,3&apos;tü; ilk kez 2014&apos;te 30&apos;u aştı. İller arasındaki fark ise oldukça büyük: Sinop&apos;ta ortanca yaş 44 iken Şanlıurfa&apos;da 21,8. Doğurganlığın düşmesi ve ortalama ömrün uzamasıyla 65 yaş ve üzeri nüfusun payı da %11&apos;in üzerine çıktı.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Yıl</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Ortanca yaş</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">2007</td>
                <td className="py-3 px-4">28,3</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">2014</td>
                <td className="py-3 px-4">30&apos;un üzerinde (ilk kez)</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">2024</td>
                <td className="py-3 px-4">34,4</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">2025</td>
                <td className="py-3 px-4">34,9</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Kaynak: Medyascope – TÜİK ADNKS 2025 sonuçları · Haber Hürriyeti – TÜİK ADNKS 2024 sonuçları
        </p>
      </section>

      {/* Sık sorulan sorular */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Sık sorulan sorular</h2>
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

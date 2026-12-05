import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_FI = [
  'sunnuntai',
  'maanantai',
  'tiistai',
  'keskiviikko',
  'torstai',
  'perjantai',
  'lauantai',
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
    return { error: 'Syntymäaika ei voi olla vertailupäivää myöhäisempi.' };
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
  const nextBirthdayWeekday = WEEKDAYS_FI[nextBirthday.getDay()];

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

const RETIREMENT_AGES = [
  { year: '1957', age: '63 v 9 kk' },
  { year: '1958', age: '64 v' },
  { year: '1959', age: '64 v 3 kk' },
  { year: '1960', age: '64 v 6 kk' },
  { year: '1961', age: '64 v 9 kk' },
  { year: '1962–1964', age: '65 v' },
  { year: '1965', age: '65 v (vahvistettu marraskuussa 2026)' },
  { year: '1966 ja myöhemmin', age: 'vahvistetaan, kun ikäluokka täyttää 62' },
];

const DEMOGRAPHICS = [
  { year: '1950', share: '6,6 %' },
  { year: '1960', share: '7,4 %' },
  { year: '1970', share: '9,3 %' },
  { year: '1980', share: '12,1 %' },
  { year: '1990', share: '13,5 %' },
  { year: '2000', share: '15,0 %' },
  { year: '2010', share: '17,5 %' },
  { year: '2025', share: '23,8 %' },
];

const FAQS = [
  {
    q: 'Tarvitaanko henkilötunnusta?',
    a: 'Ei tarvita. Henkilötunnuksen kuusi ensimmäistä numeroa ovat kyllä syntymäaikasi (ppkkvv), mutta laskuri kysyy vain päivämäärän. Loput tunnuksesta pidät omana tietonasi.',
  },
  {
    q: 'Olen syntynyt karkauspäivänä 29.2. Milloin täytän vuosia tavallisena vuonna?',
    a: 'Laskuri olettaa, että täytät vuosia 1.3. niinä vuosina, joina karkauspäivää ei ole. Näin ikä ei koskaan täyty päivää liian aikaisin.',
  },
  {
    q: 'Milloin tulee täysi-ikäiseksi?',
    a: '18-vuotiaana. Syötä lapsen syntymäaika, niin näet tarkan päivämäärän.',
  },
  {
    q: 'Tallennetaanko syntymäaikani?',
    a: 'Ei. Laskenta tehdään selaimessasi, eikä päivämäärää tallenneta.',
  },
];

export default function FinnishAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1988-06-23');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'Ikälaskuri – laske tarkka ikäsi vuosina, kuukausina ja päivinä | Age Calculator Today';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Kuinka vanha olet tarkalleen? Syötä syntymäaikasi ja näet ikäsi vuosina, kuukausina ja päivinä sekä sen, montako päivää on seuraavaan syntymäpäivään.'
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
          Ikälaskuri – kuinka vanha olet, päivän tarkkuudella?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Päivitetty joulukuussa 2026 · toimituksen tarkistama
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Marraskuussa 2026 Suomessa tapahtui jotain ensimmäistä kertaa: vuonna 1965 syntyneiden eläkeikä vahvistettiin elinajanodotteen perusteella. Tästä eteenpäin jokaisen ikäluokan eläkeikä tarkistetaan erikseen. Kysymys &quot;milloin pääsen eläkkeelle?&quot; ei siis enää ratkea yhdellä luvulla – vastaus riippuu syntymävuodestasi.
        </p>
        <p className="text-base text-slate-600 leading-relaxed">
          Kaiken pohjalla on silti yksinkertainen asia: tarkka ikäsi. Age Calculator Today laskee sen puolestasi. Syötä syntymäaika, niin näet heti, montako vuotta, kuukautta ja päivää olet elänyt ja kuinka pitkä aika on seuraavaan syntymäpäivään.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Syntymäaika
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
              Vertailupäivä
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
              Syntymäaika kellonaikana (valinnainen)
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
                  Tarkka ikä
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} vuotta, {result.months} kuukautta ja {result.days} päivää
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Seuraava syntymäpäivä: {result.daysUntilBirthday} päivää jäljellä
                  </p>
                  <p className="text-slate-600 capitalize">
                    Viikonpäivä: {result.nextBirthdayWeekday}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Kuukautta', value: result.totalMonths.toLocaleString('fi-FI') },
                { label: 'Viikkoa', value: result.totalWeeks.toLocaleString('fi-FI') },
                { label: 'Päivää', value: result.totalDays.toLocaleString('fi-FI') },
                { label: 'Tuntia', value: result.totalHours.toLocaleString('fi-FI') },
                { label: 'Minuuttia', value: result.totalMinutes.toLocaleString('fi-FI') },
                { label: 'Sekuntia', value: result.totalSeconds.toLocaleString('fi-FI') },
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

      {/* Näin laskuri toimii – esimerkin avulla */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Näin laskuri toimii – esimerkin avulla
        </h2>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Aino on syntynyt 23.6.1988 juhannuksen alla. Lasketaan, kuinka vanha hän on 3.12.2026.
          </p>
          <ol className="list-decimal pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>Täydet vuodet. 23.6.1988 → 23.6.2026 = 38 vuotta.</li>
            <li>Täydet kuukaudet. 23.6.2026 → 23.11.2026 = 5 kuukautta.</li>
            <li>
              Loput päivät. 23.11.2026 → 3.12.2026 = 10 päivää. Marraskuussa on 30 päivää, joten siitä jää 7 päivää, ja joulukuusta tulee 3.
            </li>
            <li>Seuraava syntymäpäivä. 23.6.2027 on 202 päivän päässä.</li>
          </ol>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            Aino on siis <strong>38 vuotta, 5 kuukautta ja 10 päivää</strong> vanha. Järjestys on tärkeä: ensin täydet vuodet, sitten täydet kuukaudet ja vasta lopuksi päivät. Jos päivät lasketaan ensin, kuukauden vaihteessa tulee helposti virhe, koska kuukaudet ovat eri pituisia.
          </p>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Syötä syntymäaika suomalaiseen tapaan muodossa pp.kk.vvvv. Tämän päivän päivämäärä on valmiina, mutta voit vaihtaa sen, jos haluat tietää ikäsi tiettynä päivänä – esimerkiksi hakemuksen tai sopimuksen päivämääränä.
        </p>
      </section>

      {/* Millä iällä pääset vanhuuseläkkeelle? */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Millä iällä pääset vanhuuseläkkeelle?
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Jokaisella ikäluokalla on oma alin vanhuuseläkeikä. Se on ikä, jolloin voit aikaisintaan jäädä vanhuuseläkkeelle.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Syntymävuosi</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Alin vanhuuseläkeikä
                </th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {RETIREMENT_AGES.map((row) => (
                <tr key={row.year} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-medium">{row.year}</td>
                  <td className="py-3 px-4">{row.age}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          Vuonna 1965 syntyneet ovat ensimmäinen ikäluokka, jonka eläkeikä on sidottu elinajanodotteeseen. Heidän alin eläkeikänsä pysyi 65 vuodessa, ja osittaisen vanhuuseläkkeen voi ottaa aikaisintaan 62-vuotiaana. Tavoite-eläkeikä on 66 vuotta ja 3 kuukautta. Lähde: Eläketurvakeskuksen tiedote 6.11.2026.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Jatkossa eläkeikä voi muuttua edellisestä ikäluokasta enintään kahdella kuukaudella kerrallaan. Jos olet syntynyt vuonna 1970, et siis vielä tiedä tarkkaa eläkeikääsi – mutta tiedät, ettei se hyppää yllättäen vuosilla.
        </p>
        <p className="text-slate-700 leading-relaxed">
          <strong>Esimerkki:</strong> Olet syntynyt 15.4.1961. Alin vanhuuseläkeikäsi on 64 vuotta 9 kuukautta, joten saavutat sen 15.1.2026. Laskurilla näet, montako päivää siitä on kulunut tai kuinka monta on vielä jäljellä.
        </p>
      </section>

      {/* Suomi ikääntyy */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Suomi ikääntyy – ennen ja nyt
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Vuonna 1950 vain joka viidestoista suomalainen oli täyttänyt 65 vuotta. Nyt heitä on lähes joka neljäs.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Vuosi</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  65 vuotta täyttäneiden osuus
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
        <p className="text-xs text-slate-500">
          Lähde: Tilastokeskus – Väestörakenne (vuosi 2025). Vuosien 1950–2010 luvut ovat Tilastokeskuksen väestöennusteen liitetaulukosta.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Koko väestön keski-ikä ylitti 40 vuotta jo vuosia sitten: vuoden 2013 lopussa se oli Tilastokeskuksen mukaan 41,9 vuotta. Kasvua selittävät sodan jälkeen syntyneet suuret ikäluokat, jotka ovat nyt noin 75–80-vuotiaita.
        </p>
      </section>

      {/* Usein kysyttyä */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Usein kysyttyä</h2>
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

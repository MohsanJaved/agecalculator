import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_FR = [
  'dimanche',
  'lundi',
  'mardi',
  'mercredi',
  'jeudi',
  'vendredi',
  'samedi',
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
    return { error: 'La date de naissance ne peut pas être postérieure à la date de référence.' };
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
  const nextBirthdayWeekday = WEEKDAYS_FR[nextBirthday.getDay()];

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
    q: 'Dans quel format saisir ma date de naissance ?',
    a: "JJ/MM/AAAA, comme sur vos papiers d'identité. Le 05/04/1995 correspond donc au 5 avril, et non au 4 mai.",
  },
  {
    q: 'Combien de jours ai-je vécu ?',
    a: "Le total s'affiche avec votre âge. Le cap des 10 000 jours tombe vers 27 ans et 4 mois : une jolie occasion de fêter autre chose qu'un anniversaire.",
  },
  {
    q: 'Je suis né(e) un 29 février, comment ça marche ?',
    a: 'Les années non bissextiles, la plupart des personnes concernées fêtent leur anniversaire le 28 février ou le 1er mars. Le calculateur compte votre âge correctement quelle que soit l’année.',
  },
  {
    q: 'Mes données sont-elles conservées ?',
    a: "Non. Tout est calculé sur votre appareil ; votre date de naissance n'est ni transmise ni enregistrée.",
  },
];

export default function FrenchAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1987-05-28');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = "Calculer son âge exact : quel âge ai-je aujourd'hui ?";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Calculez votre âge exact en années, mois et jours à partir de votre date de naissance (JJ/MM/AAAA). Âge révolu, âge en mois pour bébé, âge à une date précise.'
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
          Calculer son âge exact : quel âge ai-je aujourd&apos;hui ?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Mis à jour en décembre 2026 · Relu par la rédaction d&apos;Age Calculator Today
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          « Vous avez quel âge ? » La question est simple. La réponse l&apos;est un peu moins quand un formulaire demande votre âge « au 1er septembre » ou quand le pédiatre parle en mois. Saisissez votre date de naissance au format JJ/MM/AAAA : le calculateur affiche votre âge exact en années, mois et jours, le nombre de jours vécus et le compte à rebours jusqu&apos;à votre prochain anniversaire. Le calcul se fait dans votre navigateur, rien n&apos;est envoyé sur un serveur.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Date de naissance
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
              Date de référence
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
              Heure de naissance (optionnel)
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
                  Âge exact
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} ans, {result.months} mois et {result.days} jours
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Prochain anniversaire : dans {result.daysUntilBirthday} jours
                  </p>
                  <p className="text-slate-600 capitalize">
                    Tombe un {result.nextBirthdayWeekday}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Mois', value: result.totalMonths.toLocaleString('fr-FR') },
                { label: 'Semaines', value: result.totalWeeks.toLocaleString('fr-FR') },
                { label: 'Jours', value: result.totalDays.toLocaleString('fr-FR') },
                { label: 'Heures', value: result.totalHours.toLocaleString('fr-FR') },
                { label: 'Minutes', value: result.totalMinutes.toLocaleString('fr-FR') },
                { label: 'Secondes', value: result.totalSeconds.toLocaleString('fr-FR') },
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

      {/* Âge révolu ou âge « dans l'année » */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Âge révolu ou âge « dans l&apos;année » : la nuance qui piège
        </h2>
        <p className="text-slate-700 leading-relaxed">
          En France, deux façons de compter l&apos;âge cohabitent, et les confondre fait perdre du temps.
        </p>
        <p className="text-slate-700 leading-relaxed">
          L&apos;<strong>âge révolu</strong>, c&apos;est le nombre d&apos;années entièrement écoulées depuis la naissance. C&apos;est lui qui compte pour la majorité, le permis de conduire ou la plupart des démarches officielles : avoir « 18 ans révolus », c&apos;est avoir déjà fêté son 18e anniversaire.
        </p>
        <p className="text-slate-700 leading-relaxed">
          L&apos;<strong>âge atteint dans l&apos;année</strong> se base uniquement sur l&apos;année de naissance. C&apos;est la logique de l&apos;école : tous les enfants nés la même année font leur rentrée ensemble, qu&apos;ils soient nés en janvier ou en décembre. De nombreuses fédérations sportives classent aussi leurs catégories par année de naissance.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Avant de remplir un dossier, vérifiez donc la date de référence demandée. Il suffit ensuite de la saisir dans le calculateur d&apos;âge à la place de la date du jour.
        </p>
      </section>

      {/* Le calcul à la main, pas à pas */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Le calcul à la main, pas à pas
        </h2>
        <p className="text-slate-700 leading-relaxed">
          On pose la soustraction comme à l&apos;école, des jours vers les années, en « empruntant » quand il le faut.
        </p>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Prenons une personne née le 28/05/1987, et calculons son âge au 03/12/2026 :
          </p>
          <ul className="list-disc pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>
              Jours : 3 − 28, impossible. On emprunte un mois, soit les 30 jours de novembre : 33 − 28 = 5 jours.
            </li>
            <li>Mois : décembre devient novembre (11) ; 11 − 5 = 6 mois.</li>
            <li>Années : 2026 − 1987 = 39 ans.</li>
          </ul>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            <strong>Résultat :</strong> 39 ans, 6 mois et 5 jours. Le calculateur suit exactement ce raisonnement et tient compte de la longueur réelle de chaque mois comme des années bissextiles.
          </p>
        </div>
      </section>

      {/* L'âge d'un bébé se compte en mois */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          L&apos;âge d&apos;un bébé se compte en mois
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Jusqu&apos;à 2 ans environ, on parle rarement d&apos;un enfant « d&apos;un an » : on dit qu&apos;il a 14 mois. C&apos;est aussi en mois et en semaines que se suivent le calendrier vaccinal et les rendez-vous notés dans le carnet de santé. Le calculateur donne cet âge en mois et en semaines d&apos;un coup d&apos;œil.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Pour un enfant né prématuré, les professionnels de santé utilisent souvent un âge corrigé pour évaluer son développement. Celui-ci se discute avec le pédiatre : le calculateur, lui, donne l&apos;âge réel depuis la naissance.
        </p>
      </section>

      {/* Quelques âges qui comptent en France */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Quelques âges qui comptent en France
        </h2>
        <ul className="list-disc pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>
            <strong>3 ans :</strong> début de l&apos;instruction obligatoire, qui court jusqu&apos;à 16 ans (article L131-1 du Code de l&apos;éducation).
          </li>
          <li>
            <strong>15 ans :</strong> possibilité de commencer la conduite accompagnée (AAC).
          </li>
          <li>
            <strong>17 ans :</strong> âge minimum pour passer le permis B depuis le 1er janvier 2024, et conduire seul une fois l&apos;examen réussi.
          </li>
          <li>
            <strong>18 ans :</strong> majorité (article 414 du Code civil) et droit de vote.
          </li>
        </ul>
      </section>

      {/* Âge moyen des Français */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Âge moyen des Français : d&apos;hier à aujourd&apos;hui
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Au 1er janvier 2026, l&apos;âge moyen de la population en France est de 43,1 ans selon l&apos;Insee (44,4 ans pour les femmes, 41,7 ans pour les hommes), et l&apos;âge médian de 42,1 ans. Au début des années 1990, l&apos;âge moyen était encore tout juste inférieur à 37 ans ; il a franchi la barre des 40 ans au début des années 2010. Cette hausse régulière s&apos;explique par l&apos;allongement de l&apos;espérance de vie et par l&apos;arrivée progressive des baby-boomers aux grands âges, alors que les naissances reculent depuis plusieurs années.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Au 1er janvier</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Âge moyen</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Âge médian</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">1991</td>
                <td className="py-3 px-4">un peu moins de 37 ans</td>
                <td className="py-3 px-4">–</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">2013</td>
                <td className="py-3 px-4">40,6 ans</td>
                <td className="py-3 px-4">–</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">2020</td>
                <td className="py-3 px-4">41,9 ans</td>
                <td className="py-3 px-4">40,9 ans</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">2026 (provisoire)</td>
                <td className="py-3 px-4">43,1 ans</td>
                <td className="py-3 px-4">42,1 ans</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Source : Insee – Âge moyen et âge médian de la population · Insee – TEF, Population par âge
        </p>
      </section>

      {/* Questions fréquentes */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Questions fréquentes</h2>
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

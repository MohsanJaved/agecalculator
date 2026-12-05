import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_ES = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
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
  if (birthDate > targetDate) return { error: 'La fecha de nacimiento no puede ser posterior a la fecha de comparación.' };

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
  const nextBirthdayWeekday = WEEKDAYS_ES[nextBirthday.getDay()];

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
    q: '¿Qué formato de fecha uso?',
    a: 'Día/mes/año (DD/MM/AAAA), el formato habitual en España y Latinoamérica. Así el 05/04/1995 es el 5 de abril, no el 4 de mayo.',
  },
  {
    q: '¿Cuántos años tendré el 1 de enero de 2030?',
    a: 'Depende de tu fecha de nacimiento. Si naciste el 15/03/1990, tendrás 39 años, 9 meses y 17 días. Pon tu fecha y elige 01/01/2030 como fecha de comparación.',
  },
  {
    q: '¿Cuántos días han pasado desde que nací?',
    a: 'La calculadora lo muestra junto a tu edad. También puedes poner dos fechas cualesquiera para ver cuántos días hay entre ellas.',
  },
  {
    q: '¿Se guardan mis datos?',
    a: 'No. El cálculo se realiza en tu navegador y tu fecha de nacimiento no sale de tu dispositivo.',
  },
  {
    q: '¿Cuándo es mi próximo cumpleaños y qué día cae?',
    a: 'Lo verás en la cuenta atrás del resultado, junto con el día de la semana en que cae.',
  },
];

export default function SpanishAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1990-03-15');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = '¿Cuántos años tengo? Calcula tu edad exacta gratis';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Calcula tu edad exacta en años, meses y días desde tu fecha de nacimiento (DD/MM/AAAA). Edad en cualquier fecha, edad cronológica y cuenta atrás al cumpleaños.'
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
          Calculadora de edad: ¿cuántos años tengo exactamente?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Actualizado: diciembre de 2026 · Revisado por el equipo editorial de Age Calculator Today
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Escribe tu fecha de nacimiento en formato día/mes/año y la calculadora te dice tu edad exacta en años, meses y días. También ves cuántas semanas, días y horas has vivido y cuánto falta para tu próximo cumpleaños. El cálculo se hace en tu navegador: tu fecha de nacimiento no se envía a ningún servidor.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Fecha de nacimiento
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
              Fecha de comparación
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
              Hora de nacimiento (opcional)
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
                  Edad exacta
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} años, {result.months} meses y {result.days} días
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Próximo cumpleaños: en {result.daysUntilBirthday} días
                  </p>
                  <p className="text-slate-600 capitalize">
                    Cae en {result.nextBirthdayWeekday}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Meses', value: result.totalMonths.toLocaleString('es-ES') },
                { label: 'Semanas', value: result.totalWeeks.toLocaleString('es-ES') },
                { label: 'Días', value: result.totalDays.toLocaleString('es-ES') },
                { label: 'Horas', value: result.totalHours.toLocaleString('es-ES') },
                { label: 'Minutos', value: result.totalMinutes.toLocaleString('es-ES') },
                { label: 'Segundos', value: result.totalSeconds.toLocaleString('es-ES') },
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

      {/* Qué puedes calcular aquí */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">Qué puedes calcular aquí</h2>
        <ul className="list-disc pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>Tu edad hoy, en años, meses y días completos.</li>
          <li>
            Tu edad en otra fecha, pasada o futura: ¿cuántos años tenías el día de tu boda o cuántos tendrás en 2030? Basta con cambiar la fecha de comparación.
          </li>
          <li>El tiempo vivido en meses, semanas, días, horas, minutos y segundos.</li>
          <li>La cuenta atrás hasta tu próximo cumpleaños, con el día de la semana en que cae.</li>
        </ul>
        <p className="text-slate-700 leading-relaxed">
          Si añades la hora exacta de nacimiento, el resultado llega hasta minutos y segundos.
        </p>
      </section>

      {/* Cómo calcular tu edad a mano */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Cómo calcular tu edad a mano (con ejemplo)
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Restar solo los años no basta: hay que mirar si el cumpleaños de este año ya pasó y ajustar meses y días. El método es el mismo que se enseña en el colegio para restar fechas:
        </p>
        <ol className="list-decimal pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>
            Escribe las dos fechas en columnas: la de hoy arriba y la de nacimiento abajo, en formato día/mes/año.
          </li>
          <li>
            Resta los días. Si el día de nacimiento es mayor, “pide prestado” un mes: suma los días del mes anterior y resta 1 a los meses.
          </li>
          <li>
            Resta los meses. Si no alcanza, pide prestado un año: suma 12 meses y resta 1 a los años.
          </li>
          <li>Resta los años.</li>
        </ol>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Ejemplo: naciste el 15/03/1990 y hoy es 03/12/2026.
          </p>
          <ul className="list-disc pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>Días: 3 − 15 no se puede, así que sumamos los 30 días de noviembre: 33 − 15 = 18 días.</li>
            <li>Meses: diciembre pasa a ser 11; 11 − 3 = 8 meses.</li>
            <li>Años: 2026 − 1990 = 36 años.</li>
          </ul>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            <strong>Resultado:</strong> 36 años, 8 meses y 18 días. La calculadora de edad exacta hace este mismo proceso al instante y tiene en cuenta la longitud real de cada mes y los años bisiestos.
          </p>
        </div>
      </section>

      {/* Edad cronológica */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Edad cronológica para evaluaciones escolares y psicológicas
        </h2>
        <p className="text-slate-700 leading-relaxed">
          En psicopedagogía, logopedia y en muchas pruebas de desarrollo infantil se pide la edad cronológica del niño el día de la evaluación, escrita como años;meses;días (por ejemplo, 7;3;12). Para obtenerla, pon la fecha de la prueba como fecha de comparación en lugar de hoy.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Revisa siempre el manual de la prueba: algunos piden redondear los días y otros no. El mismo método sirve para comprobar la edad de un niño en la fecha de corte de la matrícula escolar o para seguir la edad de un bebé en semanas y meses: pon esa fecha en la calculadora de edad en lugar de la de hoy.
        </p>
      </section>

      {/* Mayoría de edad y trámites */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">Mayoría de edad y trámites</h2>
        <p className="text-slate-700 leading-relaxed">
          En España se alcanza la mayoría de edad a los 18 años, según el artículo 12 de la Constitución Española, y la mayoría de países de Latinoamérica también la fija en 18. La fecha exacta es el día del cumpleaños número 18: quien nació el 10/06/2008 es mayor de edad desde el 10/06/2026.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Cuando un formulario pide la edad “a fecha de” un día concreto – por ejemplo, la fecha de cierre de una convocatoria – calcula siempre con esa fecha, no con la de hoy.
        </p>
      </section>

      {/* ¿Naciste un 29 de febrero? */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">¿Naciste un 29 de febrero?</h2>
        <p className="text-slate-700 leading-relaxed">
          Los años bisiestos siguen la regla del calendario gregoriano: un año es bisiesto si es divisible entre 4, salvo los años de siglo, que solo lo son si también son divisibles entre 400. Por eso 2000 fue bisiesto y 1900 no.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Si naciste un 29 de febrero, en los años no bisiestos tu cumpleaños se celebra normalmente el 28 de febrero o el 1 de marzo. La calculadora cuenta tu edad correctamente en cualquier año.
        </p>
      </section>

      {/* Edad media en España */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          ¿Cuál es la edad media en España? Antes y ahora
        </h2>
        <p className="text-slate-700 leading-relaxed">
          La población española es hoy una de las más envejecidas de Europa. Según el INE, la edad media era de 33,3 años a finales de los setenta; a 1 de enero de 2025 ya alcanza los 44,5 años (45,8 en mujeres y 43,2 en hombres). En menos de medio siglo, el español "medio" ha sumado más de once años. Detrás están dos tendencias que se refuerzan: cada vez nacen menos niños y cada vez vivimos más. La llegada de población extranjera, más joven de media, frena un poco esta subida, pero no la detiene: hoy más de uno de cada cinco residentes tiene más de 64 años.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Año</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Edad media</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">
                  Población de 65 y más años
                </th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">1978</td>
                <td className="py-3 px-4">33,3 años</td>
                <td className="py-3 px-4">10,7 %</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">2025</td>
                <td className="py-3 px-4">44,5 años</td>
                <td className="py-3 px-4">20,7 %</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Preguntas frecuentes */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Preguntas frecuentes</h2>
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

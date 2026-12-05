import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Clock, Sparkles, ChevronDown, HelpCircle } from 'lucide-react';

const WEEKDAYS_PT = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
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
  if (birthDate > targetDate) {
    return { error: 'A data de nascimento não pode ser posterior à data de comparação.' };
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
  const nextBirthdayWeekday = WEEKDAYS_PT[nextBirthday.getDay()];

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

const LEGAL_MILESTONES = [
  { age: '12 anos', change: 'Deixa de ser criança e passa a ser adolescente', law: 'ECA, art. 2º' },
  { age: '16 anos', change: 'Pode votar (voto facultativo)', law: 'Constituição, art. 14' },
  { age: '18 anos', change: 'Maioridade civil; voto passa a ser obrigatório', law: 'Código Civil, art. 5º; Constituição, art. 14' },
  { age: '60 anos', change: 'Passa a ser pessoa idosa, com os direitos do Estatuto', law: 'Lei 10.741/2003, art. 1º' },
  { age: '62 (mulheres) e 65 (homens)', change: 'Idade mínima da aposentadoria pela regra geral da Reforma da Previdência', law: 'EC 103/2019' },
  { age: '70 anos', change: 'Voto volta a ser facultativo', law: 'Constituição, art. 14' },
];

const FAQS = [
  {
    q: 'Quantos dias de vida eu tenho?',
    a: 'O total aparece junto com a sua idade. Quem tem 28 anos, por exemplo, já passou dos 10 mil dias de vida – uma marca que muita gente gosta de comemorar.',
  },
  {
    q: 'Em que dia eu completo a idade?',
    a: 'No próprio dia do aniversário. Quem nasceu em 10/06/2008 completa 18 anos em 10/06/2026.',
  },
  {
    q: 'Quantos anos vou ter em 2030?',
    a: 'Informe sua data de nascimento e escolha qualquer dia de 2030 como data de comparação. O resultado considera se o aniversário já terá passado naquela data.',
  },
  {
    q: 'Meus dados ficam salvos?',
    a: 'Não. O cálculo acontece no seu navegador e a data de nascimento não sai do seu aparelho.',
  },
];

export default function PortugueseAgeCalculatorPage() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [dob, setDob] = useState('1998-08-22');
  const [targetDate, setTargetDate] = useState(todayStr);
  const [birthTime, setBirthTime] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Calcular idade exata: quantos anos eu tenho hoje?';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Descubra sua idade exata em anos, meses e dias pela data de nascimento (DD/MM/AAAA). Veja dias de vida, idade em qualquer data e marcos legais no Brasil.'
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
          Calcular idade exata: quantos anos eu tenho hoje?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Atualizado em dezembro de 2026 · Revisado pela equipe editorial do Age Calculator Today
        </p>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Digite sua data de nascimento no formato dia/mês/ano e veja na hora sua idade exata em anos, meses e dias. A calculadora também mostra quantos dias, semanas e horas você já viveu e quanto falta para o próximo aniversário. Tudo é calculado no seu navegador: sua data de nascimento não é enviada a nenhum servidor.
        </p>
      </header>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Data de nascimento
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
              Data de comparação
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
              Hora do nascimento (opcional)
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
                  Idade exata
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {result.years} anos, {result.months} meses e {result.days} dias
                </p>
              </div>
              <div className="bg-white rounded-xl px-4 py-3 border border-blue-100 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    Próximo aniversário: em {result.daysUntilBirthday} dias
                  </p>
                  <p className="text-slate-600 capitalize">
                    Cai em {result.nextBirthdayWeekday}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Meses', value: result.totalMonths.toLocaleString('pt-BR') },
                { label: 'Semanas', value: result.totalWeeks.toLocaleString('pt-BR') },
                { label: 'Dias', value: result.totalDays.toLocaleString('pt-BR') },
                { label: 'Horas', value: result.totalHours.toLocaleString('pt-BR') },
                { label: 'Minutos', value: result.totalMinutes.toLocaleString('pt-BR') },
                { label: 'Segundos', value: result.totalSeconds.toLocaleString('pt-BR') },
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

      {/* Mais do que "quantos anos eu tenho" */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Mais do que “quantos anos eu tenho”
        </h2>
        <p className="text-slate-700 leading-relaxed">
          A pergunta parece simples, mas formulário de banco, matrícula escolar, concurso público e consulta médica costumam pedir mais precisão. Com a calculadora você descobre:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>Sua idade hoje, em anos, meses e dias completos.</li>
          <li>
            Sua idade em qualquer data: quantos anos você tinha no dia do casamento ou quantos terá no fim de um edital. É só trocar a data de comparação.
          </li>
          <li>
            Seus dias de vida, além do total em meses, semanas, horas e até segundos, se você informar a hora do nascimento.
          </li>
          <li>
            A contagem regressiva para o próximo aniversário e o dia da semana em que ele cai.
          </li>
        </ul>
      </section>

      {/* Idades que fazem diferença no Brasil */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Idades que fazem diferença no Brasil
        </h2>
        <p className="text-slate-700 leading-relaxed">
          Muitas regras da lei brasileira dependem da idade exata, e não só do ano de nascimento. Estas são as mais consultadas:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Idade</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">O que muda</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Base legal</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              {LEGAL_MILESTONES.map((row) => (
                <tr key={row.age} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.age}</td>
                  <td className="py-3 px-4">{row.change}</td>
                  <td className="py-3 px-4 text-slate-600">{row.law}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-slate-700 leading-relaxed">
          A aposentadoria também exige tempo mínimo de contribuição e tem regras de transição para quem já contribuía antes de novembro de 2019, por isso confira sua situação no INSS. Para saber em que dia exato alguém completa qualquer uma dessas idades, use a calculadora de idade com a data que você precisa verificar.
        </p>
      </section>

      {/* Fazendo a conta no papel */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">Fazendo a conta no papel</h2>
        <p className="text-slate-700 leading-relaxed">
          Subtrair só o ano engana quem ainda não fez aniversário. A forma correta é a mesma subtração de datas que aprendemos na escola, com “empréstimo” entre as colunas:
        </p>
        <ol className="list-decimal pl-6 space-y-2 text-slate-700 leading-relaxed">
          <li>Escreva a data de hoje em cima e a de nascimento embaixo, no formato dia/mês/ano.</li>
          <li>Subtraia os dias. Se não der, some os dias do mês anterior e tire 1 do mês.</li>
          <li>Subtraia os meses. Se não der, some 12 e tire 1 do ano.</li>
          <li>Subtraia os anos.</li>
        </ol>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
          <p className="font-semibold text-slate-900">
            Exemplo: nascimento em 22/08/1998, cálculo em 03/12/2026.
          </p>
          <ul className="list-disc pl-6 space-y-1 text-slate-700 text-sm sm:text-base">
            <li>Dias: 3 − 22 não dá. Somamos os 30 dias de novembro: 33 − 22 = 11 dias.</li>
            <li>Meses: dezembro vira 11; 11 − 8 = 3 meses.</li>
            <li>Anos: 2026 − 1998 = 28 anos.</li>
          </ul>
          <p className="text-slate-700 text-sm sm:text-base pt-1">
            <strong>Idade exata:</strong> 28 anos, 3 meses e 11 dias. A calculadora faz esse mesmo raciocínio e já considera os meses de 28, 29, 30 e 31 dias e os anos bissextos.
          </p>
        </div>
      </section>

      {/* Quem nasceu em 29 de fevereiro */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold text-slate-900">Quem nasceu em 29 de fevereiro</h2>
        <p className="text-slate-700 leading-relaxed">
          Um ano é bissexto quando é divisível por 4, exceto os anos de século, que só são bissextos se forem divisíveis por 400 – por isso 2000 foi bissexto e 1900 não.
        </p>
        <p className="text-slate-700 leading-relaxed">
          Nos anos comuns, muita gente comemora em 28 de fevereiro. Para a contagem de prazos legais, porém, a Lei 810/1949 diz que, quando o dia correspondente não existe no ano, o prazo termina no primeiro dia seguinte – ou seja, em 1º de março.
        </p>
      </section>

      {/* Idade mediana do brasileiro */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          Idade mediana do brasileiro: o Brasil está envelhecendo
        </h2>
        <p className="text-slate-700 leading-relaxed">
          O Brasil ainda é um país relativamente jovem, mas está ficando mais velho rápido. Pelo Censo 2022 do IBGE, a idade mediana chegou a 35 anos — ou seja, metade dos brasileiros tem até 35 anos e a outra metade tem mais. Em 2010 essa idade era de 29 anos: um salto de seis anos em pouco mais de uma década. No mesmo período, a fatia de pessoas com 65 anos ou mais passou de 7,4% para 10,9%, enquanto a de crianças até 14 anos caiu de 24,1% para 19,8%. As diferenças regionais também chamam atenção: a Região Norte tem idade mediana de 29 anos, contra 37 no Sudeste.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-800 text-sm">
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Indicador</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Censo 2010</th>
                <th className="py-3 px-4 font-semibold border-b border-slate-200">Censo 2022</th>
              </tr>
            </thead>
            <tbody className="text-slate-700 text-sm">
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">Idade mediana</td>
                <td className="py-3 px-4">29 anos</td>
                <td className="py-3 px-4">35 anos</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">Pessoas com 65 anos ou mais</td>
                <td className="py-3 px-4">7,4%</td>
                <td className="py-3 px-4">10,9%</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="py-3 px-4 font-medium">Crianças de 0 a 14 anos</td>
                <td className="py-3 px-4">24,1%</td>
                <td className="py-3 px-4">19,8%</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium">
                  Índice de envelhecimento (idosos por 100 crianças)
                </td>
                <td className="py-3 px-4">30,7</td>
                <td className="py-3 px-4">55,2</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Fonte: IBGE Educa – Pirâmide etária (Censo 2022)
        </p>
      </section>

      {/* Perguntas frequentes */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" />
          <h2 className="text-2xl font-bold text-slate-900">Perguntas frequentes</h2>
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

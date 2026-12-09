import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import NotFoundPage from './utilities/NotFoundPage.jsx';
import {
  FAMOUS_BIRTHDAY_MONTHS,
  getFamousBirthdayDayPath,
  getFamousBirthdayEntry,
  getFamousBirthdaysPath,
  getMonthDays,
} from '../i18n/famousBirthdays.js';

function getAgeLabel(person, monthNumber, dayNumber) {
  if (person.deathYear) return `Died ${person.deathYear}`;

  const today = new Date();
  const hasHadBirthday = today.getMonth() + 1 > monthNumber
    || (today.getMonth() + 1 === monthNumber && today.getDate() >= dayNumber);
  const age = today.getFullYear() - person.birthYear - (hasHadBirthday ? 0 : 1);
  return `${age} years old`;
}

export default function FamousBirthdaysPage() {
  const { month: monthSlug, day: dayParam } = useParams();
  const month = FAMOUS_BIRTHDAY_MONTHS.find((item) => item.slug === monthSlug);
  const day = dayParam === undefined ? undefined : Number(dayParam);
  const isValidDay = day === undefined || (
    Number.isInteger(day) && day >= 1 && day <= (month ? getMonthDays(month.number) : 0)
  );
  const dayEntry = day === undefined || !month ? undefined : getFamousBirthdayEntry(month.slug, day);

  useEffect(() => {
    if (!month) return;

    const pageTitle = day === undefined
      ? `Famous Birthdays in ${month.name}`
      : `Famous Birthdays on ${month.name} ${day}`;
    document.title = `${pageTitle} | Age Calculator Today`;
    const description = day === undefined
      ? `Browse birthday dates in ${month.name} and discover public figures born throughout the month.`
      : `See notable birthdays on ${month.name} ${day} and compare your age with our free age calculators.`;
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', description);
  }, [month, day]);

  if (!month || !isValidDay) return <NotFoundPage />;

  const dayCount = getMonthDays(month.number);

  if (day !== undefined) {
    return (
      <article className="max-w-5xl mx-auto px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <Link
          to={getFamousBirthdaysPath(month)}
          className="inline-flex text-sm font-semibold text-blue-700 hover:text-fuchsia-700 hover:underline"
        >
          &larr; Back to {month.name} birthdays
        </Link>

        <header className="rounded-3xl bg-gradient-to-br from-indigo-950 via-blue-900 to-fuchsia-900 px-6 py-9 text-white sm:px-10">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-fuchsia-200">
            Birthday directory · {month.name} {day}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Famous birthdays on {month.name} {day}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
            Explore notable people born on this date. This directory uses short factual details
            and does not reproduce profile text or photos from other sites.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-xl font-bold text-slate-900">
            People born on {month.name} {day}
          </h2>
          {dayEntry?.people?.length ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {dayEntry.people.map((person) => (
                <article
                  key={person.name}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <h3 className="text-lg font-bold text-slate-900">{person.name}</h3>
                  <p className="mt-1 text-sm text-slate-600">{person.field}</p>
                  <p className="mt-3 text-sm font-medium text-slate-700">
                    Born {month.name} {day}, {person.birthYear}
                    <span className="mx-2 text-slate-300">|</span>
                    {getAgeLabel(person, month.number, day)}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-slate-600">
              More researched birthday entries for this date will be added to this page.
            </p>
          )}
          {dayEntry?.sourceUrl && (
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              Source:{' '}
              <a
                href={dayEntry.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 underline hover:text-fuchsia-700"
              >
                Wikipedia&apos;s {month.name} {day} article
              </a>
              {' '}(CC BY-SA 4.0). {dayEntry.sourceAttribution}
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
          <h2 className="font-bold text-slate-900">Compare your age</h2>
          <p className="mt-2 text-sm text-slate-700">
            Calculate your exact age or check it on a date that matters to you.
          </p>
          <div className="mt-4 flex flex-wrap gap-4">
            <Link to="/birthday-calculator" className="text-sm font-semibold text-blue-800 hover:underline">
              Birthday Calculator
            </Link>
            <Link to="/age-on-specific-date" className="text-sm font-semibold text-blue-800 hover:underline">
              Age on a Specific Date
            </Link>
          </div>
        </section>
      </article>
    );
  }

  return (
    <article className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-blue-900 to-fuchsia-900 px-6 py-10 text-white sm:px-10 sm:py-14">
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-fuchsia-400/20 blur-3xl" />
        <div className="relative max-w-3xl space-y-4">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-fuchsia-200">
            Birthday directory · {month.name}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Famous People Born in {month.name}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
            Pick a day to open its birthday page right here on Age Calculator Today. Each date
            page keeps the information text-only and easy to browse.
          </p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-6">
          <nav
            aria-label={`Days in ${month.name}`}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="mb-3 font-bold text-slate-900">Choose your birthday</h2>
            <div className="grid grid-cols-7 gap-2 sm:grid-cols-10">
              {Array.from({ length: dayCount }, (_, index) => index + 1).map((day) => (
                <a
                  key={day}
                  href={`#day-${day}`}
                  className="flex aspect-square items-center justify-center rounded-xl border border-slate-200 text-sm font-semibold text-blue-800 transition hover:border-fuchsia-300 hover:bg-fuchsia-50 hover:text-fuchsia-800"
                >
                  {day}
                </a>
              ))}
            </div>
          </nav>

          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: dayCount }, (_, index) => index + 1).map((day) => {
              const entry = getFamousBirthdayEntry(month.slug, day);

              return (
                <section
                  key={day}
                  id={`day-${day}`}
                  className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-100 to-fuchsia-100 font-extrabold text-blue-900">
                      {day}
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-slate-900">
                        Famous birthdays on {month.name} {day}
                      </h2>
                      {entry?.people?.length > 0 && (
                        <p className="mt-1 text-sm text-slate-600">
                          Featured: {entry.people.slice(0, 3).map((person) => person.name).join(', ')}
                          {entry.people.length > 3 ? ` and ${entry.people.length - 3} more` : ''}
                        </p>
                      )}
                      <Link
                        to={getFamousBirthdayDayPath(month, day)}
                        className="mt-2 inline-flex text-sm font-semibold text-blue-700 hover:text-fuchsia-700 hover:underline"
                      >
                        View birthdays
                        <span aria-hidden="true" className="ml-1">&rarr;</span>
                      </Link>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
          <nav aria-label="Browse another month" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 font-bold text-slate-900">Browse months</h2>
            <div className="grid grid-cols-2 gap-2">
              {FAMOUS_BIRTHDAY_MONTHS.map((item) => (
                <Link
                  key={item.slug}
                  to={getFamousBirthdaysPath(item)}
                  aria-current={item.slug === month.slug ? 'page' : undefined}
                  className={item.slug === month.slug
                    ? 'rounded-lg bg-blue-900 px-3 py-2 text-sm font-bold text-white'
                    : 'rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-fuchsia-50 hover:text-fuchsia-800'}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </nav>

          <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
            <h2 className="font-bold text-slate-900">Compare your age</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Find your exact age or check how old you would be on a specific date.
            </p>
            <div className="mt-4 flex flex-col items-start gap-2">
              <Link to="/birthday-calculator" className="text-sm font-semibold text-blue-800 hover:underline">
                Birthday Calculator
              </Link>
              <Link to="/age-on-specific-date" className="text-sm font-semibold text-blue-800 hover:underline">
                Age on a Specific Date
              </Link>
            </div>
          </section>
        </aside>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Frequently Asked Questions</h2>
        <h3 className="font-semibold text-slate-800">How many people share my birthday?</h3>
        <p className="mt-2 text-slate-600 leading-relaxed">
          It depends on the date and the directory. Use the date links above to explore the
          birthday listings, then compare your own age with our calculators.
        </p>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          The local date pages contain a small, text-only sample of factual birthday details.
          More names can be added after independent verification.
        </p>
      </section>
    </article>
  );
}

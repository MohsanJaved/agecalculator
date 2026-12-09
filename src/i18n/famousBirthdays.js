import januaryBirthdayRecords from '../data/januaryBirthdayRecords.js';
import februaryBirthdayRecords from '../data/februaryBirthdayRecords.js';

const PUBLIC_BIRTHDAY_RECORDS = {
  january: januaryBirthdayRecords,
  february: februaryBirthdayRecords,
};

export const FAMOUS_BIRTHDAY_MONTHS = [
  { name: 'January', slug: 'january', number: 1 },
  { name: 'February', slug: 'february', number: 2 },
  { name: 'March', slug: 'march', number: 3 },
  { name: 'April', slug: 'april', number: 4 },
  { name: 'May', slug: 'may', number: 5 },
  { name: 'June', slug: 'june', number: 6 },
  { name: 'July', slug: 'july', number: 7 },
  { name: 'August', slug: 'august', number: 8 },
  { name: 'September', slug: 'september', number: 9 },
  { name: 'October', slug: 'october', number: 10 },
  { name: 'November', slug: 'november', number: 11 },
  { name: 'December', slug: 'december', number: 12 },
];

export function getMonthDays(monthNumber) {
  return new Date(Date.UTC(2024, monthNumber, 0)).getUTCDate();
}

export function getFamousBirthdaysPath(month) {
  return `/famous-birthdays/${month.slug}`;
}

export function getFamousBirthdayDayPath(month, day) {
  return `${getFamousBirthdaysPath(month)}/${day}`;
}

export const FAMOUS_BIRTHDAY_ENTRIES = [
  {
    month: 'march',
    day: 14,
    people: [
      { name: 'Albert Einstein', field: 'Theoretical physicist', birthYear: 1879, deathYear: 1955 },
    ],
  },
  {
    month: 'april',
    day: 15,
    people: [
      { name: 'Emma Watson', field: 'Actor and activist', birthYear: 1990 },
    ],
  },
  {
    month: 'may',
    day: 14,
    people: [
      { name: 'Mark Zuckerberg', field: 'Entrepreneur', birthYear: 1984 },
    ],
  },
  {
    month: 'june',
    day: 18,
    people: [
      { name: 'Paul McCartney', field: 'Musician and songwriter', birthYear: 1942 },
    ],
  },
  {
    month: 'july',
    day: 18,
    people: [
      { name: 'Nelson Mandela', field: 'South African president and anti-apartheid leader', birthYear: 1918, deathYear: 2013 },
    ],
  },
  {
    month: 'august',
    day: 4,
    people: [
      { name: 'Barack Obama', field: 'U.S. president and author', birthYear: 1961 },
    ],
  },
  {
    month: 'september',
    day: 15,
    people: [
      { name: 'Agatha Christie', field: 'Novelist and playwright', birthYear: 1890, deathYear: 1976 },
    ],
  },
  {
    month: 'october',
    day: 2,
    people: [
      { name: 'Mahatma Gandhi', field: 'Indian independence leader', birthYear: 1869, deathYear: 1948 },
    ],
  },
  {
    month: 'november',
    day: 7,
    people: [
      { name: 'Marie Curie', field: 'Physicist and chemist', birthYear: 1867, deathYear: 1934 },
    ],
  },
  {
    month: 'december',
    day: 5,
    people: [
      { name: 'Walt Disney', field: 'Animator and film producer', birthYear: 1901, deathYear: 1966 },
    ],
  },
];

export function getFamousBirthdayEntry(monthSlug, day) {
  const recordSource = PUBLIC_BIRTHDAY_RECORDS[monthSlug];
  const people = recordSource?.days[String(day)];
  if (people) {
    const monthName = monthSlug[0].toUpperCase() + monthSlug.slice(1);
    return {
      month: monthSlug,
      day,
      people,
      sourceUrl: `https://en.wikipedia.org/wiki/${monthName}_${day}`,
      sourceAttribution: recordSource.attribution,
    };
  }

  return FAMOUS_BIRTHDAY_ENTRIES.find(
    (entry) => entry.month === monthSlug && entry.day === day
  );
}

import en from '../i18n/en.json';

// The sample data lives on this day, so the preview reads the same whenever it is opened.
export const TODAY = '2026-12-23';

const jalali = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const gregorian = new Intl.DateTimeFormat('en-US', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' });
const part = (f, d, type) => f.formatToParts(d).find((p) => p.type === type).value;

/** Six weeks from today, each with its Persian name. The English name goes to the dictionary. */
export const DAYS = Array.from({ length: 42 }, (_, i) => {
  const d = new Date(TODAY + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + i + 1);
  const text = `${part(jalali, d, 'weekday')} ${part(jalali, d, 'day')} ${part(jalali, d, 'month')}`;
  en[text] ??= gregorian.format(d);
  return {
    iso: d.toISOString().slice(0, 10),
    text,
    column: (d.getUTCDay() + 1) % 7, // the week starts on Saturday
    fa: { day: part(jalali, d, 'day'), month: part(jalali, d, 'month') },
    en: { day: part(gregorian, d, 'day'), month: part(gregorian, d, 'month') },
  };
});
export const dayText = (iso) => DAYS.find((d) => d.iso === iso)?.text ?? '';

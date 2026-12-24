import { STATUS } from '../parts/Visits.jsx';

/** A campaign's state in plain words. */
export const STATE = {
  PENDING: 'در صف بررسی مدیر',
  ACTIVE: 'فعال',
  REJECTED: 'رد شد',
  CHANGES: 'نیاز به اصلاح',
  INACTIVE: 'متوقف',
};
const WORD = { ...STATUS, ...STATE, APPROVED: 'تأیید شد', REJECTED: 'رد شد', BLOCKED: 'بسته', DELETED: 'حذف شد', RESOLVED: 'بررسی شد' };
/** The server writes some states as codes inside its Persian news. */
export const tidy = (text) => text.replace(/\b[A-Z]{4,}\b/g, (x) => WORD[x] || x);

export const KINDS = ['غذا و رستوران', 'زیبایی و مد', 'اقامت و گردشگری', 'لایف‌استایل', 'ورزش و سلامت', 'خانواده و کودک', 'هنر و فرهنگ'];

/** Tehran has kept one offset all year since 2022. */
const SHIFT = 3.5 * 3600000;
export const tehranDay = (iso) => new Date(+new Date(iso) + SHIFT).toISOString().slice(0, 10);
export const tehranHour = (iso) => new Date(+new Date(iso) + SHIFT).toISOString().slice(11, 16);
export const tehranIso = (day, hour) => new Date(`${day}T${hour}:00+03:30`).toISOString();
export const daysAhead = (n) => Array.from({ length: n }, (_, i) => tehranDay(Date.now() + i * 86400000));
export const HOURS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
/** How the server reads what must be published. */
export const details = (note, w) =>
  `${note.trim()}\n\nجزئیات برنامه:\nتعداد استوری: ${w.stories}\nتعداد ریلز: ${w.reels}\nتعداد پست: ${w.posts}\nمهلت انتشار (روز): ${w.days}`;
export const planOf = (text = '') => {
  const part = text.split('\n\nجزئیات برنامه:\n')[1] || '';
  const num = (name, or) => Number(part.match(new RegExp(name.replace(/[()]/g, '\\$&') + ': (\\d{1,3})'))?.[1] ?? or);
  return { stories: num('تعداد استوری', 0), reels: num('تعداد ریلز', 0), posts: num('تعداد پست', 0), days: num('مهلت انتشار (روز)', 7) };
};

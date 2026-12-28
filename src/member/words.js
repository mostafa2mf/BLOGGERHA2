import { STATUS } from '../lib/say.js';
export { planOf } from '../lib/world-plan.js';

/** A campaign's state in plain words. */
export const STATE = {
  PENDING: 'در صف بررسی مدیر',
  ACTIVE: 'فعال',
  REJECTED: 'رد شد',
  CHANGES: 'نیاز به اصلاح',
  INACTIVE: 'تمام شد',
};
const WORD = { ...STATUS, ...STATE, APPROVED: 'تأیید شد', REJECTED: 'رد شد', BLOCKED: 'بسته', DELETED: 'حذف شد', RESOLVED: 'بررسی شد' };
/** The server writes some states as codes inside its Persian news. */
export const tidy = (text) => text.replace(/\b[A-Z]{4,}\b/g, (x) => WORD[x] || x);

/** Kinds of places, with their picture sign. */
export const KIND = {
  'غذا و رستوران': 'dish',
  'کافه و شیرینی': 'cup',
  'زیبایی و مد': 'spark',
  'اقامت و گردشگری': 'bed',
  'کنسرت و رویداد': 'music',
  'هنر و فرهنگ': 'art',
  'ورزش و سلامت': 'sport',
  'خانواده و کودک': 'kids',
  'لایف‌استایل': 'heart',
};
export const KINDS = Object.keys(KIND);
export const LEAST = 100000;
export const SEATS = 2;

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
/** Accounts and hashtags written among the conditions. */
export const tagsIn = (text = '') => [...new Set(text.match(/@[A-Za-z0-9_.]*[A-Za-z0-9_]/g) || [])];
export const hashesIn = (text = '') => [...new Set(text.match(/#[\p{L}\p{N}_\u200c]+/gu) || [])];
/** The conditions as separate lines, without the tags shown elsewhere. */
export const rulesIn = (text = '') =>
  text
    .replace(/[@#][\p{L}\p{N}_.\u200c]+/gu, '')
    .split(/\n|(?<=[.؛!])\s+/)
    .map((x) => x.trim())
    .filter((x) => x.length > 2);

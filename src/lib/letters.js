/**
 * Chat of the sample version. It lives on this device, so what the sample blogger or business sends is what the
 * sample office receives, and the other way round, also between two open tabs. Rows look like the server's own.
 */
const KEY = 'bloggerha-letters';
const HOUR = 3600000;
const at = (hours) => new Date(Date.now() - hours * HOUR).toISOString();
const row = (user, i, mine, body, hours, more, name) => ({
  id: user + '-' + i,
  conversation_id: 'c-' + user,
  sender_id: mine ? user : 'boss',
  sender_name: mine ? name || NAMES[user] : 'مدیر اصلی',
  body,
  image: null,
  voice: null,
  read_at: at(hours),
  created_at: at(hours),
  ...more,
});
const NAMES = { nilou: 'نیلوفر رستگار', anar: 'کافه باغ انار' };
const seed = () => ({
  nilou: [
    row('nilou', 1, true, 'سلام. تعداد فالوورم بیشتر شده ولی هنوز فرصت‌های قبلی را می‌بینم.', 30),
    row('nilou', 2, false, 'سلام نیلوفر. یک عکس از صفحه پروفایلت بفرست تا عدد را به‌روز کنیم.', 29.6),
    row('nilou', 3, true, 'فرستادم.', 29.5, { image: 'cafe' }),
    row('nilou', 4, false, 'آمار فالوور جدیدت ثبت شد و از امروز فرصت‌های بیشتری می‌بینی.', 29),
  ],
  anar: [
    row('anar', 1, true, 'سلام. کمپین شام افتتاح دو روز است در صف تأیید مانده.', 27),
    row('anar', 2, false, 'سلام. شرایط انتشار محتوا در کمپین خالی است. لطفاً تعداد پست و استوری را بنویسید.', 26.5),
    row('anar', 3, true, 'ممنون، همین حالا اضافه می‌کنم.', 26),
    row('anar', 4, false, 'عالی، منتظریم.', 25),
  ],
});
const load = () => {
  try {
    return JSON.parse(window.localStorage.getItem(KEY));
  } catch {
    return null;
  }
};
let all = load() || seed();
const ears = new Set();
window.addEventListener('storage', (e) => {
  if (e.key !== KEY) return;
  all = load() || seed();
  ears.forEach((f) => f());
});
const save = (next) => {
  all = next;
  ears.forEach((f) => f());
  try {
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* no room for more photos: they then last until the page is closed */
  }
};
export const listen = (f) => {
  ears.add(f);
  return () => ears.delete(f);
};
const NONE = [];
export const lettersOf = (user) => all[user] || NONE;
const packed = (blob) =>
  blob
    ? new Promise((ok) => {
        const r = new FileReader();
        r.onload = () => ok(r.result);
        r.readAsDataURL(blob);
      })
    : null;
export async function addLetter(user, sender, m, name) {
  const [image, voice] = await Promise.all([packed(m.image), packed(m.voice)]);
  const fresh = row(user, m.token, sender === user, m.body || '', 0, { image, voice, voice_seconds: m.seconds, read_at: null }, sender === user ? name : undefined);
  save({ ...all, [user]: [...lettersOf(user), fresh].slice(-60) });
}
export function readLetters(user, reader) {
  if (all[user]?.some((m) => !m.read_at && (m.sender_id === user) !== (reader === user)))
    save({ ...all, [user]: all[user].map((m) => ((m.sender_id === user) !== (reader === user) ? { ...m, read_at: m.read_at || at(0) } : m)) });
}

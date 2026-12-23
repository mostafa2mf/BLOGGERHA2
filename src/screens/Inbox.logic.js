import { art } from '../lib/art.js';
import { fa, match } from '../lib/text.js';

export const space = 'Inbox';
export const initial = { open: 1, draft: '', sent: {}, own: {}, shut: {} };

export function logic(s, set, peek) {
  const chip = (name, on, pick) => ({ name, on, pick, bg: on ? 'var(--acc)' : 'var(--chip)', fg: on ? 'var(--acc-ink)' : 'var(--text-2)' });
  const bub = (m) => ({
    text: m.text || '',
    time: m.time,
    pic: !!m.src,
    src: m.src || art.cafe,
    side: m.me ? 'flex-start' : 'flex-end',
    bg: m.me ? 'var(--acc)' : 'var(--bubble)',
    fg: m.me ? 'var(--acc-ink)' : 'var(--text)',
    tc: m.me ? 'var(--acc-ink)' : 'var(--muted)',
  });
  const base = [
    {
      id: 1,
      name: 'ترانه سپهری',
      line: 'لینک تأیید ایمیل باز نمی‌شود',
      tag: '۳ ساعت',
      late: true,
      who: 'بلاگر',
      msgs: [
        { text: 'سلام. لینک تأیید ایمیل را که می‌زنم صفحه خالی باز می‌شود.', time: 'امروز، ۶:۴۲' },
        { text: 'با کروم گوشی هم امتحان کردم، همان بود.', time: 'امروز، ۶:۴۵' },
      ],
    },
    {
      id: 2,
      name: 'رستوران نارون',
      line: 'تغییر ساعت کمپین',
      tag: '۴۰ دقیقه',
      who: 'کسب‌وکار',
      msgs: [{ text: 'سلام. می‌خواهیم شام یکشنبه را از ساعت ۲۰ به ۲۱ ببریم. مهمان‌ها باید دوباره تأیید کنند؟', time: 'امروز، ۹:۰۲' }],
    },
    {
      id: 3,
      name: 'کیان مهرجو',
      line: 'اعتراض به امتیاز',
      tag: '۱۲ دقیقه',
      who: 'بلاگر',
      msgs: [{ text: 'امتیاز آخرم ۲ شده ولی من سر ساعت رسیدم. عکس با ساعت دارم.', src: art.cafe, time: 'امروز، ۹:۳۰' }],
    },
    {
      id: 4,
      name: 'کافه باغ انار',
      line: 'ممنون، همین حالا اضافه می‌کنم.',
      tag: 'پاسخ داده شد',
      answered: true,
      who: 'کسب‌وکار',
      msgs: [
        { text: 'سلام. کمپین شام افتتاح دو روز است در صف تأیید مانده.', time: 'امروز، ۹:۱۲' },
        { me: true, text: 'سلام. شرایط انتشار محتوا در کمپین خالی است. لطفاً تعداد پست و استوری را بنویسید.', time: 'امروز، ۹:۴۰' },
        { text: 'ممنون، همین حالا اضافه می‌کنم.', time: 'امروز، ۹:۴۴' },
      ],
    },
  ];
  const cur = base.find((b) => b.id === s.open);
  const mine = s.sent[cur.id] || [];
  const shut = !!s.shut[cur.id];
  const ok = (b) => b.answered || (s.sent[b.id] || []).length || s.shut[b.id];
  const wait = base.filter((b) => !ok(b)).length;
  const push = (m) => set({ sent: { ...s.sent, [cur.id]: mine.concat([m]) }, own: { ...s.own, [cur.id]: true }, draft: '' });
  const quick = [
    ['سلام و پیگیری', 'سلام. ممنون که خبر دادی، همین حالا بررسی می‌کنم.'],
    ['لینک تازه', 'سلام. یک لینک تأیید تازه برایت فرستادیم. لینک قبلی دیگر کار نمی‌کند.'],
    ['تأیید دوباره', 'بله. با تغییر ساعت، همه مهمان‌ها باید دوباره تأیید کنند و خودکار خبردار می‌شوند.'],
  ];
  const vals = {
    title: wait ? fa(wait) + ' نفر منتظر پاسخ‌اند' : 'همه جواب گرفتند',
    list: base.map((b) => ({
      ...b,
      tag: s.shut[b.id] ? 'بسته' : ok(b) ? 'پاسخ داده شد' : b.tag,
      tagColor: ok(b) ? 'var(--sage)' : b.late ? 'var(--warn)' : 'var(--text-3)',
      on: b.id === s.open,
      bg: b.id === s.open ? 'var(--acc-soft)' : 'transparent',
      open: () => set({ open: b.id, draft: '' }),
    })),
    cur,
    owner: cur.who + (s.own[cur.id] || cur.answered ? '، مسئول: تو' : '، بدون مسئول'),
    free: !s.own[cur.id] && !cur.answered,
    take: () => set({ own: { ...s.own, [cur.id]: true } }),
    close: () => set({ shut: { ...s.shut, [cur.id]: !shut } }),
    closeText: shut ? 'باز کردن گفتگو' : 'بستن گفتگو',
    isOpen: !shut,
    msgs: cur.msgs.concat(mine).map(bub),
    quick: quick.map((t) => chip(t[0], s.draft === t[1], () => set({ draft: t[1] }))),
    draft: s.draft,
    onDraft: (e) => set({ draft: e.target.value }),
    noDraft: !s.draft.trim(),
    sendBg: s.draft.trim() ? 'var(--acc)' : 'var(--line)',
    sendFg: s.draft.trim() ? 'var(--acc-ink)' : 'var(--muted)',
    send: () => {
      if (s.draft.trim()) push({ me: true, text: s.draft.trim(), time: 'همین حالا' });
    },
    attach: () => push({ me: true, src: art.cafe, time: 'همین حالا' }),
  };
  return vals;
}

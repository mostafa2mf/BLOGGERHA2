import { art } from '../lib/art.js';
import { fa, match } from '../lib/text.js';

export const space = 'Members';
export const initial = { find: '', tab: 'همه', open: 1, sure: false, off: {}, rights: {}, memo: {} };

export function logic(s, set, peek) {
  const chip = (name, on, pick) => ({ name, on, pick, bg: on ? 'var(--acc)' : 'var(--chip)', fg: on ? 'var(--acc-ink)' : 'var(--text-2)' });
  const sw = (text, on, flip, light) => ({
    text,
    on,
    flip,
    line: light ? 'var(--paper-line)' : 'var(--line)',
    bg: on ? (light ? 'var(--ok)' : 'var(--acc)') : light ? 'var(--off)' : 'var(--off)',
    side: on ? 'flex-end' : 'flex-start',
    knob: on && !light ? 'var(--acc-ink)' : 'var(--knob)',
  });
  const base = [
    {
      id: 1,
      tab: 'بلاگر',
      name: 'نیلوفر رستگار',
      line: 'بلاگر، تهران',
      open: 2,
      facts: [
        ['فالوور', '۴۸ هزار'],
        ['همکاری تمام‌شده', '۶'],
        ['اعتبار', '۹۲ از ۱۰۰'],
      ],
    },
    {
      id: 2,
      tab: 'بلاگر',
      name: 'کیان مهرجو',
      line: 'بلاگر، شیراز',
      open: 1,
      facts: [
        ['فالوور', '۱۲۰ هزار'],
        ['همکاری تمام‌شده', '۱۱'],
        ['اعتبار', '۸۸ از ۱۰۰'],
      ],
    },
    {
      id: 3,
      tab: 'کسب‌وکار',
      name: 'کافه باغ انار',
      line: 'کسب‌وکار، تهران',
      open: 11,
      facts: [
        ['کمپین فعال', '۲'],
        ['کمپین تمام‌شده', '۴'],
        ['پاسخ به درخواست‌ها', '۹۵٪'],
      ],
    },
    {
      id: 4,
      tab: 'کسب‌وکار',
      name: 'رستوران نارون',
      line: 'کسب‌وکار، تهران',
      open: 6,
      facts: [
        ['کمپین فعال', '۱'],
        ['کمپین تمام‌شده', '۷'],
        ['پاسخ به درخواست‌ها', '۸۱٪'],
      ],
    },
    {
      id: 5,
      tab: 'کارکنان',
      name: 'شیما وکیلی',
      line: 'کارمند پشتیبانی',
      staff: [0, 1, 0, 0],
      facts: [
        ['آخرین ورود', 'امروز، ۸:۵۵'],
        ['ورود دو مرحله‌ای', 'روشن'],
      ],
    },
    {
      id: 6,
      tab: 'کارکنان',
      name: 'بهراد نامی',
      line: 'کارمند بررسی',
      staff: [0, 1, 1, 1],
      facts: [
        ['آخرین ورود', 'دیروز، ۱۸:۲۰'],
        ['ورود دو مرحله‌ای', 'روشن'],
      ],
    },
  ];
  const q = s.find.trim();
  const shown = base.filter((b) => (s.tab === 'همه' || b.tab === s.tab) && (!q || match(b.name + ' ' + b.line, q)));
  const cur = shown.find((b) => b.id === s.open) || shown[0];
  const bl = !!cur && !!s.off[cur.id];
  const r = cur && cur.staff ? s.rights[cur.id] || cur.staff : [];
  const vals = {
    find: s.find,
    onFind: (e) => set({ find: e.target.value }),
    tabs: ['همه', 'بلاگر', 'کسب‌وکار', 'کارکنان'].map((t) => chip(t, s.tab === t, () => set({ tab: t, sure: false }))),
    list: shown.map((b) => ({
      ...b,
      tag: s.off[b.id] ? 'مسدود' : '',
      tagColor: s.off[b.id] ? 'var(--warn)' : 'var(--sage)',
      on: b === cur,
      bg: b === cur ? 'var(--acc-soft)' : 'transparent',
      open: () => set({ open: b.id, sure: false }),
    })),
    sheets: [
      {
        name: 'اعضا',
        rows: [
          ['نام', 'گروه', 'نقش و شهر', 'وضعیت', 'مورد باز'],
          ...shown.map((b) => [b.name, b.tab, b.line, s.off[b.id] ? 'مسدود' : 'فعال', b.open || 0]),
        ],
      },
    ],
    empty: !shown.length,
    has: !!cur,
    cur: cur || {},
    facts: cur ? cur.facts.map((k) => ({ a: k[0], b: k[1] })) : [],
    isStaff: !!cur && !!cur.staff,
    rights: r.length
      ? ['مدیریت اعضا و کمپین', 'پیام‌ها', 'تأییدها', 'آمار'].map((t, i) =>
          sw(t, !!r[i], () => set({ rights: { ...s.rights, [cur.id]: r.map((x, j) => (j === i ? !x : x)) } }), true),
        )
      : [],
    memo: cur ? s.memo[cur.id] || '' : '',
    onMemo: (e) => set({ memo: { ...s.memo, [cur.id]: e.target.value } }),
    canBlock: !bl && !s.sure,
    sure: !bl && s.sure,
    blocked: bl,
    askBlock: () => set({ sure: true }),
    cancel: () => set({ sure: false }),
    block: () => set({ off: { ...s.off, [cur.id]: true }, sure: false }),
    unblock: () => set({ off: { ...s.off, [cur.id]: false } }),
    warn: cur && cur.open ? fa(cur.open) + ' دعوت باز لغو می‌شود و طرف‌ها خبردار می‌شوند.' : 'دسترسی این نفر همین لحظه قطع می‌شود.',
  };
  return vals;
}

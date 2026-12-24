import { art } from '../lib/art.js';
import { dayText } from '../lib/dates.js';
import { fa } from '../lib/text.js';

// What each past or running campaign offered, so it can be made again.
const AGAIN = {
  1: { name: 'عصرانه پاییزی', gift: 'عصرانه دو نفره', pic: 'pastry', hour: '17:00', seats: 5, fans: 20, post: 0, reel: 0, story: 3 },
  2: { name: 'تجربه منوی زمستانی', gift: 'شام دو نفره', pic: 'cafe', hour: '18:30', seats: 6, fans: 20, post: 1, reel: 0, story: 3 },
  3: { name: 'صبحانه آخر هفته', gift: 'صبحانه دو نفره', pic: 'breakfast', hour: '9:30', seats: 8, fans: 20, post: 1, reel: 0, story: 2 },
  5: { name: 'چای و کتاب', gift: 'چای و کیک دو نفره', pic: 'tea', hour: '17:00', seats: 8, fans: 10, post: 1, reel: 0, story: 0 },
};

export const space = 'business';
export const initial = { log: [], open: 1, seen: { 'ساغر امینی': 'in', 'پدرام نوری': 'in' }, done: false, arrived: {} };

export function logic(s, set, peek, say) {
  // The admin desk writes its decision on item 7, which is this business's new campaign.
  const answer = (peek('admin').log || []).find((l) => l.id === 7)?.what;
  const state = !answer ? 'wait' : answer === 'تأیید شد' ? 'live' : answer === 'رد شد' ? 'refused' : 'sentBack';
  const taken = fa(5 + (s.log || []).filter((l) => l.ok).length);
  const reply = peek('blogger').stage?.[1];
  const opening = (peek('admin').log || []).find((l) => l.id === 1)?.what === 'تأیید شد';
  const base = [
    { id: 1, kind: 'check', name: 'عصرانه پاییزی', line: 'دوشنبه ۳۰ آذر', tag: 'ثبت حضور', img: art.pastry },
    {
      id: 2,
      kind: 'ready',
      name: 'تجربه منوی زمستانی',
      line: 'فردا، ساعت ۱۸:۳۰',
      tag: reply === 'ready' ? 'آماده' : 'منتظر تأیید',
      img: art.cafe,
    },
    { id: 3, kind: 'open', name: 'صبحانه آخر هفته', line: 'جمعه ۱۱ دی، ساعت ۹:۳۰', tag: taken + ' از ۸', img: art.breakfast },
    {
      id: 4,
      kind: opening ? 'live' : 'fix',
      name: 'شام افتتاح شعبه دوم',
      line: 'پنجشنبه ۱۷ دی، ساعت ۲۰',
      tag: opening ? 'تأیید شد' : 'اصلاح',
      img: art.table,
    },
    { id: 5, kind: 'report', name: 'چای و کتاب', line: 'یکشنبه ۱۵ آذر', tag: 'تمام شده', img: art.tea },
    ...(s.sent
      ? [
          {
            id: 6,
            kind: state,
            name: s.f.name,
            line: dayText(s.f.iso) + '، ساعت ' + fa(s.f.hour),
            tag: { wait: 'در صف تأیید', live: 'تأیید شد', sentBack: 'اصلاح', refused: 'رد شد' }[state],
            img: art[s.f.pic],
          },
        ]
      : []),
  ];
  const col = {
    check: 'var(--warn)',
    ready: reply === 'ready' ? 'var(--sage)' : 'var(--gold)',
    open: 'var(--gold)',
    fix: 'var(--warn)',
    report: 'var(--text-3)',
    wait: 'var(--gold)',
    live: 'var(--sage)',
    refused: 'var(--warn)',
    sentBack: 'var(--warn)',
  };
  const cur = base.find((b) => b.id === s.open) || base[0];
  const people = ['ساغر امینی', 'پدرام نوری', 'المیرا صدر', 'فرزاد کیا', 'نگین پارسا'];
  const left = people.filter((p) => !s.seen[p]).length;
  const came = people.filter((p) => s.seen[p] === 'in').length;
  const kind = cur.kind === 'check' && s.done ? 'checked' : cur.kind;
  const mark = (p, v) => () => set({ seen: { ...s.seen, [p]: v } });
  const coming = [
    ['سارا نیک‌پور', 1],
    ['مانی آذر', 1],
    ['هستی بهار', 1],
    ['آرش دلاور', 1],
    ['یلدا فتحی', 1],
    ['نیلوفر رستگار', reply === 'ready' ? 1 : 0],
  ];
  const arrived = s.arrived || {};
  const tomorrow = cur.kind === 'ready';
  const vals = {
    // the door: who may come in, who already has, and what a scanned pass does
    door: tomorrow ? coming.filter((p) => p[1]).map((p) => p[0]) : people,
    here: (name) => (tomorrow ? !!arrived[name] : s.seen[name] === 'in'),
    letIn: (name) => {
      const before = tomorrow ? { arrived } : { seen: s.seen };
      set(tomorrow ? { arrived: { ...arrived, [name]: true } } : { seen: { ...s.seen, [name]: 'in' } });
      say('ورود ثبت شد: ' + name, () => set(before));
    },
    again: AGAIN[cur.id],
    waiting: !!s.sent,
    copy: () => {
      const before = { f: s.f, step: s.step };
      set({ f: { ...AGAIN[cur.id], iso: '2027-01-08', place: 'تهران، خیابان ایرانشهر', note: '' }, step: 1, tried: false });
      say('از روی کمپین قبلی پر شد. زمان تازه را انتخاب کنید.', () => set(before));
    },
    title: s.done ? (opening ? 'همه کمپین‌ها روی روال‌اند' : 'یک کمپین اصلاح می‌خواهد') : 'ثبت حضور تا امشب باز است',
    list: base.map((b) => ({
      ...b,
      tag: b.id === 1 && s.done ? 'ثبت شد' : b.tag,
      tagColor: b.id === 1 && s.done ? 'var(--sage)' : col[b.kind],
      on: b.id === s.open,
      bg: b.id === s.open ? 'var(--acc-soft)' : 'transparent',
      open: () => set({ open: b.id }),
    })),
    cur,
    isCheck: kind === 'check',
    isChecked: kind === 'checked',
    isReady: kind === 'ready',
    isOpen: kind === 'open',
    isFix: kind === 'fix',
    isReport: kind === 'report',
    isWait: kind === 'wait',
    isLive: kind === 'live',
    isBack: kind === 'sentBack' || kind === 'refused',
    taken,
    guests: people.map((p) => {
      const v = s.seen[p];
      return {
        name: p,
        isIn: v === 'in',
        isOut: v === 'out',
        inBg: v === 'in' ? 'var(--ok)' : 'transparent',
        inFg: v === 'in' ? '#ffffff' : 'var(--ink)',
        outBg: v === 'out' ? 'var(--danger-2)' : 'transparent',
        outFg: v === 'out' ? '#ffffff' : 'var(--ink)',
        came: mark(p, 'in'),
        missed: mark(p, 'out'),
      };
    }),
    notAll: left > 0,
    finText: left ? fa(left) + ' نفر مانده' : 'ثبت نهایی حضور',
    finBg: left ? 'var(--paper-line)' : 'var(--acc)',
    finFg: left ? 'var(--ink-2)' : 'var(--acc-ink)',
    finish: () => {
      if (!left) set({ done: true });
    },
    reopen: () => set({ done: false }),
    checkedText: fa(came) + ' نفر از ۵ نفر آمدند و حضورشان ثبت شد.',
    coming: coming.map((p) => ({
      name: p[0],
      state: arrived[p[0]] ? 'رسید' : p[1] ? 'می‌آید' : reply === 'gone' ? 'انصراف داد' : 'منتظر تأیید ساعت جدید',
      c: p[1] ? 'var(--ok-ink)' : 'var(--danger)',
    })),
    funnel: [
      ['درخواست', 21],
      ['پذیرش', 8],
      ['حضور', 7],
      ['ریویو', 7],
    ].map((b) => ({ text: b[0], n: fa(b[1]), w: (b[1] / 21) * 82 + '%' })),
  };
  return vals;
}

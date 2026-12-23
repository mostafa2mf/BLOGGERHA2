import { art } from '../lib/art.js';
import { OFFERS } from '../data/offers.js';
import { fa } from '../lib/text.js';

/** The four review photos as the home screen shows them. */
export function reviewSlots(s) {
  const left = s.photos.filter((x) => !x).length;
  return {
    reviewOpen: !['pending', 'done'].includes(s.stage[2]),
    reviewTitle: left ? fa(left) + ' عکس تا پایان ریویو' : 'عکس‌ها کامل است، ریویو را بفرست',
    slots: s.photos.map((on, i) => ({
      aria: (on ? 'عکس رسیده ' : 'افزودن عکس ') + fa(i + 1),
      on,
      line: on ? '0 solid transparent' : '1.5px dashed var(--edge)',
      bg: on ? `var(--shot-${i + 1}) center / cover` : 'var(--field)',
    })),
  };
}

export const space = 'blogger';
export const initial = {
  open: 2,
  stage: {},
  asked: { 2: true },
  photos: [true, true, false, false],
  note: 'غروب روبه‌روی دریا بهترین قاب سفر بود.',
  link: '',
};

export function logic(s, set, peek, say, setAll) {
  const base = [
    ...OFFERS.filter((o) => s.asked[o.id]).map((o) => ({
      id: 100 + o.id,
      offer: o.id,
      stage: 'sent',
      name: o.name,
      when: o.when,
      where: o.where,
      deal: o.give + '، در برابر ' + o.ask,
      img: o.img,
    })),
    {
      id: 1,
      stage: 'confirm',
      name: 'تجربه منوی زمستانی',
      when: 'پنجشنبه ۳ دی، ساعت ۱۸:۳۰',
      where: 'کافه باغ انار، تهران، خیابان ایرانشهر',
      deal: 'میز برای دو نفر، در برابر یک پست و سه استوری',
      img: art.cafe,
    },
    {
      id: 2,
      stage: 'review',
      name: 'یک شب در هتل ساحل',
      when: 'یکشنبه ۲۹ آذر',
      where: 'هتل ساحل، کیش',
      deal: 'مهلت ریویو تا شنبه ۵ دی',
      img: art.hotel,
    },
    {
      id: 4,
      stage: 'done',
      name: 'کارگاه کیک ترمه',
      when: 'پنجشنبه ۱۲ آذر',
      where: 'قنادی ترمه، تهران',
      deal: 'کارگاه یک‌نفره، در برابر یک ریلز',
      img: art.pastry,
    },
  ];
  const rank = { confirm: 0, review: 0, sent: 1, ready: 1, pending: 1, done: 2, gone: 3 };
  // the admin desk decides on the review as item 9
  const verdict = (peek('admin').log || []).find((l) => l.id === 9)?.what;
  const st = (i) => {
    const own = s.stage[i.id] || i.stage;
    return own === 'pending' && verdict ? { 'تأیید شد': 'done', 'رد شد': 'gone' }[verdict] || 'review' : own;
  };
  base.sort((a, b) => rank[st(a)] - rank[st(b)] || a.id - b.id);
  const cur = base.find((i) => i.id === s.open) || base.find((i) => i.id === 2);
  const now = st(cur);
  const go = (x) => () => set({ stage: { ...s.stage, [cur.id]: x } });
  const tag = {
    confirm: ['پاسخ بده', 'var(--warn)'],
    review: ['ریویو بفرست', 'var(--warn)'],
    sent: ['در انتظار', 'var(--text-3)'],
    ready: ['تأیید شده', 'var(--sage)'],
    pending: ['در بررسی', 'var(--gold)'],
    done: ['کامل', 'var(--sage)'],
    gone: ['لغو شده', 'var(--text-3)'],
  };
  const need = base.filter((i) => ['confirm', 'review'].includes(st(i))).length;
  const pos = { sent: 0, confirm: 1, ready: 1, gone: 0, review: 2, pending: 3, done: 4 }[now];
  const n = s.photos.filter(Boolean).length;
  const miss = [];
  if (n < 4) miss.push(fa(4 - n) + ' عکس');
  if (s.note.trim().length < 10) miss.push('متن تجربه');
  if (!/^https?:\/\/\S+\.\S+/.test(s.link.trim())) miss.push(s.link.trim() ? 'لینک کامل پست' : 'لینک پست');
  const vals = {
    title: need ? fa(need) + ' همکاری منتظر توست' : 'همه کارها انجام شد',
    list: base.map((i) => ({
      ...i,
      line: i.when,
      tag: tag[st(i)][0],
      tagColor: tag[st(i)][1],
      on: i === cur,
      bg: i === cur ? 'var(--acc-soft)' : 'transparent',
      open: () => set({ open: i.id }),
    })),
    cur,
    steps: ['پذیرش', 'حضور', 'ریویو', 'پایان'].map((text, i) => ({
      text,
      bg: i < pos ? 'var(--ok)' : i === pos ? 'var(--gold-2)' : 'var(--paper-line)',
      w: i === pos ? 700 : 400,
      c: i <= pos ? 'var(--ink)' : 'var(--ink-2)',
    })),
    isConfirm: now === 'confirm',
    isReady: now === 'ready',
    isGone: now === 'gone',
    isSent: now === 'sent',
    isReview: now === 'review',
    isPending: now === 'pending',
    isDone: now === 'done',
    yes: go('ready'),
    no: () => {
      const { asked, stage } = s;
      if (cur.offer) set({ asked: { ...asked, [cur.offer]: false } });
      else go('gone')();
      say(cur.offer ? 'درخواستت پس گرفته شد.' : 'انصرافت ثبت شد.', () => set({ asked, stage }));
    },
    back: go(cur.stage),
    send: () => {
      if (miss.length) return;
      // a corrected review is a new file for the desk
      setAll((all) => ({
        ...all,
        admin: { ...all.admin, log: (all.admin?.log || []).filter((l) => l.id !== 9) },
        blogger: { ...all.blogger, stage: { ...s.stage, 2: 'pending' } },
      }));
    },
    photoTitle: n === 4 ? 'هر چهار عکس آماده است' : fa(n) + ' عکس از ۴ رسیده',
    photos: s.photos.map((on, i) => ({
      aria: (on ? 'حذف عکس ' : 'افزودن عکس ') + fa(i + 1),
      icon: on ? 0 : 1,
      line: on ? '0 solid var(--paper-edge)' : '1.500px dashed var(--paper-edge)',
      bg: on ? `var(--shot-${i + 1}) center / cover` : 'var(--paper-field)',
      flip: () => set({ photos: s.photos.map((x, j) => (j === i ? !x : x)) }),
    })),
    note: s.note,
    onNote: (e) => set({ note: e.target.value }),
    link: s.link,
    onLink: (e) => set({ link: e.target.value }),
    missing: miss.length ? 'برای ارسال مانده: ' + miss.join('، ') : 'همه چیز کامل است.',
    notReady: miss.length > 0,
    sendBg: miss.length ? 'var(--paper-line)' : 'var(--acc)',
    sendFg: miss.length ? 'var(--ink-2)' : 'var(--acc-ink)',
  };
  return vals;
}

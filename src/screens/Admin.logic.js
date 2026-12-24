import { art } from '../lib/art.js';
import { fa, match } from '../lib/text.js';

// A new registration from this preview, as the desk sees it.
const applicant = ({ role, f }) => ({
  id: 8,
  tab: 'عضویت',
  name: f.name,
  kind: role === 'business' ? 'عضویت کسب‌وکار' : 'عضویت بلاگر',
  wait: 'همین حالا',
  checks: [
    [1, 'ایمیل تأیید شده است'],
    [1, role === 'business' ? 'مشخصات برند کامل است' : 'شهر و دسته‌بندی کامل است'],
  ],
});

export const space = 'admin';
export const initial = {
  ...{ log: [], open: 1, mode: null },
  ...{ log: [], open: 1, mode: null, tab: 'همه', find: '', multi: false, picked: [] },
};

export function logic(s, set, peek, say) {
  const items = [
    {
      id: 1,
      tab: 'کمپین',
      name: 'شام افتتاح شعبه دوم',
      kind: 'کمپین، کافه باغ انار',
      wait: '۲ روز',
      late: true,
      checks: [
        [1, 'حساب کسب‌وکار فعال است'],
        [1, 'تاریخ، نشانی و ظرفیت کامل است'],
        [0, 'شرایط انتشار محتوا نوشته نشده'],
        [1, 'تصویر کمپین مجاز است'],
      ],
    },
    {
      id: 2,
      tab: 'عضویت',
      name: 'رها فرهمند',
      kind: 'عضویت بلاگر',
      wait: '۱ روز',
      late: true,
      checks: [
        [1, 'ایمیل تأیید شده است'],
        [1, 'شهر و دسته‌بندی کامل است'],
        [1, 'صفحه اینستاگرام در دسترس است'],
        [0, 'عدد فالوور با صفحه نمی‌خواند'],
      ],
    },
    {
      id: 3,
      tab: 'ریویو',
      name: 'ریویوی هتل ساحل',
      kind: 'ریویو، سارا نیک‌پور',
      wait: '۹ ساعت',
      checks: [
        [1, 'هر چهار عکس رسیده است'],
        [1, 'حضور ثبت شده است'],
        [1, 'متن ریویو کامل است'],
      ],
    },
    {
      id: 4,
      tab: 'عضویت',
      name: 'آترا',
      kind: 'عضویت کسب‌وکار',
      wait: '۶ ساعت',
      checks: [
        [1, 'ایمیل تأیید شده است'],
        [1, 'مشخصات برند کامل است'],
        [0, 'نشانی ثبت نشده'],
      ],
    },
    {
      id: 5,
      tab: 'عضویت',
      name: 'پویا دانش',
      kind: 'عضویت بلاگر',
      wait: '۴ ساعت',
      checks: [
        [1, 'ایمیل تأیید شده است'],
        [1, 'پروفایل کامل است'],
        [1, 'عدد فالوور با صفحه می‌خواند'],
      ],
    },
    {
      id: 6,
      tab: 'پروفایل',
      name: 'تغییر شهر مانی آذر',
      kind: 'ویرایش پروفایل',
      wait: '۱ ساعت',
      checks: [
        [1, 'حساب فعال است'],
        [1, 'دعوت بازی در شهر قبلی ندارد'],
      ],
    },
  ];
  const mine = peek('business');
  if (mine.sent)
    items.push({
      id: 7,
      tab: 'کمپین',
      name: mine.f.name,
      kind: 'کمپین، کافه باغ انار',
      wait: 'همین حالا',
      checks: [
        [1, 'حساب کسب‌وکار فعال است'],
        [1, 'تاریخ، نشانی و ظرفیت کامل است'],
        [1, 'شرایط انتشار محتوا نوشته شده'],
        [1, 'تصویر کمپین مجاز است'],
      ],
    });
  const join = peek('signup');
  if (join.mailed) items.push(applicant(join));
  const guest = peek('blogger');
  if (guest.stage?.[2] === 'pending')
    items.push({
      id: 9,
      tab: 'ریویو',
      name: 'ریویوی هتل ساحل',
      kind: 'ریویو، نیلوفر رستگار',
      wait: 'همین حالا',
      checks: [
        [1, 'هر چهار عکس رسیده است'],
        [1, 'حضور ثبت شده است'],
        [1, 'متن ریویو کامل است'],
      ],
    });
  const left = items.filter((i) => !s.log.some((l) => l.id === i.id));
  const q = s.find.trim();
  const shown = left.filter((i) => (s.tab === 'همه' || i.tab === s.tab) && (!q || match(i.name + ' ' + i.kind, q)));
  const cur = shown.find((i) => i.id === s.open) || shown[0];
  const flaw = !!cur && cur.checks.some((k) => !k[0]);
  const decide = (what) => () => {
    const log = s.log;
    set({ log: s.log.concat([{ id: cur.id, what }]), mode: null, open: null });
    say(cur.name + ' ' + what, () => set({ log, open: cur.id, mode: null }));
  };
  const chosen = left.filter((i) => s.picked.includes(i.id));
  const whole = chosen.filter((i) => i.checks.every((k) => k[0]));
  const many = (list, what) => () => {
    const log = s.log;
    set({ log: log.concat(list.map((i) => ({ id: i.id, what }))), picked: [], multi: false, open: null, mode: null });
    say(fa(list.length) + ' پرونده ' + what, () => set({ log, picked: s.picked, multi: true }));
  };
  const last = s.log[s.log.length - 1];
  const reasons = {
    fix: ['یک بخش ناقص است', 'اطلاعات با مدرک نمی‌خواند', 'تصویر مناسب نیست'],
    reject: ['شرایط لازم را ندارد', 'اطلاعات نادرست است', 'تکراری است'],
  };
  const count = (t) => left.filter((i) => t === 'همه' || i.tab === t).length;
  const days = [
    ['پنجشنبه', '۳ دی', 4],
    ['جمعه', '۴ دی', 6],
    ['شنبه', '۵ دی', 2],
    ['یکشنبه', '۶ دی', 3],
    ['دوشنبه', '۷ دی', 0],
    ['سه‌شنبه', '۸ دی', 2],
    ['چهارشنبه', '۹ دی', 1],
  ];
  return {
    title: left.length ? fa(left.length) + ' تصمیم منتظر توست' : 'صف خالی شد',
    multi: s.multi,
    flip: () => set({ multi: !s.multi, picked: [] }),
    allOn: shown.length > 0 && shown.every((i) => s.picked.includes(i.id)),
    pickAll: () => set({ picked: shown.every((i) => s.picked.includes(i.id)) ? [] : shown.map((i) => i.id) }),
    count: chosen.length,
    whole: whole.length,
    okText: 'تأیید ' + fa(whole.length) + ' پرونده',
    fixText: 'برگرداندن ' + fa(chosen.length) + ' پرونده',
    lacking: chosen.length > whole.length ? fa(chosen.length - whole.length) + ' پرونده نقص دارد و تأیید نمی‌شود.' : '',
    okAll: many(whole, 'تأیید شد'),
    fixAll: many(chosen, 'برای اصلاح برگشت'),
    find: s.find,
    onFind: (e) => set({ find: e.target.value }),
    tabs: ['همه', 'عضویت', 'کمپین', 'ریویو', 'پروفایل'].map((t) => ({
      name: t + ' ' + fa(count(t)),
      on: s.tab === t,
      bg: s.tab === t ? 'var(--gold)' : 'var(--chip)',
      fg: s.tab === t ? 'var(--on-gold)' : 'var(--text-2)',
      pick: () => set({ tab: t, mode: null }),
    })),
    list: shown.map((i) => {
      const on = i === cur;
      return {
        ...i,
        on,
        bg: s.multi ? (s.picked.includes(i.id) ? 'var(--acc-soft)' : 'transparent') : on ? 'var(--acc-soft)' : 'transparent',
        fg: 'var(--text)',
        sub: on ? 'var(--text-2)' : 'var(--muted)',
        waitColor: i.late ? 'var(--warn)' : 'var(--muted)',
        picked: s.picked.includes(i.id),
        pick: () => set({ picked: s.picked.includes(i.id) ? s.picked.filter((x) => x !== i.id) : [...s.picked, i.id] }),
        open: () => set({ open: i.id, mode: null }),
      };
    }),
    empty: !shown.length,
    has: !!cur,
    cur: cur
      ? {
          ...cur,
          checks: cur.checks.map((k) => ({
            text: k[1],
            icon: k[0] ? '#tick' : '#warn',
            bg: k[0] ? 'var(--ok)' : 'var(--danger-2)',
            w: k[0] ? 400 : 700,
          })),
        }
      : { checks: [] },
    deciding: !s.mode,
    reasoning: !!s.mode,
    reasonTitle: s.mode === 'fix' ? 'چه چیزی اصلاح شود؟' : 'دلیل رد چیست؟',
    reasons: (reasons[s.mode] || []).map((t) => ({ text: t, pick: decide(s.mode === 'fix' ? 'برای اصلاح برگشت' : 'رد شد') })),
    okBg: flaw ? 'transparent' : 'var(--acc)',
    okFg: flaw ? 'var(--ink)' : 'var(--acc-ink)',
    fixBg: flaw ? 'var(--acc)' : 'transparent',
    fixFg: flaw ? 'var(--acc-ink)' : 'var(--ink)',
    okOrder: flaw ? 2 : 1,
    fixOrder: flaw ? 1 : 2,
    approve: decide('تأیید شد'),
    askFix: () => set({ mode: 'fix' }),
    askReject: () => set({ mode: 'reject' }),
    back: () => set({ mode: null }),
    last: false,
    lastText: last ? items.find((i) => i.id === last.id).name + ' ' + last.what : '',
    undo: () => set({ log: s.log.slice(0, -1), open: last.id, mode: null }),
    days: days.map((d, i) => ({ day: d[0], date: d[1], n: fa(d[2]), h: d[2] * 9 + 3 + 'px', bg: i === 0 ? 'var(--gold)' : 'var(--off)' })),
  };
}

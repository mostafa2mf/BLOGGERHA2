import { art } from '../lib/art.js';
import { fa, match } from '../lib/text.js';

export const space = 'History';
export const initial = { tab: 'همه', back: {}, two: true, alert: true };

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
    { tab: 'تصمیم', what: 'عضویت هستی بهار تأیید شد', who: 'بهراد نامی', time: 'امروز، ۹:۲۰' },
    { tab: 'حساب', what: 'دسترسی آمار برای بهراد نامی روشن شد', who: 'مدیر اصلی', time: 'امروز، ۸:۵۰' },
    { tab: 'تصمیم', what: 'کمپین شیرینی یلدا رد شد: تکراری است', who: 'بهراد نامی', time: 'دیروز، ۱۸:۱۴' },
    { tab: 'کمپین', what: 'ساعت منوی زمستانی به ۱۸:۳۰ تغییر کرد', who: 'کافه باغ انار', time: 'دیروز، ۱۵:۰۲' },
    { tab: 'حساب', what: 'حساب گالری نقش حذف شد', who: 'مدیر اصلی', time: 'دیروز، ۱۱:۳۷' },
    { tab: 'تصمیم', what: 'ریویوی سارا نیک‌پور برای اصلاح برگشت', who: 'شیما وکیلی', time: '۳۰ آذر، ۱۷:۴۵' },
  ];
  const back = Object.keys(s.back)
    .filter((k) => s.back[k])
    .map((k) => ({ tab: k === 'گالری نقش' ? 'حساب' : 'کمپین', what: k + ' بازگردانده شد', who: 'مدیر اصلی', time: 'همین حالا' }));
  const vals = {
    tabs: ['همه', 'تصمیم', 'کمپین', 'حساب'].map((t) => chip(t, s.tab === t, () => set({ tab: t }))),
    log: back.concat(base).filter((g) => s.tab === 'همه' || g.tab === s.tab),
    trash: [
      ['گالری نقش', 'حساب کسب‌وکار، ۲۹ روز تا حذف کامل'],
      ['کمپین چای بهاری', 'کمپین، ۱۲ روز تا حذف کامل'],
    ].map((x) => {
      const on = !!s.back[x[0]];
      return {
        name: x[0],
        line: on ? 'بازگردانده شد' : x[1],
        label: on ? 'لغو' : 'بازگرداندن',
        bg: on ? 'transparent' : 'var(--acc)',
        fg: on ? 'var(--ink)' : 'var(--acc-ink)',
        flip: () => set({ back: { ...s.back, [x[0]]: !on } }),
      };
    }),
    safe: [
      sw('ورود دو مرحله‌ای برای همه مدیران', s.two, () => set({ two: !s.two })),
      sw('هشدار ورود از دستگاه تازه', s.alert, () => set({ alert: !s.alert })),
    ],
  };
  return vals;
}

import { art } from '../lib/art.js';
import { fa, match } from '../lib/text.js';

export const space = 'Stats';
export const initial = { range: '۳۰ روز' };

export function logic(s, set, peek) {
  const chip = (name, on, pick) => ({ name, on, pick, bg: on ? 'var(--acc)' : 'var(--chip)', fg: on ? 'var(--acc-ink)' : 'var(--text-2)' });
  const D = {
    '۷ روز': {
      f: [98, 61, 52, 44],
      j: [
        ['پنجشنبه', 6],
        ['جمعه', 9],
        ['شنبه', 4],
        ['یکشنبه', 5],
        ['دوشنبه', 8],
        ['سه‌شنبه', 7],
        ['چهارشنبه', 3],
      ],
      a: ['۶ ساعت', '۲۸ دقیقه', '۱۴٪'],
      was: { rate: 41, joins: 36, a: ['۸ ساعت', '۳۰ دقیقه', '۱۶٪'] },
    },
    '۳۰ روز': {
      f: [412, 236, 208, 191],
      j: [
        ['هفته ۱', 38],
        ['هفته ۲', 45],
        ['هفته ۳', 41],
        ['هفته ۴', 57],
      ],
      a: ['۷ ساعت', '۳۵ دقیقه', '۱۸٪'],
      was: { rate: 43, joins: 163, a: ['۹ ساعت', '۴۸ دقیقه', '۲۱٪'] },
    },
  };
  const d = D[s.range];
  const names = ['درخواست', 'پذیرش', 'حضور', 'ریویوی تأییدشده'];
  const max = Math.max(...d.j.map((x) => x[1]));
  const vals = {
    title: 'از هر ۱۰۰ درخواست، ' + fa(Math.round((d.f[3] / d.f[0]) * 100)) + ' تا به ریویو رسید',
    range: Object.keys(D).map((k) => chip(k, s.range === k, () => set({ range: k }))),
    sheets: [
      {
        name: 'مسیر درخواست',
        rows: [['مرحله', 'تعداد', 'درصد از درخواست'], ...names.map((n, i) => [n, d.f[i], Math.round((d.f[i] / d.f[0]) * 100)])],
      },
      { name: 'عضو تازه', rows: [['بازه', 'تعداد'], ...d.j] },
    ],
    loss: 'بازه قبل ' + fa(d.was.rate) + ' تا رسیده بود. بیشترین ریزش پیش از پذیرش است: ' + fa(d.f[0] - d.f[1]) + ' درخواست بی‌نتیجه.',
    funnel: names.map((text, i) => ({
      text,
      n: fa(d.f[i]) + (i ? '، ' + fa(Math.round((d.f[i] / d.f[0]) * 100)) + '٪' : ''),
      w: (d.f[i] / d.f[0]) * 70 + '%',
      tip: text + ': ' + fa(d.f[i]),
    })),
    joinSum: fa(d.j.reduce((a, x) => a + x[1], 0)) + ' نفر، بازه قبل ' + fa(d.was.joins) + ' نفر',
    joinCols: d.j.length,
    joins: d.j.map((x) => ({ day: x[0], n: fa(x[1]), h: (x[1] / max) * 110 + 'px', tip: x[0] + ': ' + fa(x[1]) })),
    fast: d.a[0],
    fastWas: 'قبلاً ' + d.was.a[0],
    replyWas: 'قبلاً ' + d.was.a[1],
    backWas: 'قبلاً ' + d.was.a[2],
    reply: d.a[1],
    back: d.a[2],
  };
  return vals;
}

/** Persian to English phrases. Persian readers never download it up front; `loadEnglish` fills it. */
export const en = {};
let asked;
export const loadEnglish = () => {
  asked ??= import('../i18n/en.json').then((m) => Object.assign(en, m.default)).catch(() => (asked = undefined));
  return asked;
};

const RUN = /[\u0600-\u06FF](?:[\u0600-\u06FF\u200c .:!+٪\-]*[\u0600-\u06FF])?/g;
const toLatin = (s) => s.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٪/g, '%');

/** Latin digits to Persian digits. */
export const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

/** Text built from several pieces: takes the longest known phrase at each word, and numbers as Latin digits. */
function phrase(run) {
  const words = run.split(' ');
  const out = [];
  for (let i = 0; i < words.length;) {
    // "5" + a known ending beats the shorter "5 of 8"
    const rest = en[words.slice(i + 1).join(' ')];
    if (rest && /^[۰-۹:]+$/.test(words[i])) {
      out.push(toLatin(words[i]), rest);
      break;
    }
    let took = 0;
    for (let n = words.length - i; n > 0 && !took; n -= 1) {
      const [, core, end] = words
        .slice(i, i + n)
        .join(' ')
        .match(/^(.*?)([،.:!]*)$/s);
      const hit = en[words.slice(i, i + n).join(' ')] ?? (en[core] && en[core] + end);
      if (hit) {
        out.push(hit);
        took = n;
      }
    }
    if (!took) {
      out.push(toLatin(words[i]));
      took = 1;
    }
    i += took;
  }
  return out.join(' ');
}

/** Persian source text to the current language. Text with no entry stays as it is. */
export function translate(value, lang) {
  if (lang !== 'en' || typeof value !== 'string') return value;
  if (en[value]) return en[value];
  return value
    .replace(RUN, (run) => en[run] ?? phrase(run))
    .replace(/،/g, ',')
    .replace(/؟/g, '?');
}

/** Finds a query in the Persian text or in its English form. */
export const match = (text, q) => text.includes(q) || translate(text, 'en').toLowerCase().includes(q.toLowerCase());

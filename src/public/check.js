/** Cleaning and checking of the sign-up fields. The server must repeat every check here. */
export const latin = (s) => s.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

/** Any way of writing an Iranian mobile number, down to the ten digits after +98. */
export const toPhone = (s) => {
  let d = latin(s).replace(/\D/g, '').replace(/^00/, '');
  if (d.length > 10 && d.startsWith('98')) d = d.slice(2);
  return d.replace(/^0/, '').slice(0, 10);
};
export const showPhone = (d) => d.replace(/^(\d{3})(\d{3})(\d+)$/, '$1 $2 $3');

/** A pasted profile link or @name, down to the page name. */
export const toPage = (s) =>
  s
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .replace(/[/?].*$/, '');

export const mailOk = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
const TYPOS = {
  'gmial.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmil.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gamil.com': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'hotmial.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'iclod.com': 'icloud.com',
};
export const betterMail = (s) => {
  const [who, host] = s.trim().split('@');
  const right = TYPOS[host?.toLowerCase()];
  return who && right ? `${who}@${right}` : '';
};

export const RULES = [
  ['حداقل ۱۲ کاراکتر', (p) => p.length >= 12],
  ['حروف کوچک و بزرگ انگلیسی', (p) => /[a-z]/.test(p) && /[A-Z]/.test(p)],
  ['حداقل یک عدد', (p) => /[0-9۰-۹]/.test(p)],
];
export const passOk = (p) => RULES.every(([, ok]) => ok(p));
/** 0 to 4: one for each rule, one more for length and variety. */
export const strength = (p) =>
  p ? RULES.filter(([, ok]) => ok(p)).length + (passOk(p) && p.length >= 16 && new Set(p).size > 9 ? 1 : 0) : 0;

/** Four groups of random letters and digits, without look-alikes such as O and 0. */
export function makePassword() {
  const set = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out;
  do {
    const chars = [];
    while (chars.length < 16) {
      const [n] = crypto.getRandomValues(new Uint8Array(1));
      if (n < 256 - (256 % set.length)) chars.push(set[n % set.length]);
    }
    out = [0, 4, 8, 12].map((i) => chars.slice(i, i + 4).join('')).join('-');
  } while (!passOk(out));
  return out;
}

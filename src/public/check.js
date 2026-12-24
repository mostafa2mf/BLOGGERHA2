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
    .replace(/[/?#].*$/, '')
    .toLowerCase();

export const mailOk = (s) => s.length <= 254 && /^[a-z0-9._%+-]+@([a-z0-9-]+\.)+[a-z]{2,}$/i.test(s.trim()) && !s.includes('..');
/** Instagram's own rules for a page name. Links to a post or a story are not a page. */
export const pageOk = (s) =>
  /^(?!\.)(?!.*\.\.)[a-z0-9._]{2,30}(?<!\.)$/i.test(s) && !/^(p|reel|reels|tv|explore|stories|accounts|direct)$/i.test(s);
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
const COMMON =
  /pass?word|qwerty|asdfgh|zxcvbn|abc123|abcdef|letmein|welcome|iloveyou|bloggerha|instagram|1234|4321|1111|0000|1400|1360|1370|1380/;
/** Plain words for why a password is easy to guess, or an empty string. `own` holds the person's name, email, phone and page. */
export const weakness = (p, own = []) => {
  const low = latin(p).toLowerCase();
  if (!low) return '';
  if (own.some((x) => mine(x).some((part) => low.includes(part)))) return 'نام، ایمیل یا شماره‌ات را در رمز نگذار.';
  if (COMMON.test(low) || /(.)\1{3}/.test(low) || new Set(low).size < 6) return 'این رمز راحت حدس زده می‌شود.';
  return '';
};
const mine = (x = '') =>
  x
    .split('@')[0]
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((part) => part.length > 3);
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

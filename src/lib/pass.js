// Entry passes. Preview only: the code follows from the guest and the campaign, so both sides can work it out here.
// The real one must be made and checked on the server, be used once, and stop working after the visit.
export const codeOf = (campaign, name) => {
  let h = 2166136261;
  for (const c of campaign + '|' + name) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return String(100000 + (h % 900000));
};
export const payload = (campaign, name) => `bloggerha:${campaign}:${codeOf(campaign, name)}`;

/** What a scanned or typed code means at this door. */
export function readPass(text, campaign, guests, here) {
  const [, from, long] = text.trim().match(/^bloggerha:(\d+):(\d{6})$/) || [];
  const code = long || (/^\d{6}$/.test(text.trim()) ? text.trim() : '');
  if (!code) return { bad: 'این کارت ورود بلاگرها نیست.' };
  if (from && Number(from) !== campaign) return { bad: 'این کارت برای قرار دیگری است.' };
  const name = guests.find((g) => codeOf(campaign, g) === code);
  if (!name) return { bad: 'این کد در فهرست مهمان‌ها نیست.' };
  return here(name) ? { bad: 'ورود این مهمان قبلاً ثبت شده.', name } : { name };
}

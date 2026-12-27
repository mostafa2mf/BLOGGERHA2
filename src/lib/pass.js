// Entry passes. The code follows from the visit's own hidden number, which only the guest, the venue and the office have.
export const codeOf = (id) => {
  let h = 2166136261;
  for (const c of String(id)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return String(100000 + (h % 900000));
};
export const payload = (id) => `bloggerha:${id}`;

/** What a scanned or typed code means at this door. `guests` are the visits the venue may check in. */
export function readPass(text, guests) {
  const [, id] = text.trim().match(/^bloggerha:([\w-]+)$/) || [];
  const code = /^\d{6}$/.test(text.trim()) ? text.trim() : '';
  if (!id && !code) return { bad: 'این کارت ورود بلاگرها نیست.' };
  const guest = guests.find((g) => (id ? g.id === id : codeOf(g.id) === code));
  if (!guest) return { bad: 'این کد در فهرست مهمان‌ها نیست.' };
  return guest.status === 'ATTENDED' ? { bad: 'ورود این مهمان قبلاً ثبت شده.' } : { guest };
}

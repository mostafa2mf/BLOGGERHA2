import { fa } from './text.js';

/** What still needs each role, read from the same state the screens use. It feeds the badges and the bell. */
export function pulse(role, all) {
  const b = all.blogger || {};
  const w = all.business || {};
  const a = all.admin || {};
  const log = a.log || [];
  if (role === 'blogger') {
    const stage = b.stage || {};
    const photos = (b.photos || [true, true, false, false]).filter((x) => !x).length;
    const again = stage[2] === 'pending' && log.find((l) => l.id === 9)?.what === 'برای اصلاح برگشت';
    const notes = [];
    if (again) notes.push({ id: 'again', text: 'مدیر برای ریویوی هتل ساحل اصلاح خواست.', to: '/blogger/invites' });
    if (!stage[1]) notes.push({ id: 'time', text: 'ساعت قرار باغ انار عوض شد. دوباره تأیید کن.', to: '/blogger/invites' });
    if (!stage[2])
      notes.push({
        id: 'review',
        text: photos ? fa(photos) + ' عکس تا پایان ریویوی هتل ساحل مانده.' : 'ریویوی هتل ساحل آماده فرستادن است.',
        to: '/blogger/invites',
      });
    if (stage[2] === 'pending' && log.find((l) => l.id === 9)?.what === 'تأیید شد')
      notes.push({ id: 'done', text: 'ریویوی هتل ساحل تأیید شد.', to: '/blogger/invites' });
    notes.push({ id: 'chat', text: 'پشتیبانی به پیامت جواب داد.', to: '/blogger/messages' });
    return { notes, badges: { Invites: (stage[1] ? 0 : 1) + (stage[2] && !again ? 0 : 1) } };
  }
  if (role === 'business') {
    const queue = 4 - (w.log || []).length;
    const notes = [];
    if (queue > 0) notes.push({ id: 'queue' + queue, text: fa(queue) + ' بلاگر برای صبحانه آخر هفته در صف‌اند.', to: '/business' });
    if (!w.done) notes.push({ id: 'seen', text: 'ثبت حضور عصرانه پاییزی تا امشب باز است.', to: '/business/campaigns' });
    const mine = w.sent && log.find((l) => l.id === 7);
    if (mine) notes.push({ id: 'mine' + mine.what, text: 'مدیر درباره کمپین تازه‌ات تصمیم گرفت.', to: '/business/campaigns' });
    return { notes, badges: { Business: queue, Campaigns: w.done ? 0 : 1 } };
  }
  const extra = (w.sent ? 1 : 0) + (all.signup?.mailed ? 1 : 0) + (b.stage?.[2] === 'pending' ? 1 : 0);
  const desk = 6 + extra - log.length;
  const inbox = all.Inbox || {};
  const wait = [1, 2, 3].filter((id) => !(inbox.sent?.[id] || []).length && !inbox.shut?.[id]).length;
  const notes = [];
  if (!log.some((l) => l.id === 1)) notes.push({ id: 'old', text: 'پرونده شام افتتاح دو روز است در صف مانده.', to: '/admin/desk' });
  if (wait) notes.push({ id: 'wait' + wait, text: fa(wait) + ' نفر منتظر پاسخ پشتیبانی‌اند.', to: '/admin/messages' });
  return { notes, badges: { Admin: desk, Inbox: wait } };
}

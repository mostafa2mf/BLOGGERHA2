/** The states and kinds of work, in the words people read. */
export const STATUS = {
  REQUESTED: 'در انتظار بررسی',
  WAITLIST: 'در فهرست انتظار',
  APPROVED: 'منتظر تأیید بلاگر',
  RECONFIRM: 'منتظر تأیید دوباره',
  CONFIRMED: 'قطعی',
  REJECTED: 'رد شد',
  CANCELLED: 'لغو شد',
  ATTENDED: 'حضور ثبت شد',
};
export const WORK = { stories: 'استوری', reels: 'ریلز', posts: 'پست' };
export const CASE = { NO_SHOW: 'نیامدن بلاگر', VENUE_ISSUE: 'مشکل در محل', CONTENT: 'اختلاف درباره محتوا', OTHER: 'موضوع دیگر' };

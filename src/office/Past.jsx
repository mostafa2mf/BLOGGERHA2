import { useEffect, useState } from 'react';
import { Icon, Shell, useApp, useBack } from '../lib/app.jsx';
import { Chips, Pages, Reason, Search, State, useCalmText, useLoad, useWords } from './kit.jsx';
import { act, look } from './server.js';

export const ACTION = {
  USER_ACTIVE: 'عضویت تأیید شد',
  USER_REJECTED: 'عضویت رد شد',
  USER_BLOCKED: 'عضو غیرفعال شد',
  USER_DELETED: 'عضو حذف شد',
  CAMPAIGN_ACTIVE: 'کمپین تأیید شد',
  CAMPAIGN_REJECTED: 'کمپین رد شد',
  CAMPAIGN_CHANGES: 'کمپین برای اصلاح برگشت',
  CAMPAIGN_INACTIVE: 'کمپین متوقف شد',
  CAMPAIGN_DELETED: 'کمپین حذف شد',
  CAMPAIGN_SUBMIT: 'کمپین فرستاده شد',
  REVIEW_APPROVED: 'ریویو تأیید شد',
  REVIEW_REJECTED: 'ریویو رد شد',
  REVIEW_CHANGES: 'ریویو برای اصلاح برگشت',
  PROFILE_APPROVED: 'تغییر پروفایل تأیید شد',
  PROFILE_REJECTED: 'تغییر پروفایل رد شد',
  REGISTRATION_FIX_REQUESTED: 'اصلاح ثبت‌نام خواسته شد',
  REGISTRATION_CORRECTED: 'عضو ثبت‌نامش را اصلاح کرد',
  STAFF_UPDATE: 'دسترسی کارمند عوض شد',
  CHAT_ARCHIVE: 'گفتگو بسته شد',
  ADM_NOTE: 'یادداشت داخلی نوشته شد',
  ADM_ASSIGN: 'مسئول گفتگو عوض شد',
  ADM_RESTORE: 'مورد حذف‌شده برگشت',
  ADM_INVITE: 'بلاگر دعوت شد',
  INVITE_APPROVED: 'درخواست همکاری پذیرفته شد',
  INVITE_CONFIRMED: 'حضور قطعی شد',
  INVITE_REJECTED: 'درخواست همکاری رد شد',
  INVITE_CANCELLED: 'همکاری لغو شد',
  INVITE_ATTENDED: 'حضور ثبت شد',
  DELIVERY_SUBMIT: 'لینک انتشار رسید',
  DELIVERY_APPROVED: 'لینک انتشار تأیید شد',
  DELIVERY_REJECTED: 'لینک انتشار رد شد',
  DELIVERY_CHANGES: 'لینک انتشار برای اصلاح برگشت',
  WAITLIST_REVIEW: 'فهرست انتظار بررسی شد',
  CAMPAIGN_CHANGE_REQUEST: 'تغییر برنامه درخواست شد',
  CAMPAIGN_CHANGE_DECIDE: 'درباره تغییر برنامه تصمیم گرفته شد',
  CASE_OPEN: 'پرونده باز شد',
  CASE_REPLY: 'به پرونده پاسخ داده شد',
  CASE_RESOLVE: 'پرونده بسته شد',
  SCORE_APPEAL: 'به امتیاز اعتراض شد',
  SCORE_RESOLVE: 'اعتراض امتیاز بررسی شد',
  SECURITY_RESOLVE: 'محدودیت برداشته شد',
  INSTAGRAM_BIO_CONFIRMED: 'صفحه اینستاگرام تأیید شد',
  INITIAL_ADMIN_SETUP: 'مدیر اصلی ساخته شد',
};
const KIND = [
  ['', 'همه'],
  ['USER', 'اعضا'],
  ['CAMPAIGN', 'آفرها'],
  ['INVITE', 'همکاری‌ها'],
  ['REVIEW', 'ریویوها'],
];
export const SIGN = [
  [/USER|STATUS|REGISTR|PROFILE|STAFF|ADMIN/, 'user'],
  [/CAMPAIGN/, 'flag'],
  [/INVITE|WAITLIST/, 'date'],
  [/REVIEW|DELIVERY/, 'cam'],
  [/CHAT|NOTE|ASSIGN/, 'chat'],
];
export const actionName = (a) => {
  const step = a.match(/^STATUS:\w+>(\w+)$/)?.[1];
  return ACTION[a] || (step ? ACTION['USER_' + step] : '') || a;
};
const back = (d) => new Date(Date.now() - d * 86400000).toISOString().slice(0, 10);

export default function Past() {
  const { t, time, day, comma } = useWords();
  const { say } = useApp();
  const [days, setDays] = useState(30);
  const [text, setText] = useState('');
  const [page, setPage] = useState(0);
  const [bring, setBring] = useState(null);
  const [kind, setKind] = useState('');
  const typed = useCalmText(text);
  const search = typed || kind;
  const log = useLoad(() => look('history', { from: back(days), to: back(-1), search, page }), [days, search, page].join());
  const bin = useLoad(() => look('trash'), 'once');
  useEffect(() => setPage(0), [days, search]);
  useBack(!!bring, () => setBring(null));
  const restore = async (reason) => {
    const { error } = await act('adm_restore', { id: bring.id, reason });
    say(error || 'برگشت. تا فعالش نکنی، بسته می‌ماند.');
    if (error) return;
    setBring(null);
    bin.again();
    log.again();
  };
  const name = (a) => t(actionName(a));
  return (
    <Shell id="History" sub={t('فقط مدیر اصلی')} title={t('تاریخچه و بازیابی')}>
      <div className="tools-row">
        <Search label="جستجوی نام همکار" value={text} onChange={setText} />
        <Chips
          label="نوع"
          options={KIND}
          value={text ? '' : kind}
          onPick={(k) => {
            setText('');
            setKind(k);
          }}
        />
        <Chips
          label="بازه"
          options={[
            [7, '۷ روز'],
            [30, '۳۰ روز'],
            [90, '۹۰ روز'],
          ]}
          value={days}
          onPick={setDays}
        />
      </div>
      <div className="two past">
        <section className="mini card">
          <h2>{t('تصمیم‌ها')}</h2>
          {log.data?.rows?.map((r, i, all) => (
            <div key={r.id} className="log">
              {(!i || day(all[i - 1].created_at) !== day(r.created_at)) && <h3>{day(r.created_at)}</h3>}
              <p>
                <Icon name={SIGN.find(([like]) => like.test(r.action))?.[1] || 'hist'} size={20} />
                <span>
                  {name(r.action)}
                  <small dir="auto">{[r.actor_name || t('سیستم'), r.reason].filter(Boolean).join(comma)}</small>
                </span>
                <small>{time(r.created_at).split(/[،,] ?/).pop()}</small>
              </p>
            </div>
          ))}
          <State from={log} empty={!log.data?.rows?.length && 'در این بازه چیزی ثبت نشده.'} />
          <Pages page={page} more={log.data?.has_more} onGo={setPage} />
        </section>
        <div>
          <section className="glass folder">
            <h2>{t('سطل بازیابی')}</h2>
            <p className="kind">{t('بازگرداندن، دعوت‌های لغوشده را دوباره فعال نمی‌کند.')}</p>
            <div className="mini">
              {bin.data?.rows?.map((r) => (
                <p key={r.id}>
                  <span dir="auto">
                    {r.title}
                    <small>
                      {t(r.kind === 'user' ? 'عضو' : 'کمپین')}
                      {comma}
                      {time(r.created_at)}
                    </small>
                  </span>
                  <button type="button" className="ghost" onClick={() => setBring(r)}>
                    {t('برگرداندن')}
                  </button>
                </p>
              ))}
            </div>
            <State from={bin} empty={!bin.data?.rows?.length && 'سطل خالی است.'} />
            {bring && (
              <Reason
                title="دلیل برگرداندن چیست؟"
                quick={['اشتباهی حذف شد', 'درخواست خود عضو']}
                action="برگرداندن"
                onSend={restore}
                onClose={() => setBring(null)}
              />
            )}
          </section>
        </div>
      </div>
    </Shell>
  );
}

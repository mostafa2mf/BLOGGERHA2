import { useCallback, useEffect, useState } from 'react';
import { Link, useApp, useSpace } from '../lib/app.jsx';
import { confirmMail, mailNow, memberStatus, resendMail } from '../lib/server.js';
import { check, leave } from '../member/server.js';
import Frame from './Frame.jsx';
import MailCode from './MailCode.jsx';

const TITLE = {
  load: 'در حال باز شدن',
  none: 'وضعیت عضویتت را ببین',
  mail: 'ایمیلت را تأیید کن',
  PENDING: 'درخواستت در صف بررسی است',
  ACTIVE: 'عضویتت فعال شد',
  REJECTED: 'عضویت پذیرفته نشد',
  BLOCKED: 'این حساب بسته است',
  DELETED: 'این حساب بسته است',
  error: 'وضعیت باز نشد',
};
const AT = { mail: 1, PENDING: 2, REJECTED: 2, ACTIVE: 4 };

/** Membership status as the server knows it. */
export default function LiveStatus() {
  const { t, go } = useApp();
  const [s, set] = useSpace('signup', { sent: false });
  const [me, setMe] = useState(undefined);
  const [error, setError] = useState('');
  const mail = mailNow();
  const load = useCallback(async () => {
    const answer = await memberStatus();
    setError(answer.error || '');
    setMe(answer.me ?? null);
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  const state = me === undefined ? 'load' : error ? 'error' : me ? me.status : mail ? 'mail' : 'none';
  const role = me ? me.role.toLowerCase() : s.role || 'blogger';
  return (
    <Frame title="وضعیت عضویت" plain>
      <div className="status" data-role={role === 'business' ? 'business' : 'blogger'}>
        <h1 aria-live="polite">{t(TITLE[state])}</h1>
        {AT[state] && (
          <ol className="track four">
            {['ثبت‌نام', 'تأیید ایمیل', 'بررسی', 'فعال'].map((name, i) => (
              <li key={name} className={i <= AT[state] ? 'on' : undefined} aria-current={i === AT[state] ? 'step' : undefined}>
                {t(name)}
              </li>
            ))}
          </ol>
        )}
        {state !== 'load' && (
          <div className="paper">
            {state === 'mail' && (
              <>
                <p>{t('کد تأیید به این نشانی می‌رود:')}</p>
                <p className="big" dir="ltr">
                  {mail}
                </p>
                <p>{t('اگر با این ایمیل قبلاً حساب داشته‌ای، کد تازه نمی‌آید. وارد شو یا رمزت را بازیابی کن.')}</p>
                <MailCode
                  check={async (code) => (await confirmMail(mail, code)).error || ''}
                  onAgain={async () => (await resendMail(mail)).error}
                  onDone={load}
                  onChange={() => {
                    set({ sent: false, step: 0 });
                    go('/register/' + role);
                  }}
                />
              </>
            )}
            {me && (
              <p className="big" dir="auto">
                {me.name}
              </p>
            )}
            {state === 'PENDING' && <p>{t('اطلاعاتت رسید. نتیجه همین‌جا و با ایمیل اعلام می‌شود و تا آن وقت کاری لازم نیست.')}</p>}
            {state === 'ACTIVE' && (
              <button type="button" className="cta dark" onClick={async () => (await check()).state === 'in' && go('/' + role)}>
                {t('ورود به پنل')}
              </button>
            )}
            {state === 'REJECTED' && <p dir="auto">{me.reason || t('این درخواست با شرایط عضویت جور نبود.')}</p>}
            {state === 'error' && (
              <>
                <p role="alert">{t(error)}</p>
                <button type="button" className="cta dark" onClick={load}>
                  {t('دوباره')}
                </button>
              </>
            )}
            {state === 'none' && (
              <>
                <p>{t('وارد شو تا مرحله درخواستت را ببینی، یا تازه ثبت‌نام کن.')}</p>
                <div className="ways">
                  <Link to="/login/blogger" className="cta dark">
                    {t('ورود')}
                  </Link>
                  <Link to="/register/blogger" className="cta dark">
                    {t('ثبت‌نام')}
                  </Link>
                </div>
              </>
            )}
            {me && (
              <button
                type="button"
                className="fix"
                onClick={async () => {
                  await leave();
                  load();
                }}
              >
                {t('خروج از حساب')}
              </button>
            )}
          </div>
        )}
      </div>
    </Frame>
  );
}

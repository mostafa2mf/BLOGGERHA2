import { useCallback, useEffect, useState } from 'react';
import { Link, useApp, useSpace } from '../lib/app.jsx';
import { correctJoin, dropTicket, hasTicket, joinStatus } from '../lib/server.js';
import { check, leave, startSample, useMember } from '../member/server.js';
import Frame from './Frame.jsx';
import Field from './Field.jsx';
import { toPage } from './check.js';

const TITLE = {
  load: 'در حال باز شدن',
  none: 'وضعیت عضویتت را ببین',
  PENDING: 'درخواستت منتظر تأیید مدیر است',
  ACTIVE: 'عضویتت تأیید شد',
  REJECTED: 'عضویت پذیرفته نشد',
  fix: 'یک بخش باید اصلاح شود',
  BLOCKED: 'این حساب غیرفعال است',
  DELETED: 'این حساب بسته است',
  error: 'وضعیت باز نشد',
};
const AT = { PENDING: 1, REJECTED: 1, fix: 1, ACTIVE: 3 };
const FIELD = { instagram: 'صفحه اینستاگرام', city: 'شهر', category: 'دسته', brand: 'نام مجموعه', address: 'نشانی' };

/** The way from the sign-up form to the panel. The office opens the door; this page shows when. */
export default function Status() {
  const { t, go } = useApp();
  const [s, set] = useSpace('signup', {});
  const member = useMember();
  const [x, setX] = useState(undefined);
  const [error, setError] = useState('');
  const [value, setValue] = useState('');
  const load = useCallback(async () => {
    const answer = await joinStatus();
    setError(answer.error || '');
    if (!answer.error) setX(answer.data);
  }, []);
  useEffect(() => {
    load();
    // the page changes by itself when the office answers
    const timer = setInterval(() => !document.hidden && hasTicket() && load(), 10000);
    return () => clearInterval(timer);
  }, [load]);
  const me = x || (member.state === 'wait' || member.state === 'in' ? member.me : null);
  const state = x === undefined && !error ? 'load' : error ? 'error' : !me ? 'none' : me.status === 'REJECTED' && me.field ? 'fix' : me.status;
  const role = (me?.role || s.role || 'blogger').toLowerCase();
  const enter = async () => {
    if (x?.sample) {
      await startSample(role, x.sample);
      return go('/' + role);
    }
    return (await check()).state === 'in' ? go('/' + role) : go('/login/' + role);
  };
  const correct = async (e) => {
    e.preventDefault();
    const problem = (await correctJoin(me.field === 'instagram' ? `https://www.instagram.com/${toPage(value)}/` : value.trim())).error;
    setError(problem || '');
    if (!problem) load();
  };
  return (
    <Frame title="وضعیت عضویت" plain stage>
      <div className="status" data-role={role === 'business' ? 'business' : 'blogger'}>
        <h1 aria-live="polite">{t(TITLE[state])}</h1>
        {AT[state] && (
          <ol className="track">
            {['ثبت‌نام', 'تأیید مدیر', 'ورود به داشبورد'].map((name, i) => (
              <li key={name} className={i <= AT[state] ? 'on' : undefined} aria-current={i === AT[state] ? 'step' : undefined}>
                {t(name)}
              </li>
            ))}
          </ol>
        )}
        {state !== 'load' && (
          <div className="paper">
            {me && (
              <p className="big" dir="auto">
                {me.name}
              </p>
            )}
            {state === 'PENDING' && (
              <>
                <p>{t('اطلاعاتت رسید. مدیر بررسی می‌کند و همین صفحه خودش عوض می‌شود.')}</p>
                <p>{t('بعد از تأیید، با ایمیل و رمزی که ساختی وارد داشبوردت می‌شوی.')}</p>
              </>
            )}
            {state === 'ACTIVE' && (
              <>
                <p>{t('خوش آمدی. داشبوردت باز است.')}</p>
                <button type="button" className="cta dark" onClick={enter}>
                  {t('ورود به داشبورد')}
                </button>
              </>
            )}
            {state === 'REJECTED' && <p dir="auto">{me.reason || t('این درخواست با شرایط عضویت جور نبود.')}</p>}
            {state === 'fix' && (
              <form onSubmit={correct} noValidate>
                <p dir="auto">{me.reason}</p>
                <Field label={FIELD[me.field] || me.field} icon="user" value={value} onChange={(e) => setValue(e.target.value)} />
                <button type="submit" className="cta dark" disabled={value.trim().length < 2}>
                  {t('فرستادن دوباره')}
                </button>
              </form>
            )}
            {error && <p role="alert">{t(error)}</p>}
            {state === 'error' && (
              <button type="button" className="cta dark" onClick={load}>
                {t('دوباره')}
              </button>
            )}
            {state === 'none' && (
              <>
                <p>{t('وارد شو تا داشبوردت باز شود، یا تازه ثبت‌نام کن.')}</p>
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
            {['REJECTED', 'BLOCKED', 'DELETED'].includes(state) && (
              <button
                type="button"
                className="fix"
                onClick={async () => {
                  dropTicket();
                  if (member.state === 'wait') await leave();
                  set({ sent: false, step: 0 });
                  setX(null);
                }}
              >
                {t('پاک کردن از این دستگاه')}
              </button>
            )}
          </div>
        )}
      </div>
    </Frame>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Logo, Pic, art, useApp, useSpace } from '../lib/app.jsx';
import { correctJoin, dropTicket, enterFresh, hasTicket, joinStatus } from '../lib/server.js';
import { check, leave, startSample, useMember } from '../member/server.js';
import Frame from './Frame.jsx';
import Field from './Field.jsx';
import { toPage } from './check.js';

const TITLE = {
  load: 'در حال باز شدن',
  none: 'وضعیت عضویتت را ببین',
  lost: 'درخواست تازه‌ای ثبت نشد',
  REJECTED: 'عضویت پذیرفته نشد',
  fix: 'یک بخش باید اصلاح شود',
  BLOCKED: 'این حساب غیرفعال است',
  DELETED: 'این حساب بسته است',
  error: 'وضعیت باز نشد',
};
const AT = { REJECTED: 1, fix: 1 };
const FIELD = { instagram: 'صفحه اینستاگرام', city: 'شهر', category: 'دسته', brand: 'نام مجموعه', address: 'نشانی' };

/** The way from the sign-up form to the panel. The office opens the door; this page shows when. */
export default function Status() {
  const { t, go } = useApp();
  const [s, set] = useSpace('signup', {});
  const member = useMember();
  const [x, setX] = useState(undefined);
  const [error, setError] = useState('');
  const [value, setValue] = useState('');
  const sent = useRef(hasTicket());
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
  const state = x === undefined && !error ? 'load' : error && !x ? 'error' : !me ? (sent.current ? 'lost' : 'none') : me.status === 'REJECTED' && me.field ? 'fix' : me.status;
  const role = (me?.role || s.role || 'blogger').toLowerCase();
  const enter = async () => {
    if (x?.sample) {
      dropTicket();
      await startSample(role, x.sample);
      return go('/' + role);
    }
    await enterFresh();
    dropTicket();
    return go((await check()).state === 'in' ? '/' + role : '/login/' + role);
  };
  // the approval opens the panel by itself
  const opening = useRef(false);
  useEffect(() => {
    if (state !== 'ACTIVE' || opening.current) return;
    opening.current = true;
    setTimeout(enter, 1400);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (state === 'lost') dropTicket();
  }, [state]);
  const correct = async (e) => {
    e.preventDefault();
    const problem = (await correctJoin(me.field === 'instagram' ? `https://www.instagram.com/${toPage(value)}/` : value.trim())).error;
    setError(problem || '');
    if (!problem) load();
  };
  if (state === 'PENDING' || state === 'ACTIVE') {
    const open = state === 'ACTIVE';
    return (
      <Frame title="وضعیت عضویت" plain stage quiet>
        <div className={open ? 'waiting open' : 'waiting'} data-role={role === 'business' ? 'business' : 'blogger'}>
          <div className="halo">
            <div className="member-card">
              <Pic src={art[role === 'business' ? 'table' : 'rose']} alt="" />
              <span className="card-top">
                <Logo />
                <span>{t(role === 'business' ? 'کسب‌وکار' : 'بلاگر')}</span>
              </span>
              <strong dir="auto">{me.name}</strong>
              <span className="card-foot">
                <span>{t(open ? 'تأیید شد' : 'در انتظار تأیید')}</span>
              </span>
            </div>
          </div>
          <h1 aria-live="polite">{t(open ? 'خوش آمدی' : 'در انتظار تأیید مدیر')}</h1>
          <p>{t(open ? 'داشبوردت همین حالا باز می‌شود.' : 'اطلاعاتت رسید. بعد از تأیید، داشبوردت باز می‌شود.')}</p>
          <span className="pace" aria-hidden="true" />
          {!open && <small>{t('می‌توانی اپ را ببندی و بعداً برگردی.')}</small>}
          {error && <small role="alert">{t(error)}</small>}
        </div>
      </Frame>
    );
  }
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
            {(state === 'none' || state === 'lost') && (
              <>
                <p>
                  {t(
                    state === 'lost'
                      ? 'شاید این ایمیل از قبل حساب دارد. با همان وارد شو، یا با ایمیل دیگری ثبت‌نام کن.'
                      : 'وارد شو تا داشبوردت باز شود، یا تازه ثبت‌نام کن.',
                  )}
                </p>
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

import { useEffect, useState } from 'react';
import { Icon, Logo, Pic, art, useApp, useBack } from '../lib/app.jsx';
import { mailOk } from '../public/check.js';
import Field, { Password } from '../public/Field.jsx';
import OfficeFrame from './Frame.jsx';
import NewPass, { passFault } from './NewPass.jsx';
import Setup, { CodeField } from './Setup.jsx';
import { askReset, check, confirmStep, enter, lastMail, leave, newPassword, openLink, secondStep, startSample, useBoss } from './server.js';

// opened from the "forgot password" email, or from one that is used up
const recovery = !__HASH__ && /type=recovery/.test(window.location.hash);
const spent = !__HASH__ && /error_code=/.test(window.location.hash);
// a direct way to the reset form
const straight = !__HASH__ && /[?&]reset\b/.test(window.location.search);
const WAIT = 60;

/** Staff sign-in: password, then an authenticator app's code. Nobody can register here. */
export default function OfficeLogin({ then }) {
  const { t, go, lang } = useApp();
  const boss = useBoss();
  const [email, setEmail] = useState(lastMail);
  const [pass, setPass] = useState('');
  const [again, setAgain] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState(null);
  const [forgot, setForgot] = useState(spent || straight);
  const [sent, setSent] = useState(false);
  const [wait, setWait] = useState(0);
  const [link, setLink] = useState('');
  const [change, setChange] = useState(recovery);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(spent ? 'این لینک قبلاً باز شده یا وقتش گذشته. یکی تازه بگیر.' : '');
  const [offer, setOffer] = useState(straight);
  const renew = boss.state === 'in' && !boss.sample && (change || (offer && !!boss.mailed));
  const second = boss.state === 'mfa' && !renew;
  // where the reset stands: 1 email, 2 link, 3 app code, 4 new password
  const at = renew ? 4 : second && change ? 3 : forgot && boss.state === 'out' ? (sent ? 2 : 1) : 0;

  useEffect(() => {
    if (boss.state === 'load') check();
    // the emailed link belonged to someone who is not staff: ask for the right email
    if (boss.state === 'out' && change) {
      setChange(false);
      setForgot(true);
    }
  }, [boss.state]);
  useEffect(() => {
    if (boss.state !== 'in' || renew || done) return;
    if (!then) go('/admin/desk');
  }, [boss.state, renew, done, then, go]);
  useEffect(() => {
    if (!wait) return undefined;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);
  useEffect(() => {
    if (!second) {
      setStep(null);
      return undefined;
    }
    let gone = false;
    secondStep().then((x) => {
      if (gone) return;
      setStep(x);
      if (x.error) setError(x.error);
    });
    return () => {
      gone = true;
    };
  }, [second]);
  useBack(second, leave);
  useBack(forgot && boss.state === 'out', () => (sent ? setSent(false) : setForgot(false)));

  const work = async (fn) => {
    setBusy(true);
    setError('');
    const problem = await fn();
    setBusy(false);
    if (problem) setError(problem);
    return problem;
  };
  const sign = (e) => {
    e.preventDefault();
    if (!email.trim() || !pass) return setError('ایمیل و رمز را بنویس.');
    return work(() => enter(email, pass));
  };
  const prove = async (e) => {
    e.preventDefault();
    if (code.length < 6) return setError('هر شش رقم را بنویس.');
    if (await work(() => confirmStep(step.id, code))) setCode('');
    return undefined;
  };
  const post = () =>
    work(async () => {
      const { error: problem, code: why } = await askReset(email);
      // an earlier email still works, so its link can be used even when no new one may be sent
      if (!problem || why === 'over_email_send_rate_limit') {
        setSent(true);
        setWait(WAIT);
      }
      return problem;
    });
  const askMail = (e) => {
    e.preventDefault();
    if (!mailOk(email)) return setError('ایمیل کامل نیست، مثلاً name@example.com');
    return post();
  };
  const paste = (e) => {
    e.preventDefault();
    if (!link.trim()) return setError('لینک داخل ایمیل را اینجا بچسبان.');
    return work(async () => {
      setChange(true);
      const problem = await openLink(link);
      if (problem) setChange(false);
      else setPass('');
      return problem;
    });
  };
  const save = (e) => {
    e.preventDefault();
    const fault = passFault(pass, again, [boss.me?.email, boss.me?.name]);
    if (fault) return setError(fault);
    return work(async () => {
      const { error: problem } = await newPassword(pass);
      if (problem) return problem;
      setPass('');
      setAgain('');
      setDone(true);
      setOffer(false);
      setChange(false);
      return '';
    });
  };
  const sample = () => {
    setChange(false);
    startSample();
  };
  const fault = (error || (!second && !sent && boss.note)) && (
    <p className="bad" role="alert">
      {t(error || boss.note)}
    </p>
  );
  const button = (text) => (
    <button type="submit" className="cta" disabled={busy} aria-busy={busy}>
      {t(busy ? 'کمی صبر کن' : text)}
    </button>
  );
  const HEAD = done
    ? ['رمزت عوض شد', 'دستگاه‌های دیگر از حساب خارج شدند.']
    : second && step?.qr
      ? ['ورود دومرحله‌ای را بساز', '']
      : {
          0: second ? ['کد دومرحله‌ای', 'کد شش‌رقمی را از اپ رمزساز گوشی‌ات بنویس.'] : ['ورود مدیر', 'با ایمیل کاری و رمزت وارد شو.'],
          1: ['بازیابی رمز', 'ایمیل مدیر را بنویس تا لینک ساخت رمز تازه برایش برود.'],
          2: ['ایمیلت را ببین', 'اگر این ایمیل حساب مدیر باشد، لینک برایش رفته است.'],
          3: ['کد دومرحله‌ای', 'لینک درست بود. حالا کد اپ رمزساز را بزن، بعد رمز تازه می‌سازی.'],
          4: ['رمز تازه بساز', 'این رمز را جای دیگری استفاده نکن.'],
        }[at];
  const num = (x) => (lang === 'en' ? String(x) : String(x).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]));

  return (
    <OfficeFrame title={HEAD[0]} plain stage>
      <div className="join on-stage office-door" data-role="admin">
        <aside aria-hidden="true">
          <div className="member-card">
            <Pic src={art.rose} alt="" />
            <span className="card-top">
              <Logo />
              <small>{t('مدیر')}</small>
            </span>
            <strong>{t('دفتر مدیریت')}</strong>
            <span className="card-foot">
              <span>{t(at ? 'بازیابی امن رمز' : 'ورود امن')}</span>
            </span>
          </div>
        </aside>
        {boss.state === 'load' ? (
          <div className="opening" role="status" aria-label={t('در حال باز شدن')} />
        ) : (
          <form onSubmit={done ? (e) => (e.preventDefault(), setDone(false)) : renew ? save : second ? prove : at === 2 ? paste : at === 1 ? askMail : __HASH__ ? (e) => (e.preventDefault(), sample()) : sign} noValidate>
            <div className="lede">
              <h1 aria-live="polite">{t(HEAD[0])}</h1>
              {HEAD[1] && <p>{t(HEAD[1])}</p>}
            </div>
            {at > 0 && !done && (
              <ol className="dash" aria-label={t('مرحله')}>
                {[1, 2, 3, 4].map((x) => (
                  <li key={x} className={x <= at ? 'on' : undefined} aria-current={x === at ? 'step' : undefined}>
                    <span className="only-heard">{num(x)}</span>
                  </li>
                ))}
              </ol>
            )}
            {done && button('ورود به داشبورد')}
            {boss.state === 'out' && !forgot && (
              <>
                {__HASH__ ? (
                  <p>{t('ورود واقعی فقط روی سایت کار می‌کند. اینجا داشبورد نمونه باز می‌شود.')}</p>
                ) : (
                  <>
                    <Field label="ایمیل کاری" icon="mail" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
                    <Password label="رمز عبور" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" />
                    {fault}
                    {button('ادامه')}
                  </>
                )}
                <button type={__HASH__ ? 'submit' : 'button'} className={__HASH__ ? 'cta' : 'ghost full'} onClick={__HASH__ ? undefined : sample}>
                  {t('دیدن داشبورد نمونه')}
                </button>
                {!__HASH__ && (
                  <p className="switch">
                    <button
                      type="button"
                      className="fix"
                      onClick={() => {
                        setForgot(true);
                        setSent(false);
                        setError('');
                      }}
                    >
                      {t('رمز را فراموش کرده‌ام')}
                    </button>
                  </p>
                )}
              </>
            )}
            {at === 1 && (
              <>
                <Field label="ایمیل کاری" icon="mail" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
                {fault}
                {button('فرستادن لینک')}
                <p className="switch">
                  <button
                    type="button"
                    className="fix"
                    onClick={() => {
                      setSent(true);
                      setError('');
                    }}
                  >
                    {t('ایمیلش را دارم')}
                  </button>
                </p>
              </>
            )}
            {at === 2 && (
              <>
                <ol className="todo">
                  <li>{t('آخرین ایمیل Supabase را باز کن. اگر نیست، پوشه هرزنامه را ببین.')}</li>
                  <li>{t('روی Reset Password بزن. همان‌جا رمز تازه می‌سازی.')}</li>
                </ol>
                <details open={!!link || undefined}>
                  <summary>{t('لینک باز نشد؟ اینجا بچسبان')}</summary>
                  <Field label="لینک داخل ایمیل" icon="lock" dir="ltr" value={link} onChange={(e) => setLink(e.target.value)} autoComplete="off" hint="انگشتت را روی لینک نگه دار و کپی کن." />
                  {button('ادامه')}
                </details>
                {fault}
                <button type="button" className="ghost full" disabled={busy || wait > 0} onClick={() => (mailOk(email) ? post() : setSent(false))}>
                  <Icon name="mail" size={20} />
                  {t('فرستادن دوباره')} {wait > 0 && num(wait)}
                </button>
              </>
            )}
            {second && (
              <>
                {step?.qr && <Setup step={step} />}
                <CodeField value={code} onChange={setCode} />
                {fault}
                {button(change ? 'ادامه' : 'ورود')}
              </>
            )}
            {renew && (
              <>
                <NewPass pass={pass} again={again} onPass={(x) => (setPass(x), setError(''))} onAgain={(x) => (setAgain(x), setError(''))} own={[boss.me?.email, boss.me?.name]} />
                {fault}
                {button('ذخیره رمز تازه')}
              </>
            )}
          </form>
        )}
      </div>
    </OfficeFrame>
  );
}

import { useEffect, useState } from 'react';
import { useApp, useBack } from '../lib/app.jsx';
import { passOk, weakness, latin } from '../public/check.js';
import Field, { Password } from '../public/Field.jsx';
import OfficeFrame from './Frame.jsx';
import { askReset, check, confirmStep, enter, leave, newPassword, openLink, secondStep, startSample, useBoss } from './server.js';

const digits = (x) => latin(x).replace(/\D/g, '').slice(0, 6);
// opened from the "forgot password" email
const recovery = !__HASH__ && /type=recovery/.test(window.location.hash);

/** Staff sign-in: password, then an authenticator app's code. Nobody can register here. */
export default function OfficeLogin({ then }) {
  const { t, go } = useApp();
  const boss = useBoss();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState(null);
  const [forgot, setForgot] = useState(false);
  const [sent, setSent] = useState(false);
  const [link, setLink] = useState('');
  const [change, setChange] = useState(recovery);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const renew = change && (boss.state === 'in' || (boss.state === 'mfa' && boss.fresh));
  const second = boss.state === 'mfa' && !renew;

  useEffect(() => {
    if (boss.state === 'load') check();
  }, [boss.state]);
  useEffect(() => {
    if (boss.state !== 'in' || change) return;
    if (!then) go('/admin/desk');
  }, [boss.state, change, then, go]);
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
  useBack(forgot, () => setForgot(false));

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
  const reset = (e) => {
    e.preventDefault();
    if (sent)
      return work(async () => {
        setChange(true);
        const problem = await openLink(link);
        if (problem) setChange(false);
        else setPass('');
        return problem;
      });
    if (!email.trim()) return setError('ایمیل کامل نیست، مثلاً name@example.com');
    return work(async () => {
      const { error: problem, code: why } = await askReset(email);
      // the last email still works, so its link can be pasted even when no new one may be sent
      if (!problem || why === 'over_email_send_rate_limit') setSent(true);
      return problem;
    });
  };
  const save = (e) => {
    e.preventDefault();
    const weak = passOk(pass) ? weakness(pass) : 'رمز باید ۱۲ کاراکتر، حروف کوچک و بزرگ انگلیسی و یک عدد داشته باشد.';
    if (weak) return setError(weak);
    return work(async () => {
      const { error: problem } = await newPassword(pass);
      if (!problem) setChange(false);
      return problem;
    });
  };
  const sample = () => startSample();
  const fault = (error || (!second && boss.note)) && (
    <p className="bad" role="alert">
      {t(error || boss.note)}
    </p>
  );
  const button = (text) => (
    <button type="submit" className="cta" disabled={busy} aria-busy={busy}>
      {t(text)}
    </button>
  );
  const title = second ? (step?.qr ? 'ورود دومرحله‌ای را بساز' : 'کد دومرحله‌ای') : forgot ? 'بازیابی رمز' : 'ورود کارکنان';

  return (
    <OfficeFrame title={title} plain>
      <div className="enter alone" data-role="admin">
        {boss.state === 'load' && <div className="opening" role="status" aria-label={t('در حال باز شدن')} />}
        {boss.state === 'out' && !forgot && (
          <form onSubmit={__HASH__ ? (e) => (e.preventDefault(), sample()) : sign} noValidate>
            <h1>{t(title)}</h1>
            {!__HASH__ && (
              <>
                <Field
                  label="ایمیل کاری"
                  icon="mail"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                />
                <Password label="رمز عبور" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" />
                {fault}
                {button('ادامه')}
              </>
            )}
            {__HASH__ && <p>{t('ورود واقعی فقط روی سایت کار می‌کند. اینجا داشبورد نمونه باز می‌شود.')}</p>}
            <button
              type={__HASH__ ? 'submit' : 'button'}
              className={__HASH__ ? 'cta' : 'ghost full'}
              onClick={__HASH__ ? undefined : sample}
            >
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
          </form>
        )}
        {boss.state === 'out' && forgot && (
          <form onSubmit={reset} noValidate>
            <h1>{t(title)}</h1>
            {sent ? (
              <>
                <p role="status">{t('آخرین ایمیل بازیابی را باز کن. اگر نیامده، پوشه هرزنامه را ببین.')}</p>
                <p>{t('روی لینک داخل ایمیل نزن. انگشتت را رویش نگه دار، کپی کن و اینجا بچسبان.')}</p>
                <Field
                  label="لینک داخل ایمیل"
                  icon="lock"
                  dir="ltr"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  autoComplete="off"
                />
                {fault}
                {button('ادامه')}
              </>
            ) : (
              <>
                <Field label="ایمیل کاری" icon="mail" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} />
                {fault}
                {button('فرستادن لینک')}
                <button
                  type="button"
                  className="ghost full"
                  onClick={() => {
                    setSent(true);
                    setError('');
                  }}
                >
                  {t('ایمیلش را دارم')}
                </button>
              </>
            )}
          </form>
        )}
        {second && (
          <form onSubmit={prove} noValidate>
            <h1>{t(title)}</h1>
            {step?.qr && (
              <>
                <p>{t('با گوشی هستی؟ دکمه را بزن تا در اپ رمزساز همین گوشی باز شود، بعد کد شش‌رقمی آن را اینجا بنویس. فقط همین یک بار لازم است.')}</p>
                <a className="ghost full" href={step.uri}>
                  {t('باز کردن در اپ رمزساز')}
                </a>
                <p>{t('با کامپیوتر هستی؟ این تصویر را با گوشی اسکن کن.')}</p>
                <img className="qr" src={step.qr} alt={t('تصویر کد برای اپ رمزساز')} />
                <details>
                  <summary>{t('اسکن نمی‌شود؟')}</summary>
                  <p>{t('این کلید را در اپ بنویس و به کسی نده:')}</p>
                  <p className="secret" dir="ltr">
                    {step.secret}
                  </p>
                </details>
              </>
            )}
            {step && !step.qr && !step.error && <p>{t('کد شش‌رقمی را از اپ رمزساز گوشی‌ات بنویس.')}</p>}
            <Field
              label="کد شش‌رقمی"
              icon="lock"
              className="code"
              dir="ltr"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(digits(e.target.value))}
            />
            {fault}
            {button('ورود')}
          </form>
        )}
        {renew && (
          <form onSubmit={save} noValidate>
            <h1>{t('رمز تازه')}</h1>
            <Password label="رمز تازه" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="new-password" />
            {fault}
            {button('ذخیره رمز تازه')}
          </form>
        )}
      </div>
    </OfficeFrame>
  );
}

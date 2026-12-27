import { useEffect, useState } from 'react';
import { Link, useApp } from '../lib/app.jsx';
import Frame from './Frame.jsx';
import { askReset, live, memberStatus, newPassword } from '../lib/server.js';
import { passOk, weakness } from './check.js';
import Field, { Password } from './Field.jsx';

export default function Reset() {
  const { t } = useApp();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  // 'form' asks for the email; 'new' is after opening the emailed link; 'done' once the password is changed
  const [step, setStep] = useState('form');
  const [pass, setPass] = useState('');
  useEffect(() => {
    if (!live || !/type=recovery/.test(window.location.hash)) return;
    memberStatus().then(({ me, error: problem }) =>
      me ? setStep('new') : setError(problem || 'لینک کار نمی‌کند یا وقتش گذشته. یکی تازه بگیر.'),
    );
  }, []);
  const change = async (e) => {
    e.preventDefault();
    const weak = passOk(pass) ? weakness(pass) : 'رمز باید ۱۲ کاراکتر، حروف کوچک و بزرگ انگلیسی و یک عدد داشته باشد.';
    if (weak) return setError(weak);
    setBusy(true);
    const { error: problem } = await newPassword(pass);
    setBusy(false);
    setError(problem || '');
    return problem ? undefined : setStep('done');
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError('ایمیل کامل نیست، مثلاً name@example.com');
    setError('');
    if (live) {
      setBusy(true);
      const { error: problem } = await askReset(email);
      setBusy(false);
      if (problem) return setError(problem);
    }
    return setSent(true);
  };
  return (
    <Frame title="بازیابی رمز" plain stage>
      <div className="status">
        <h1>{t('بازیابی رمز')}</h1>
        <div className="paper">
          {step === 'new' && (
            <form onSubmit={change} noValidate>
              <Password label="رمز تازه" value={pass} onChange={(e) => setPass(e.target.value)} error={error} autoComplete="new-password" />
              <button type="submit" className="cta dark" disabled={busy}>
                {t('ذخیره رمز تازه')}
              </button>
            </form>
          )}
          {step === 'done' && (
            <>
              <p role="status">{t('رمزت عوض شد.')}</p>
              <Link to="/membership-status" className="cta dark">
                {t('وضعیت عضویت')}
              </Link>
            </>
          )}
          {step !== 'form' ? null : sent ? (
            <>
              <p role="status">{t('اگر حسابی با این ایمیل باشد، لینک ساخت رمز تازه برایش می‌رود.')}</p>
              {!live && <p>{t('این پیش‌نمایش ایمیل واقعی نمی‌فرستد.')}</p>}
              <Link to="/login/blogger" className="cta dark">
                {t('برگشت به ورود')}
              </Link>
            </>
          ) : (
            <form onSubmit={submit} noValidate>
              <Field
                label="ایمیل حساب"
                icon="mail"
                placeholder="you@example.com"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={error}
                autoComplete="email"
              />
              <button type="submit" className="cta dark" disabled={busy}>
                {t('فرستادن لینک')}
              </button>
            </form>
          )}
        </div>
      </div>
    </Frame>
  );
}

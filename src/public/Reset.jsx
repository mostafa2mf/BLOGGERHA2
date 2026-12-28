import { useEffect, useRef, useState } from 'react';
import { Link, useApp } from '../lib/app.jsx';
import Frame from './Frame.jsx';
import { askReset, live, memberStatus, newPassword, openReset } from '../lib/server.js';
import { check, leave } from '../member/server.js';
import { passOk, weakness } from './check.js';
import Field, { Password } from './Field.jsx';

export default function Reset() {
  const { t, go } = useApp();
  const token = useRef(new URLSearchParams(window.location.hash.slice(1)).get('token_hash'));
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  // 'form' asks for the email; 'new' is after opening the emailed link; 'done' once the password is changed
  const [step, setStep] = useState('form');
  const [pass, setPass] = useState('');
  useEffect(() => {
    if (/error_code=/.test(window.location.hash)) setError('لینک کار نمی‌کند یا وقتش گذشته. یکی تازه بگیر.');
    if (token.current) return setStep('new');
    if (!live || !/type=recovery/.test(window.location.hash)) return undefined;
    return void memberStatus().then(({ me, error: problem }) =>
      me ? setStep('new') : setError(problem || 'لینک کار نمی‌کند یا وقتش گذشته. یکی تازه بگیر.'),
    );
  }, []);
  const change = async (e) => {
    e.preventDefault();
    const weak = passOk(pass) ? weakness(pass) : 'رمز باید ۱۲ کاراکتر، حروف کوچک و بزرگ انگلیسی و یک عدد داشته باشد.';
    if (weak) return setError(weak);
    setBusy(true);
    if (token.current) {
      const opened = await openReset(token.current);
      if (opened.error) {
        setBusy(false);
        if (opened.code === 'otp_expired') {
          token.current = null;
          setStep('form');
          return setError('لینک کار نمی‌کند یا وقتش گذشته. یکی تازه بگیر.');
        }
        return setError(opened.error);
      }
      token.current = null;
      window.history.replaceState(null, '', '/reset-password');
    }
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
              <button
                type="button"
                className="cta dark"
                onClick={async () => {
                  const who = await check();
                  if (who.state === 'in') return go('/' + who.me.role.toLowerCase());
                  if (who.state === 'wait' && who.me.role !== 'ADMIN') return go('/membership-status');
                  await leave();
                  return go('/login/blogger');
                }}
              >
                {t('ورود به پنل')}
              </button>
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

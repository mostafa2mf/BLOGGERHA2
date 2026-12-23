import { useState } from 'react';
import { Link, useApp } from '../lib/app.jsx';
import Frame from './Frame.jsx';
import Field from './Field.jsx';

export default function Reset() {
  const { t } = useApp();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError('ایمیل کامل نیست، مثلاً name@example.com');
    setError('');
    return setSent(true);
  };
  return (
    <Frame title="بازیابی رمز" plain>
      <div className="status">
        <h1>{t('بازیابی رمز')}</h1>
        <div className="paper">
          {sent ? (
            <>
              <p role="status">{t('اگر حسابی با این ایمیل باشد، لینک ساخت رمز تازه برایش می‌رود.')}</p>
              <p>{t('این پیش‌نمایش ایمیل واقعی نمی‌فرستد.')}</p>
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
              <button type="submit" className="cta dark">
                {t('فرستادن لینک')}
              </button>
            </form>
          )}
        </div>
      </div>
    </Frame>
  );
}

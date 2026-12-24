import { useState } from 'react';
import { Icon, Link, useApp, useWide } from '../lib/app.jsx';
import { live, signIn } from '../lib/server.js';
import Stage from '../stage/Stage.jsx';
import Frame from './Frame.jsx';
import Field, { Password } from './Field.jsx';

const HOME = { blogger: '/blogger', business: '/business' };
const TITLE = { blogger: 'ورود بلاگر', business: 'ورود کسب‌وکار' };

/** Preview only: opens the sample panel. The real form must call Supabase Auth and read the role on the server. */
export default function Login({ role, then }) {
  const { t, go, setRole } = useApp();
  const wide = useWide(821);
  const real = live;
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState(real ? '' : 'sample@example.com');
  const [pass, setPass] = useState(real ? '' : 'sample-password');
  const [error, setError] = useState('');
  const sample = () => {
    setRole(role);
    go(then || HOME[role]);
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !pass) return setError('ایمیل و رمز را بنویس.');
    if (real) {
      setBusy(true);
      setError('');
      const { error: problem } = await signIn(email, pass);
      setBusy(false);
      return problem ? setError(problem) : go('/membership-status');
    }
    return sample();
  };
  return (
    <Frame title={TITLE[role]} plain>
      <div className="enter" data-role={role}>
        {wide && <Stage key={role} side={role} boxed />}
        <form onSubmit={submit} noValidate>
          <div className="sides-switch full" role="group" aria-label={t('برای چه کسی؟')}>
            {['blogger', 'business'].map((r) => (
              <Link key={r} to={'/login/' + r} aria-current={r === role ? 'page' : undefined}>
                <Icon name={r === 'blogger' ? 'user' : 'shop'} />
                {t(r === 'blogger' ? 'بلاگر' : 'کسب‌وکار')}
              </Link>
            ))}
          </div>
          <h1>{t(TITLE[role])}</h1>
          <Field
            label="ایمیل"
            icon="mail"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete={real ? 'email' : 'off'}
          />
          <Password
            label="رمز عبور"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            autoComplete={real ? 'current-password' : 'off'}
          />
          {error && (
            <p className="bad" role="alert">
              {t(error)}
            </p>
          )}
          <button type="submit" className="cta" disabled={busy} aria-busy={busy}>
            {t('ورود')}
          </button>
          {real && (
            <button type="button" className="ghost full" onClick={sample}>
              {t('دیدن پنل نمونه')}
            </button>
          )}
          <p className="switch">
            <Link to="/reset-password">{t('رمز را فراموش کرده‌ام')}</Link>
            <Link to={'/register/' + role}>{t('ثبت‌نام')}</Link>
          </p>
        </form>
      </div>
    </Frame>
  );
}

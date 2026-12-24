import { useState } from 'react';
import { Icon, Link, useApp, useWide } from '../lib/app.jsx';
import { live, signIn } from '../lib/server.js';
import { check } from '../member/server.js';
import Stage from '../stage/Stage.jsx';
import Frame from './Frame.jsx';
import Field, { Password } from './Field.jsx';

const HOME = { blogger: '/blogger', business: '/business' };
const TITLE = { blogger: 'ورود بلاگر', business: 'ورود کسب‌وکار' };

/** Signs a member in. The server knows the role. In the sample version it opens the sample panel. */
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
      const who = problem ? null : await check();
      setBusy(false);
      if (problem) return setError(problem);
      if (who.state !== 'in') return go('/membership-status');
      // everyone lands in their own panel, whichever form they used
      const own = who.me.role.toLowerCase();
      return go(own === role && then ? then : HOME[own]);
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

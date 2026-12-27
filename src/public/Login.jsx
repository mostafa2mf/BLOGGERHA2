import { useEffect, useState } from 'react';
import { Icon, Link, Logo, Pic, art, useApp } from '../lib/app.jsx';
import { faceIn, faceReady, live, signIn } from '../lib/server.js';
import { check, startSample } from '../member/server.js';
import Frame from './Frame.jsx';
import Field, { Password } from './Field.jsx';

const HOME = { blogger: '/blogger', business: '/business' };

/** Signs a member in. The server knows the role. In the sample version it opens the sample panel. */
export default function Login({ role, then }) {
  const { t, go } = useApp();
  const real = live;
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState(real ? '' : 'sample@example.com');
  const [pass, setPass] = useState(real ? '' : 'sample-password');
  const [error, setError] = useState('');
  const [face, setFace] = useState(false);
  useEffect(() => {
    faceReady().then(setFace);
  }, []);
  const sample = async () => {
    await startSample(role);
    go(then || HOME[role]);
  };
  const enter = async (way) => {
    setBusy(true);
    setError('');
    const { error: problem } = await way();
    const who = problem ? null : await check();
    setBusy(false);
    if (problem) return setError(problem);
    if (who.state !== 'in') return go('/membership-status');
    // everyone lands in their own panel, whichever form they used
    const own = who.me.role.toLowerCase();
    return go(own === role && then ? then : HOME[own]);
  };
  const submit = (e) => {
    e.preventDefault();
    if (!email.trim() || !pass) return setError('ایمیل و رمز را بنویس.');
    return real ? enter(() => signIn(email, pass)) : sample();
  };
  return (
    <Frame title={role === 'business' ? 'ورود کسب‌وکار' : 'ورود بلاگر'} plain stage>
      <div className="join on-stage short" data-role={role}>
        <aside aria-hidden="true">
          <div className="member-card">
            <Pic src={art[role === 'business' ? 'table' : 'rose']} alt="" />
            <span className="card-top">
              <Logo />
            </span>
            <strong>{t(role === 'business' ? 'مهمان‌های این هفته' : 'آفرهای این هفته')}</strong>
            <span className="card-foot">
              <span>{t('منتظر توست')}</span>
            </span>
          </div>
        </aside>
        <form onSubmit={submit} noValidate>
          <div className="who" role="group" aria-label={t('برای چه کسی؟')}>
            {['blogger', 'business'].map((r) => (
              <Link key={r} to={'/login/' + r} aria-current={r === role ? 'page' : undefined}>
                {t(r === 'blogger' ? 'بلاگرم' : 'کسب‌وکار دارم')}
              </Link>
            ))}
          </div>
          <div className="lede">
            <h1>{t('خوش برگشتی')}</h1>
            <p>{t('با ایمیل و رمزی که موقع ثبت‌نام ساختی وارد شو.')}</p>
          </div>
          <Field
            label="ایمیل"
            icon="mail"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete={real ? 'username' : 'off'}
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
          <div className="go">
            <button type="submit" className="cta" disabled={busy} aria-busy={busy}>
              {t('ورود')}
            </button>
          </div>
          {face && (
            <button type="button" className="ghost full" disabled={busy} onClick={() => enter(faceIn)}>
              <Icon name="face" />
              {t('ورود با Face ID یا اثر انگشت')}
            </button>
          )}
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

import { useEffect, useRef } from 'react';
import { joining } from '../lib/server.js';
import { Back, Icon, Link, LangButton, Logo, ThemeButton, useApp } from '../lib/app.jsx';

/** Header and footer of every public page. The admin entrance is deliberately not mentioned here. */
export default function Frame({ title, children, plain, stage, quiet }) {
  const { t, role, reset, say, calm, setCalm } = useApp();
  const main = useRef(null);
  useEffect(() => {
    document.title = title ? `${t(title)} | ${t('بلاگرها')}` : t('بلاگرها');
  }, [title, t]);
  const member = role === 'blogger' || role === 'business';
  return (
    <div className={stage ? 'site inner staged' : plain ? 'site inner' : 'site'}>
      <button type="button" className="skip" onClick={() => main.current?.focus()}>
        {t('پرش به محتوا')}
      </button>
      <header className="bar">
        <Link to="/" className="brand" aria-label={t('بلاگرها')}>
          <Logo />
          <span className="word">{t('بلاگرها')}</span>
        </Link>
        <i />
        <ThemeButton />
        <LangButton />
        {quiet ? null : member ? (
          <Link to={'/' + role} className="cta">
            {t('پنل من')}
          </Link>
        ) : (
          <>
            <Link to="/login/blogger" className="ghost">
              {t('ورود')}
            </Link>
            <Link to="/register/blogger" className="cta wide-only">
              {t('ثبت‌نام')}
            </Link>
          </>
        )}
      </header>
      <main ref={main} tabIndex={-1} className={plain ? 'plain' : undefined}>
        {plain && <Back />}
        {plain && !joining && window.location.pathname.startsWith('/register') && (
          <p className="demo" role="note">
            <Icon name="lock" />
            {t('نسخه نمایشی است؛ اطلاعات و رمز واقعی ننویس.')}
          </p>
        )}
        {children}
      </main>
      {!quiet && <footer>
        <strong className="lockup" dir="ltr">
          <Logo />
          <span>
            Bloggerha
            <small>CREATORS / BRANDS</small>
          </span>
        </strong>
        <nav aria-label={t('پیوندهای پایانی')}>
          <Link to="/register/blogger">{t('ثبت‌نام بلاگر')}</Link>
          <Link to="/register/business">{t('ثبت‌نام کسب‌وکار')}</Link>
          <Link to="/membership-status">{t('وضعیت عضویت')}</Link>
          <Link to="/terms">{t('قوانین و حریم خصوصی')}</Link>
        </nav>
        {!plain && (
          <button type="button" aria-pressed={calm} onClick={() => setCalm(!calm)}>
            {t(calm ? 'روشن کردن حرکت' : 'توقف حرکت')}
          </button>
        )}
        {!joining && (
          <button
            type="button"
            onClick={() => {
              reset();
              say('داده نمونه از نو شروع شد.');
            }}
          >
            {t('شروع دوباره پیش‌نمایش')}
          </button>
        )}
      </footer>}
    </div>
  );
}

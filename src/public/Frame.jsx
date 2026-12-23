import { useEffect, useRef } from 'react';
import { Back, Link, LangButton, Logo, ThemeButton, useApp } from '../lib/app.jsx';

/** Header and footer of every public page. The admin entrance is deliberately not mentioned here. */
export default function Frame({ title, children, plain }) {
  const { t, role, reset, say, spaces } = useApp();
  const main = useRef(null);
  useEffect(() => {
    document.title = title ? `${t(title)} | ${t('بلاگرها')}` : t('بلاگرها');
  }, [title, t]);
  const member = role === 'blogger' || role === 'business';
  return (
    <div className={plain ? 'site inner' : 'site'}>
      <button type="button" className="skip" onClick={() => main.current?.focus()}>
        {t('پرش به محتوا')}
      </button>
      <header className="bar">
        <Link to="/" className="brand">
          <Logo />
          <span>{t('بلاگرها')}</span>
        </Link>
        <i />
        <ThemeButton />
        <LangButton />
        {member ? (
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
        {children}
      </main>
      <footer>
        <strong>
          <Logo />
          {t('بلاگرها')}
        </strong>
        <nav aria-label={t('پیوندهای پایانی')}>
          <Link to="/register/blogger">{t('ثبت‌نام بلاگر')}</Link>
          <Link to="/register/business">{t('ثبت‌نام کسب‌وکار')}</Link>
          <Link to="/membership-status">{t('وضعیت عضویت')}</Link>
          <Link to="/terms">{t('قوانین و حریم خصوصی')}</Link>
        </nav>
        {__HASH__ && Object.keys(spaces).length > 0 && (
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
      </footer>
    </div>
  );
}

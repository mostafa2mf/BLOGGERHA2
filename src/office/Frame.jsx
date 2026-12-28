import { useEffect, useRef } from 'react';
import { Back, LangButton, Link, Logo, ThemeButton, useApp } from '../lib/app.jsx';

/** Header and footer of the staff office. The members' site never links here. */
export default function OfficeFrame({ title, children, plain, stage }) {
  const { t, calm, setCalm } = useApp();
  const main = useRef(null);
  useEffect(() => {
    document.title = t(title);
  }, [title, t]);
  return (
    <div className={(plain ? 'site inner office' : 'site office') + (stage ? ' staged' : '')}>
      <button type="button" className="skip" onClick={() => main.current?.focus()}>
        {t('پرش به محتوا')}
      </button>
      <header className="bar">
        <Link to="/admin" className="brand" aria-label={t('بلاگرها')}>
          <Logo />
          <span className="word">{t('بلاگرها')}</span>
        </Link>
        <span className="tag wide-only">{t('دفتر مدیریت')}</span>
        <i />
        <ThemeButton />
        <LangButton />
        {!plain && (
          <Link to="/admin/login" className="ghost">
            {t('ورود')}
          </Link>
        )}
      </header>
      <main ref={main} tabIndex={-1} className={plain ? 'plain' : undefined}>
        {plain && <Back />}
        {children}
      </main>
      <footer>
        <strong className="lockup" dir="ltr">
          <Logo />
          <span>
            Bloggerha
            <small>OFFICE</small>
          </span>
        </strong>
        <nav aria-label={t('پیوندهای پایانی')}>
          <Link to="/">{t('سایت بلاگرها')}</Link>
        </nav>
        {!plain && (
          <button type="button" aria-pressed={calm} onClick={() => setCalm(!calm)}>
            {t(calm ? 'روشن کردن حرکت' : 'توقف حرکت')}
          </button>
        )}
      </footer>
    </div>
  );
}

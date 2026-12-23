import { Back, Link, useApp } from '../lib/app.jsx';

export default function NotFound() {
  const { t } = useApp();
  return (
    <main className="lost">
      <Back />
      <h1>{t('این صفحه پیدا نشد')}</h1>
      <p>{t('نشانی را دوباره ببین یا از اول شروع کن.')}</p>
      <Link to="/" className="cta">
        {t('برگشت به شروع')}
      </Link>
    </main>
  );
}

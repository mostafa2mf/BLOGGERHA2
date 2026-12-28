import { useApp } from '../lib/app.jsx';
import Field from '../public/Field.jsx';
import { latin } from '../public/check.js';

export const digits = (x) => latin(x).replace(/\D/g, '').slice(0, 6);
export function CodeField({ value, onChange }) {
  return (
    <Field
      label="کد شش‌رقمی"
      icon="lock"
      className="code"
      dir="ltr"
      inputMode="numeric"
      autoComplete="one-time-code"
      placeholder="000000"
      value={value}
      onChange={(e) => onChange(digits(e.target.value))}
    />
  );
}
/** How to put a new account into an authenticator app, on this phone or another one. */
export default function Setup({ step, spare }) {
  const { t } = useApp();
  return (
    <>
      <p>{t(spare ? 'گوشی دوم را بردار و این تصویر را با اپ رمزساز آن اسکن کن.' : 'با گوشی هستی؟ دکمه را بزن تا در اپ رمزساز همین گوشی باز شود، بعد کد شش‌رقمی آن را اینجا بنویس. فقط همین یک بار لازم است.')}</p>
      {!spare && (
        <>
          <a className="ghost full" href={step.uri}>
            {t('باز کردن در اپ رمزساز')}
          </a>
          <p>{t('با کامپیوتر هستی؟ این تصویر را با گوشی اسکن کن.')}</p>
        </>
      )}
      {step.qr && <img className="qr" src={step.qr} alt={t('تصویر کد برای اپ رمزساز')} />}
      <details>
        <summary>{t('اسکن نمی‌شود؟')}</summary>
        <p>{t('این کلید را در اپ بنویس و به کسی نده:')}</p>
        <p className="secret" dir="ltr">
          {step.secret}
        </p>
      </details>
    </>
  );
}

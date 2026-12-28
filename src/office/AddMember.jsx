import { useState } from 'react';
import { Sheet, useApp } from '../lib/app.jsx';
import { shape } from '../lib/server.js';
import { NEXT, OPEN } from '../parts/Cities.jsx';
import Field from '../public/Field.jsx';
import { latin, mailOk, makePassword, pageOk, showPhone, toPage, toPhone } from '../public/check.js';
import { KINDS, LEAST } from '../member/words.js';
import { Chips } from './kit.jsx';
import { add } from './server.js';

const EMPTY = { name: '', person: '', phone: '', email: '', page: '', fans: '', city: OPEN[0], kind: KINDS[0], addr: '' };

/** The office adds a member itself. The account is open at once; the password is shown one time to hand over. */
export default function AddMember({ onClose, onDone }) {
  const { t, say } = useApp();
  const [role, setRole] = useState('blogger');
  const [f, setF] = useState(EMPTY);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [made, setMade] = useState('');
  const blogger = role === 'blogger';
  const bad = {
    [blogger ? 'name' : 'person']: f[blogger ? 'name' : 'person'].trim().length < 2 && 'نام را بنویس.',
    ...(!blogger && { name: f.name.trim().length < 2 && 'نام مجموعه را بنویس.', addr: f.addr.trim().length < 5 && 'نشانی را کامل بنویس.' }),
    phone: !/^9\d{9}$/.test(f.phone) && 'شماره کامل نیست، مثلاً ۰۹۱۲۳۴۵۶۷۸۹',
    email: !mailOk(f.email) && 'ایمیل کامل نیست، مثلاً name@example.com',
    page: !pageOk(f.page) && 'شناسه یا لینک صفحه را بنویس.',
    ...(blogger && { fans: !(Number(f.fans) >= LEAST) && 'عضویت بلاگر از ۱۰۰ هزار فالوور شروع می‌شود.' }),
  };
  const bind = (k, clean = (x) => x) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: clean(e.target.value) }), error: tried && bad[k], ok: !!f[k] && !bad[k] });
  const send = async (e) => {
    e.preventDefault();
    setTried(true);
    if (Object.values(bad).some(Boolean)) return;
    setBusy(true);
    setError('');
    const password = makePassword();
    const { data, error: problem } = await add(shape(role, f), password);
    setBusy(false);
    if (problem) {
      setError(problem);
      return;
    }
    setMade(password);
    if (data?.waiting) say('حساب ساخته شد و در صف تأیید است.');
    onDone();
  };
  return (
    <Sheet label={t('افزودن عضو')} onClose={onClose}>
      {made ? (
        <div className="made">
          <h2>{t('عضو اضافه شد')}</h2>
          <p>{t('این رمز فقط همین یک بار دیده می‌شود. آن را به عضو بده؛ خودش در پروفایل عوضش می‌کند.')}</p>
          <p className="secret" dir="ltr">
            {f.email}
          </p>
          <p className="secret" dir="ltr">
            {made}
          </p>
          <button
            type="button"
            className="cta"
            onClick={() =>
              navigator.clipboard?.writeText(`${f.email}\n${made}`).then(
                () => say('کپی شد.'),
                () => say('کپی نشد.'),
              )
            }
          >
            {t('کپی ایمیل و رمز')}
          </button>
        </div>
      ) : (
        <form className="made" onSubmit={send} noValidate>
          <h2>{t('افزودن عضو')}</h2>
          <Chips
            label="نوع عضو"
            options={[
              ['blogger', 'بلاگر یا اینفلوئنسر'],
              ['business', 'کسب‌وکار'],
            ]}
            value={role}
            onPick={setRole}
          />
          {blogger ? <Field label="نام و نام خانوادگی" icon="user" {...bind('name')} /> : <Field label="نام مجموعه" icon="shop" {...bind('name')} />}
          {!blogger && <Field label="نام مدیر" icon="user" {...bind('person')} />}
          <Field label="شماره موبایل ایران" icon="phone" prefix="+98" inputMode="tel" dir="ltr" shown={showPhone(f.phone)} {...bind('phone', toPhone)} />
          <Field label="ایمیل" icon="mail" type="email" dir="ltr" autoCapitalize="none" autoComplete="off" {...bind('email')} />
          <Field label="صفحه اینستاگرام" icon="cam" prefix="@" dir="ltr" autoCapitalize="none" {...bind('page', toPage)} />
          {blogger && <Field label="تعداد فالوور" icon="bars" inputMode="numeric" dir="ltr" {...bind('fans', (x) => latin(x).replace(/\D/g, '').slice(0, 9))} />}
          <Field label="دسته" icon="flag" options={KINDS} {...bind('kind')} />
          <Field label="شهر" icon="pin" options={[...OPEN, ...NEXT]} off={NEXT} {...bind('city')} />
          {!blogger && <Field label="نشانی" icon="home" {...bind('addr')} />}
          {error && (
            <p className="bad" role="alert">
              {t(error)}
            </p>
          )}
          <button type="submit" className="cta" disabled={busy}>
            {t(busy ? 'در حال فرستادن' : 'ساختن حساب')}
          </button>
        </form>
      )}
    </Sheet>
  );
}

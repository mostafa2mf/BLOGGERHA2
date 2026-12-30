import { useState } from 'react';
import { Icon, Sheet, useApp } from '../lib/app.jsx';
import { joining } from '../lib/server.js';
import { Password } from '../public/Field.jsx';
import NewPass, { passFault } from './NewPass.jsx';
import Setup, { CodeField } from './Setup.jsx';
import { Face, State, useLoad, useWords } from './kit.jsx';
import { Kpi, Kpis, Panel, Pill, Shell, Wells } from './Glass.jsx';
import { act, addApp, apps, changePassword, dropApp, leave, leaveAll, leaveOthers, memberCare, proveApp, useBoss } from './server.js';

/** The signed-in admin's own account: password, second step, devices and the state of the services. */
export default function Account({ me }) {
  const { t, n, day } = useWords();
  const { say, lang, theme } = useApp();
  const { sample } = useBoss();
  const [busy, setBusy] = useState(false);
  const mine = useLoad(apps, 'apps');
  const [spare, setSpare] = useState(null);
  // /admin/account?mail opens the key window at once
  const [sheet, setSheet] = useState(() => (me.role === 'ADMIN' && /[?&]mail\b/.test(window.location.search) ? 'mail' : ''));
  const [drop, setDrop] = useState(null);
  const list = mine.data || [];
  const on = list.length > 0;
  const chief = me.role === 'ADMIN';
  // a real question to the database, timed
  const base = useLoad(async () => {
    if (sample) return { data: null };
    const from = performance.now();
    const { error } = await act('me');
    return error ? { error } : { data: Math.round(performance.now() - from) };
  }, 'base');
  const mail = useLoad(async () => (chief ? memberCare({ op: 'state' }) : { data: null }), 'mail');
  const work = async (fn, words) => {
    setBusy(true);
    const problem = await fn();
    setBusy(false);
    say(problem || words);
    return problem;
  };
  const start = async () => {
    setBusy(true);
    const x = await addApp();
    setBusy(false);
    setSheet('');
    if (x.error) say(x.error);
    else setSpare(x);
  };
  const steps = [
    ['تأیید دومرحله‌ای', on ? 'روشن است؛ بعد از رمز یک کد هم می‌خواهد' : 'خاموش است؛ فقط ایمیل و رمز', on ? 'مدیریت' : 'راه‌اندازی', on ? 'apps' : 'ask', 'shield'],
    ['گوشی پشتیبان', list.length > 1 ? 'اضافه شده' : 'اگر گوشی اول گم شود، راه ورود می‌ماند', list.length > 1 ? 'مدیریت' : 'افزودن', list.length > 1 ? 'apps' : 'spare', 'plus'],
    ['تغییر رمز عبور', 'رمز فعلی را می‌خواهد', 'تغییر', 'pass', 'key'],
    ['نشست‌های دیگر', 'خروج گوشی‌ها و لپ‌تاپ‌های دیگر', 'مدیریت', 'devices', 'out'],
  ];
  const health = [
    ['db', 'دیتابیس', sample ? ['blue', t('نمونه')] : base.error ? ['red', t('وصل نشد')] : base.data != null ? ['green', `${t('وصل')} · ${n(base.data)} ms`] : ['', '…']],
    ['mail', 'ایمیل اعضا', sample ? ['blue', t('نمونه')] : mail.error ? ['red', t('راه‌اندازی نشده')] : mail.data?.mail ? ['green', t('وصل')] : mail.data ? ['gold', t('کلید سرویس لازم است')] : ['', '…']],
    ['users', 'ثبت‌نام عمومی', joining && !sample ? ['gold', t('فقط روی دستگاه تو باز است')] : ['gold', t('بسته')]],
    ['cam', 'فالوورها', ['blue', t('خوداظهاری؛ مدیر بررسی می‌کند')]],
    ['lock', 'عکس و ویس', ['green', t('خصوصی')]],
  ];
  return (
    <Shell
      id="Account"
      sub={t('ورود، رمز، دستگاه‌ها و سلامت سرویس')}
      title={t('حساب، امنیت و دسترسی')}
      action={
        <button type="button" className="cta" onClick={() => setSheet('pass')}>
          <Icon name="key" size={20} />
          {t('تعویض رمز')}
        </button>
      }
    >
      <Kpis>
        <Kpi main icon="shield" label="ورود امن" value={t(on ? 'دومرحله‌ای' : 'ایمیل و رمز')} note={t(on ? 'کد گوشی روشن است' : 'کد گوشی خاموش است')} />
        <Kpi icon="clock" label="خروج خودکار" value={t('۳۰ دقیقه بی‌کاری')} note={t('وقتی صفحه باز می‌ماند')} />
        <Kpi icon="users" label="نقش" value={t(chief ? 'مدیر اصلی' : 'کارمند')} note={t(chief ? 'دسترسی کامل' : 'بر اساس مجوز')} />
      </Kpis>
      <div className="og-two">
        <Panel title={t('اطلاعات و تنظیمات حساب')} tag={<Pill tone="gold">{t(chief ? 'مدیر اصلی' : 'کارمند')}</Pill>}>
          <div className="who-head">
            <Face name={me.name} path={me.images?.[0]} />
            <h2 dir="auto">
              {me.name}
              <small dir="ltr">{me.email}</small>
            </h2>
          </div>
          <Wells
            rows={[
              ['نقش', t(chief ? 'مدیر اصلی' : 'کارمند')],
              ['عضویت از', day(me.created_at)],
              ['زبان', lang === 'fa' ? 'فارسی' : 'English'],
              ['ظاهر', t(theme === 'dark' ? 'تیره' : 'روشن')],
            ]}
          />
          <h3 className="part">{t('ورود و بازیابی')}</h3>
          <State from={mine} />
          <ol className="og-steps">
            {steps.map(([name, words, button, what, icon], i) => (
              <li key={name}>
                <b>{n(i + 1)}</b>
                <span>
                  <strong>{t(name)}</strong>
                  <small>{t(words)}</small>
                </span>
                <button type="button" className={what === 'ask' ? 'ghost blue' : 'ghost'} disabled={busy || (what === 'spare' && !on)} onClick={() => (what === 'spare' ? start() : setSheet(what))}>
                  <Icon name={icon} size={18} />
                  {t(button)}
                </button>
              </li>
            ))}
          </ol>
        </Panel>
        <Panel title={t('امنیت و وضعیت اتصال')} tag={<Pill tone="blue">{t('زنده')}</Pill>}>
          <p className="og-note">{t('مجوز هر کار در خود سرور بررسی می‌شود، نه فقط در این صفحه.')}</p>
          <h3 className="part">{t('سلامت اتصال‌ها')}</h3>
          <ul className="og-health">
            {health.map(([icon, name, [tone, words]]) => (
              <li key={name}>
                <Icon name={icon} size={20} />
                <span>{t(name)}</span>
                <Pill tone={tone}>{words}</Pill>
              </li>
            ))}
          </ul>
          {chief && (
            <button type="button" className="ghost full" onClick={() => setSheet('mail')}>
              <Icon name="mail" size={20} />
              {t('کلید ایمیل')}
            </button>
          )}
          <button type="button" className="ghost full" onClick={() => (base.again(), mail.again())}>
            {t('بررسی دوباره')}
          </button>
          <button type="button" className="ghost no full" disabled={busy} onClick={leave}>
            <Icon name="out" size={20} />
            {t('خروج از حساب')}
          </button>
        </Panel>
      </div>
      {sheet === 'mail' && (
        <Sheet label={t('کلید ایمیل')} onClose={() => setSheet('')}>
          <MailKey
            onDone={() => {
              setSheet('');
              mail.again();
              say('کلید ذخیره شد.');
            }}
          />
        </Sheet>
      )}
      {sheet === 'pass' && (
        <Sheet label={t('تعویض رمز')} onClose={() => setSheet('')}>
          <ChangePassword me={me} onDone={() => setSheet('')} />
        </Sheet>
      )}
      {sheet === 'devices' && (
        <Sheet label={t('دستگاه‌ها')} onClose={() => setSheet('')}>
          <h2>{t('دستگاه‌ها')}</h2>
          <p>{t('اگر گوشی یا لپ‌تاپی گم شده یا جایی باز مانده، از اینجا بیرونش کن.')}</p>
          <button type="button" className="cta" disabled={busy} onClick={async () => !(await work(leaveOthers, 'دستگاه‌های دیگر خارج شدند.')) && setSheet('')}>
            {t('خروج دستگاه‌های دیگر')}
          </button>
          <button type="button" className="ghost no full" onClick={leaveAll}>
            {t('خروج از همه، همین دستگاه هم')}
          </button>
        </Sheet>
      )}
      {sheet === 'ask' && (
        <Sheet label={t('تأیید دومرحله‌ای')} onClose={() => setSheet('')}>
          <h2>{t('تأیید دومرحله‌ای روشن شود؟')}</h2>
          <p>{t('از این به بعد هر بار ورود، بعد از رمز یک کد شش‌رقمی هم از اپ رمزساز گوشی‌ات می‌خواهد. بدون آن گوشی نمی‌توانی وارد شوی.')}</p>
          <div className="acts">
            <button type="button" className="cta" disabled={busy} onClick={start}>
              {t('ادامه')}
            </button>
            <button type="button" className="ghost" onClick={() => setSheet('')}>
              {t('فعلاً نه')}
            </button>
          </div>
        </Sheet>
      )}
      {sheet === 'apps' && !drop && (
        <Sheet label={t('ورود دومرحله‌ای')} onClose={() => setSheet('')}>
          <h2>{t('ورود دومرحله‌ای')}</h2>
          <ul className="devices">
            {list.map((x, i) => (
              <li key={x.id}>
                <Icon name="lock" size={20} />
                <span>
                  <b>{t(i ? 'گوشی پشتیبان' : 'گوشی اصلی')}</b>
                  <small>
                    {t('از')} {day(x.at)}
                  </small>
                </span>
                <button type="button" className="ghost no" disabled={busy} onClick={() => setDrop(x)}>
                  {t('برداشتن')}
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
      {spare && <Spare step={spare} first={!on} onClose={() => setSpare(null)} onDone={() => (setSpare(null), mine.again(), say(on ? 'گوشی پشتیبان اضافه شد.' : 'ورود دومرحله‌ای روشن شد.'))} />}
      {drop && (
        <Sheet label={t('برداشتن این گوشی؟')} onClose={() => setDrop(null)}>
          <h2>{t('برداشتن این گوشی؟')}</h2>
          <p>{t(list.length > 1 ? 'بعد از این، کدهای آن گوشی برای ورود کار نمی‌کند.' : 'این آخرین گوشی است. بعد از این، هر کس رمزت را بداند وارد می‌شود.')}</p>
          <div className="acts">
            <button
              type="button"
              className="cta danger"
              disabled={busy}
              onClick={async () => {
                if (await work(() => dropApp(drop.id), 'برداشته شد.')) return;
                setDrop(null);
                setSheet('');
                mine.again();
              }}
            >
              {t('برداشتن')}
            </button>
            <button type="button" className="ghost" onClick={() => setDrop(null)}>
              {t('برگشت')}
            </button>
          </div>
        </Sheet>
      )}
    </Shell>
  );
}

/** Takes the mail service's key once. It is checked, kept encrypted on the server and never shown again. */
function MailKey({ onDone }) {
  const { t } = useApp();
  const [key, setKey] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!/^re_\w{16,}$/.test(key.trim())) return setError('کلید باید با re_ شروع شود. کامل کپی‌اش کن.');
    setBusy(true);
    setError('');
    const { data, error: problem } = await memberCare({ op: 'mailkey', key: key.trim() });
    setBusy(false);
    if (problem || !data?.ok) return setError(problem || 'کلید ذخیره نشد. دوباره بزن.');
    setKey('');
    return onDone();
  };
  return (
    <>
      <h2>{t('کلید ایمیل')}</h2>
      <p>{t('کلید Resend را اینجا بچسبان. قفل‌شده ذخیره می‌شود و دیگر نشان داده نمی‌شود.')}</p>
      <form className="rd-form" onSubmit={send}>
        <label>
          {t('کلید')}
          <input type="password" dir="ltr" value={key} maxLength={120} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="re_…" onChange={(e) => setKey(e.target.value)} />
        </label>
        {error && (
          <p role="alert" className="rd-error">
            {t(error)}
          </p>
        )}
        <button type="submit" className="cta" disabled={busy || !key}>
          {t(busy ? 'کمی صبر کن' : 'ذخیره')}
        </button>
      </form>
    </>
  );
}

function ChangePassword({ me, onDone }) {
  const { t, say } = useApp();
  const [old, setOld] = useState('');
  const [pass, setPass] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const own = [me.email, me.name];
  const save = async (e) => {
    e.preventDefault();
    const fault = !old ? 'رمز فعلی را بنویس.' : passFault(pass, again, own) || (old === pass ? 'رمز تازه باید با رمز قبلی فرق کند.' : '');
    if (fault) return setError(fault);
    setError('');
    setBusy(true);
    const problem = await changePassword(old, pass);
    setBusy(false);
    if (problem) return setError(problem);
    setOld('');
    setPass('');
    setAgain('');
    say('رمزت عوض شد. دستگاه‌های دیگر خارج شدند.');
    return onDone();
  };
  return (
    <>
      <h2>{t('تعویض رمز')}</h2>
      <form className="new-pass" onSubmit={save} noValidate>
        <input type="email" autoComplete="username" value={me.email || ''} readOnly hidden />
        <Password label="رمز فعلی" value={old} onChange={(e) => setOld(e.target.value)} autoComplete="current-password" />
        <NewPass pass={pass} again={again} onPass={(x) => (setPass(x), setError(''))} onAgain={(x) => (setAgain(x), setError(''))} own={own} />
        {error && (
          <p className="bad" role="alert">
            {t(error)}
          </p>
        )}
        <button type="submit" className="cta" disabled={busy} aria-busy={busy}>
          {t(busy ? 'کمی صبر کن' : 'عوض کردن رمز')}
        </button>
      </form>
    </>
  );
}

function Spare({ step, first, onClose, onDone }) {
  const { t } = useApp();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const prove = async (e) => {
    e.preventDefault();
    if (code.length < 6) return setError('هر شش رقم را بنویس.');
    setBusy(true);
    const problem = await proveApp(step.id, code);
    setBusy(false);
    if (!problem) return onDone();
    setCode('');
    return setError(problem);
  };
  return (
    <Sheet label={t(first ? 'تأیید دومرحله‌ای' : 'گوشی پشتیبان')} onClose={onClose}>
      <h2>{t(first ? 'تأیید دومرحله‌ای' : 'گوشی پشتیبان')}</h2>
      <form className="new-pass" onSubmit={prove} noValidate>
        <Setup step={step} spare={!first} />
        <CodeField value={code} onChange={setCode} />
        {error && (
          <p className="bad" role="alert">
            {t(error)}
          </p>
        )}
        <button type="submit" className="cta" disabled={busy}>
          {t('تأیید گوشی')}
        </button>
      </form>
    </Sheet>
  );
}

import { useState } from 'react';
import { Icon, Sheet, Shell, useApp } from '../lib/app.jsx';
import { Password } from '../public/Field.jsx';
import NewPass, { passFault } from './NewPass.jsx';
import Setup, { CodeField } from './Setup.jsx';
import { Facts, State, useLoad, useWords } from './kit.jsx';
import { addApp, apps, changePassword, dropApp, leave, leaveAll, leaveOthers, proveApp } from './server.js';

/** The signed-in admin's own account: password, authenticator apps and devices. */
export default function Account({ me }) {
  const { t, day } = useWords();
  const { say } = useApp();
  const [busy, setBusy] = useState(false);
  const mine = useLoad(apps, 'apps');
  const [spare, setSpare] = useState(null);
  const [drop, setDrop] = useState(null);
  const list = mine.data || [];
  const work = async (fn, words) => {
    setBusy(true);
    const problem = await fn();
    setBusy(false);
    say(problem || words);
    return problem;
  };
  return (
    <Shell id="Account" sub={t('حساب من')} title={me.name}>
      <div className="two account">
        <ChangePassword me={me} />
        <div>
          {/* switched off for now at the owner's wish: shown only to someone who still has an app */}
          {list.length > 0 && (
          <section className="glass folder" aria-label={t('ورود دومرحله‌ای')}>
            <h2>{t('ورود دومرحله‌ای')}</h2>
            <State from={mine} />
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
                  {
                    <button type="button" className="ghost no" disabled={busy} onClick={() => setDrop(x)}>
                      {t('برداشتن')}
                    </button>
                  }
                </li>
              ))}
            </ul>
            {mine.data && list.length < 2 && (
              <>
                <p>{t(list.length ? 'اگر این گوشی گم شود، راه ورود بسته می‌شود. یک گوشی پشتیبان هم اضافه کن.' : 'خاموش است و با ایمیل و رمز وارد می‌شوی. اگر روشنش کنی، بعد از رمز یک کد هم از گوشی‌ات می‌خواهد.')}</p>
                <button
                  type="button"
                  className="ghost full"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    const x = await addApp();
                    setBusy(false);
                    if (x.error) say(x.error);
                    else setSpare(x);
                  }}
                >
                  <Icon name="plus" size={20} />
                  {t(list.length ? 'افزودن گوشی پشتیبان' : 'روشن کردن')}
                </button>
              </>
            )}
          </section>
          )}
          <section className="glass folder" aria-label={t('دستگاه‌ها')}>
            <h2>{t('دستگاه‌ها')}</h2>
            <p>{t('بعد از ۳۰ دقیقه بی‌کاری، خودکار خارج می‌شوی.')}</p>
            <button type="button" className="ghost full" disabled={busy} onClick={() => work(leaveOthers, 'دستگاه‌های دیگر خارج شدند.')}>
              {t('خروج دستگاه‌های دیگر')}
            </button>
            <div className="acts">
              <button type="button" className="ghost" onClick={leave}>
                {t('خروج از حساب')}
              </button>
              <button type="button" className="ghost no" onClick={leaveAll}>
                {t('خروج از همه')}
              </button>
            </div>
          </section>
          <section className="glass folder" aria-label={t('مشخصات')}>
            <h2>{t('مشخصات')}</h2>
            <Facts
              rows={[
                ['نام', me.name],
                ['ایمیل', me.email],
                ['نقش', t(me.role === 'ADMIN' ? 'مدیر اصلی' : 'کارمند')],
                ['عضویت از', day(me.created_at)],
              ]}
            />
          </section>
        </div>
      </div>
      {spare && <Spare step={spare} onClose={() => setSpare(null)} onDone={() => (setSpare(null), mine.again(), say('گوشی پشتیبان اضافه شد.'))} />}
      {drop && (
        <Sheet label={t('برداشتن این گوشی؟')} onClose={() => setDrop(null)}>
          <h2>{t('برداشتن این گوشی؟')}</h2>
          <p>{t('بعد از این، کدهای آن گوشی برای ورود کار نمی‌کند.')}</p>
          <div className="acts">
            <button
              type="button"
              className="cta danger"
              disabled={busy}
              onClick={async () => {
                if (await work(() => dropApp(drop.id), 'برداشته شد.')) return;
                setDrop(null);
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

function ChangePassword({ me }) {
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
    return say('رمزت عوض شد. دستگاه‌های دیگر خارج شدند.');
  };
  return (
    <section className="glass folder" aria-label={t('تعویض رمز')}>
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
    </section>
  );
}

function Spare({ step, onClose, onDone }) {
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
    <Sheet label={t('گوشی پشتیبان')} onClose={onClose}>
      <h2>{t('گوشی پشتیبان')}</h2>
      <form className="new-pass" onSubmit={prove} noValidate>
        <Setup step={step} spare />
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

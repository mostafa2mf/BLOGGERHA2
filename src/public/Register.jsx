import { useEffect, useRef, useState } from 'react';
import { Icon, Link, Logo, art, useApp, useBack, useSpace, Pic } from '../lib/app.jsx';
import { fa } from '../lib/text.js';
import { join } from '../lib/server.js';
import { NEXT, OPEN } from '../parts/Cities.jsx';
import { Switch } from '../parts/Profile.jsx';
import Frame from './Frame.jsx';
import Field, { Password } from './Field.jsx';
import { RULES, betterMail, latin, mailOk, makePassword, pageOk, passOk, showPhone, strength, toPage, toPhone, weakness } from './check.js';

export const EMPTY = { person: '', name: '', phone: '', email: '', page: '', fans: '', city: OPEN[0], kind: '', addr: '' };
/** Followers a blogger needs to join. The server checks it again. */
const LEAST = 150000;
const LAST = 4;
const KINDS = {
  blogger: [
    ['غذا و کافه', 'cafe'],
    ['سفر', 'hotel'],
    ['زیبایی', 'beauty'],
    ['سبک زندگی', 'rose'],
  ],
  business: [
    ['کافه و رستوران', 'table'],
    ['اقامتگاه', 'hotel'],
    ['زیبایی', 'beauty'],
    ['قنادی', 'pastry'],
  ],
};
const POWER = ['', 'ضعیف', 'متوسط', 'قابل قبول', 'قوی'];

/** Every fault of every step, keyed by field. An empty object means the step can be left. */
function check(role, step, f, pass, again, agree, easy) {
  const e = {};
  const blogger = role === 'blogger';
  if (step === 0) {
    const who = blogger ? 'name' : 'person';
    if (f[who].trim().length < 2) e[who] = blogger ? 'نامت را بنویس.' : 'نام مدیر را بنویسید.';
    if (!/^9\d{9}$/.test(f.phone)) e.phone = 'شماره کامل نیست، مثلاً ۰۹۱۲۳۴۵۶۷۸۹';
  }
  if (step === 1) {
    if (!mailOk(f.email)) e.email = 'ایمیل کامل نیست، مثلاً name@example.com';
    if (!passOk(pass)) e.pass = 'رمز هنوز هر سه شرط پایین را ندارد.';
    else if (easy) e.pass = easy;
    if (!again || again !== pass) e.again = 'با رمز بالا یکی نیست.';
  }
  if (step === 2) {
    if (!blogger && f.name.trim().length < 2) e.name = 'نام مجموعه را بنویسید.';
    if (!f.kind) e.kind = 'یک دسته انتخاب کن.';
    if (!f.city.trim()) e.city = 'شهر را انتخاب کن.';
  }
  if (step === 3) {
    if (!pageOk(f.page)) e.page = 'شناسه یا لینک صفحه را بنویس.';
    if (blogger && !(Number(f.fans) > 0)) e.fans = 'تعداد فالوور را با عدد بنویس.';
    else if (blogger && Number(f.fans) < LEAST) e.fans = 'عضویت بلاگر از ۱۵۰ هزار فالوور شروع می‌شود.';
    if (!blogger && f.addr.trim().length < 5) e.addr = 'نشانی را بنویسید.';
  }
  if (step === LAST && !agree) e.agree = 'برای ثبت‌نام، قوانین را بپذیر.';
  return e;
}

export default function Register({ role }) {
  const { t, go, lang, say } = useApp();
  const blogger = role === 'blogger';
  const [s, set] = useSpace('signup', { step: 0, f: EMPTY, keep: false, sent: false, mailed: false });
  // Passwords never enter the shared state, the summary or a saved snapshot.
  const [pass, setPass] = useState('');
  const [again, setAgain] = useState('');
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [tried, setTried] = useState(false);
  const [left, setLeft] = useState({});
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState('');
  const form = useRef(null);
  const head = useRef(null);

  // Contact details follow the person when they change sides. The rest belongs to one side only.
  const old = { ...EMPTY, ...s.f };
  const same = !s.role || s.role === role;
  const human = s.role === 'business' ? old.person : old.name;
  const f = same
    ? old
    : { ...EMPTY, [blogger ? 'name' : 'person']: human, phone: old.phone, email: old.email, city: old.city };
  // the password is never kept, so a form opened again starts before it
  const step = !same ? 0 : pass ? s.step : Math.min(s.step, 1);
  const easy = weakness(pass, [f.name, f.person, f.email, f.phone, f.page]);
  const faults = check(role, step, f, pass, again, agree, easy);
  const write = (patch) => set({ role, step, f: { ...f, ...patch } });
  /** What every plain field needs: value, cleaned change, an error once left or sent, a tick when right. */
  const bind = (k, clean = (x) => x) => ({
    value: f[k],
    onChange: (e) => write({ [k]: clean(e.target.value) }),
    onBlur: () => f[k] && setLeft((l) => ({ ...l, [k]: true })),
    error: (tried || left[k]) && faults[k],
    ok: !!f[k] && !faults[k],
  });

  useEffect(() => {
    if (tried) form.current?.querySelector('[aria-invalid="true"]')?.focus();
    // only when the person presses the button
  }, [tried]); // eslint-disable-line react-hooks/exhaustive-deps

  // closing the tab halfway asks first, because the password is never kept
  useEffect(() => {
    if (!pass) return undefined;
    const ask = (e) => e.preventDefault();
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  }, [pass]);

  const move = (to) => {
    setTried(false);
    setLeft({});
    set({ role, step: to, f });
    window.scrollTo(0, 0);
    requestAnimationFrame(() => head.current?.focus({ preventScroll: true }));
  };
  useBack(step > 0, () => move(step - 1));

  const next = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (Object.keys(faults).length) {
      setTried(false);
      requestAnimationFrame(() => setTried(true));
      return;
    }
    if (step < LAST) move(step + 1);
    else {
      setBusy(true);
      setRefused('');
      const { error } = await join(role, f, pass);
      setBusy(false);
      if (error) {
        setRefused(error);
        return;
      }
      set({ role, f, step: 0, sent: true, mailed: false });
      setPass('');
      setAgain('');
      go('/membership-status');
    }
  };

  const kind = KINDS[role].find((k) => k[0] === f.kind);
  const count = Number(f.fans).toLocaleString('en');
  const fans = f.fans ? (lang === 'fa' ? fa(count).replace(/,/g, '٬') : count) : '';
  const mail = betterMail(f.email);
  const level = easy ? Math.min(1, strength(pass)) : strength(pass);
  const review = [
    [
      0,
      'حساب',
      [
        [blogger ? 'نام' : 'نام مدیر', blogger ? f.name : f.person],
        ['موبایل', <bdi dir="ltr">+98 {showPhone(f.phone)}</bdi>],
        ['ایمیل', f.email],
      ],
    ],
    [
      2,
      'معرفی',
      [
        !blogger && ['نام مجموعه', f.name],
        ['دسته', t(f.kind)],
        ['شهر', t(f.city)],
        ['اینستاگرام', <bdi dir="ltr">@{f.page}</bdi>],
        blogger ? ['فالوور', fans] : ['نشانی', f.addr],
      ].filter(Boolean),
    ],
  ];
  const TITLES = [
    [blogger ? 'با اسمت شروع کنیم' : 'با اسم مدیر شروع کنیم', 'شماره و ایمیل فقط پیش تیم بلاگرها می‌ماند.'],
    ['کلید داشبوردت را بساز', 'بعد از تأیید مدیر، با همین ایمیل و رمز وارد می‌شوی.'],
    blogger ? ['بیشتر چه می‌سازی؟', 'آفرها با دسته و شهر تو جور می‌شوند.'] : ['مجموعه‌تان را معرفی کنید', 'بلاگرها همین نام را کنار آفر می‌بینند.'],
    blogger ? ['صفحه‌ات را نشان بده', 'مدیر صفحه‌ات را می‌بیند و جواب می‌دهد.'] : ['کجا پیدایتان کنیم؟', 'نشانی برای مهمان پذیرفته‌شده نمایش داده می‌شود.'],
    ['یک نگاه آخر', 'اگر چیزی اشتباه است، همین‌جا ویرایش کن.'],
  ];

  return (
    <Frame title={blogger ? 'ثبت‌نام بلاگر' : 'ثبت‌نام کسب‌وکار'} plain stage>
      <div className="join on-stage" data-role={role}>
        <aside aria-label={t('پیش‌نمایش کارت عضویت')}>
          <div className="member-card">
            <Pic src={art[kind ? kind[1] : blogger ? 'rose' : 'table']} alt="" />
            <span className="card-top">
              <Logo />
              <small>{t(blogger ? 'بلاگر' : 'کسب‌وکار')}</small>
            </span>
            <strong dir="auto">{f.name.trim() || t(blogger ? 'نام تو' : 'نام مجموعه')}</strong>
            <span className="card-foot">
              <span dir="auto">{[t(kind?.[0] || ''), t(f.city.trim())].filter(Boolean).join(lang === 'fa' ? '، ' : ', ')}</span>
              <bdi>{blogger ? fans : f.page && '@' + f.page}</bdi>
            </span>
          </div>
        </aside>
        <form ref={form} onSubmit={next} noValidate>
          <div className="who" role="group" aria-label={t('برای چه کسی؟')}>
            {['blogger', 'business'].map((r) => (
              <Link key={r} to={'/register/' + r} aria-current={r === role ? 'page' : undefined}>
                {t(r === 'blogger' ? 'بلاگرم' : 'کسب‌وکار دارم')}
              </Link>
            ))}
          </div>
          <div className="lede">
            <h1 ref={head} tabIndex={-1}>
              {t(TITLES[step][0])}
            </h1>
            <p>{t(TITLES[step][1])}</p>
          </div>
          <ol className="dash" aria-label={t('مرحله')}>
            {Array.from({ length: LAST + 1 }, (_, i) => (
              <li key={i} aria-current={i === step ? 'step' : undefined} className={i <= step ? 'on' : undefined}>
                <button type="button" disabled={i >= step} onClick={() => move(i)} aria-label={`${t('مرحله')} ${lang === 'fa' ? fa(i + 1) : i + 1}`} />
              </li>
            ))}
          </ol>

          {step === 0 && (
            <>
              <Field
                label={blogger ? 'نام و نام خانوادگی' : 'نام و نام خانوادگی مدیر'}
                icon="user"
                autoComplete="name"
                maxLength={60}
                enterKeyHint="next"
                {...bind(blogger ? 'name' : 'person')}
              />
              <Field
                label="شماره موبایل ایران"
                icon="phone"
                prefix="+98"
                type="tel"
                inputMode="tel"
                dir="ltr"
                placeholder="912 345 6789"
                autoComplete="tel"
                enterKeyHint="next"
                shown={showPhone(f.phone)}
                {...bind('phone', toPhone)}
              />
            </>
          )}

          {step === 1 && (
            <>
              <Field
                label="ایمیل"
                icon="mail"
                type="email"
                inputMode="email"
                dir="ltr"
                placeholder="you@example.com"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="next"
                {...bind('email')}
                ok={mailOk(f.email) && !mail}
                fix={
                  mail && (
                    <button type="button" className="fix" onClick={() => write({ email: mail })}>
                      {t('منظورت این است؟')} <bdi dir="ltr">{mail}</bdi>
                    </button>
                  )
                }
              />
              <Password
                label="رمز عبور"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                error={(tried && faults.pass) || (passOk(pass) && easy)}
                ok={passOk(pass) && !easy}
                show={show}
                onShow={setShow}
                autoComplete="new-password"
                enterKeyHint="next"
                fix={
                  <div className="power" data-level={level}>
                    <div className="meter" role="img" aria-label={t('قدرت رمز') + ': ' + (t(POWER[level]) || '0')}>
                      <i />
                      <i />
                      <i />
                      <i />
                    </div>
                    <ul>
                      {RULES.map(([name, ok]) => (
                        <li key={name} className={ok(pass) ? 'met' : undefined}>
                          <Icon name={ok(pass) ? 'tick' : 'dot'} size={18} />
                          {t(name)}
                          {ok(pass) && <span className="only-heard">{t('انجام شد')}</span>}
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className="fix"
                      onClick={() => {
                        const made = makePassword();
                        setPass(made);
                        setAgain(made);
                        setShow(true);
                      }}
                    >
                      {t('یک رمز قوی برایم بساز')}
                    </button>
                    {show && passOk(pass) && (
                      <button
                        type="button"
                        className="fix copy"
                        onClick={() =>
                          navigator.clipboard?.writeText(pass).then(
                            () => say('رمز کپی شد. آن را در جای امنی نگه دار.'),
                            () => say('کپی نشد. رمز را خودت یادداشت کن.'),
                          )
                        }
                      >
                        {t('کپی رمز')}
                      </button>
                    )}
                  </div>
                }
              />
              <Password
                label="تکرار رمز عبور"
                value={again}
                onChange={(e) => setAgain(e.target.value)}
                onBlur={() => again && setLeft((l) => ({ ...l, again: true }))}
                error={(tried || left.again) && faults.again}
                ok={!!again && again === pass}
                show={show}
                onShow={setShow}
                autoComplete="new-password"
                enterKeyHint="go"
              />
            </>
          )}

          {step === 2 && (
            <>
              {!blogger && (
                <Field label="نام مجموعه" icon="shop" autoComplete="organization" maxLength={60} enterKeyHint="next" {...bind('name')} />
              )}
              <fieldset className="kinds">
                <legend>{t('دسته')}</legend>
                <div>
                  {KINDS[role].map(([name, pic]) => (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={f.kind === name}
                      aria-invalid={!!(tried && faults.kind)}
                      onClick={() => write({ kind: name })}
                    >
                      <Pic src={art[pic]} alt="" />
                      {t(name)}
                    </button>
                  ))}
                </div>
                {tried && faults.kind && <p className="bad">{t(faults.kind)}</p>}
              </fieldset>
              <Field
                label="شهر"
                icon="pin"
                options={[...OPEN, ...NEXT]}
                off={NEXT}
                hint="فعلاً تهران فعال است. شهرهای دیگر به‌زودی باز می‌شوند."
                {...bind('city')}
              />
            </>
          )}

          {step === 3 && (
            <>
              <Field
                label="صفحه اینستاگرام"
                icon="cam"
                prefix="@"
                dir="ltr"
                placeholder="yourpage"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="next"
                hint="لینک صفحه را هم می‌توانی بچسبانی."
                {...bind('page', toPage)}
              />
              {blogger ? (
                <Field
                  label="تعداد فالوور"
                  icon="bars"
                  inputMode="numeric"
                  dir="ltr"
                  placeholder="150,000"
                  hint="عضویت بلاگر از ۱۵۰ هزار فالوور شروع می‌شود."
                  enterKeyHint="go"
                  shown={f.fans && count}
                  {...bind('fans', (x) => latin(x).replace(/\D/g, '').replace(/^0+/, '').slice(0, 9))}
                />
              ) : (
                <Field label="نشانی مجموعه" icon="home" autoComplete="street-address" maxLength={160} enterKeyHint="go" {...bind('addr')} />
              )}
              <div className="remember">
                <Switch on={s.keep} onFlip={() => set({ role, f, step, keep: !s.keep })}>
                  <b>{t('این اطلاعات روی همین دستگاه بماند')}</b>
                  <small>{t('اگر صفحه بسته شد، از نو نمی‌نویسی. رمز، موبایل و ایمیل ذخیره نمی‌شود.')}</small>
                </Switch>
              </div>
            </>
          )}

          {step === LAST && (
            <>
              {review.map(([at, name, rows]) => (
                <section key={name} className="review">
                  <h2>{t(name)}</h2>
                  <button type="button" onClick={() => move(at)} aria-label={t('ویرایش') + ' ' + t(name)}>
                    {t('ویرایش')}
                  </button>
                  <dl>
                    {rows.map(([k, v]) => (
                      <div key={k}>
                        <dt>{t(k)}</dt>
                        <dd dir="auto">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
              <div className="consent">
                <label className="agree">
                  <input
                    type="checkbox"
                    checked={agree}
                    aria-invalid={!!(tried && faults.agree)}
                    onChange={(e) => setAgree(e.target.checked)}
                  />
                  <span>{t('قوانین استفاده و حریم خصوصی را خواندم و می‌پذیرم.')}</span>
                </label>
                <details>
                  <summary>{t('خلاصه قوانین')}</summary>
                  <p>{t('اطلاعاتت پیش از فعال شدن حساب بررسی می‌شود. موبایل و ایمیل به طرف مقابل نشان داده نمی‌شود.')}</p>
                </details>
                {tried && faults.agree && (
                  <p className="bad" role="alert">
                    {t(faults.agree)}
                  </p>
                )}
              </div>
            </>
          )}

          {refused && (
            <p className="bad" role="alert">
              {t(refused)}
            </p>
          )}
          <div className="go">
            {step > 0 && (
              <button type="button" className="ghost" onClick={() => move(step - 1)}>
                <Icon name="back" />
                {t('برگشت')}
              </button>
            )}
            <button type="submit" className="cta" disabled={busy} aria-busy={busy}>
              {t(busy ? 'در حال فرستادن' : step === LAST ? 'ثبت‌نام' : 'ادامه')}
            </button>
          </div>
          <p className="switch">
            {t('حساب داری؟')} <Link to={'/login/' + role}>{t('وارد شو')}</Link>
          </p>
        </form>
      </div>
    </Frame>
  );
}

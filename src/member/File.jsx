import { useEffect, useState } from 'react';
import { Icon, Shell, useApp, useSignOut } from '../lib/app.jsx';
import { Facts, State, useLoad, useWords } from '../lib/kit.jsx';
import { faceReady, faceSave, newPassword } from '../lib/server.js';
import { Password } from '../public/Field.jsx';
import { latin, pageOk, passOk, showPhone, toPage, toPhone, weakness } from '../public/check.js';
import { Switch } from '../parts/Profile.jsx';
import Photos from './Photos.jsx';
import { check, gate, leave, useMember } from './server.js';
import { Cover } from './pieces.jsx';
import { KINDS, LEAST } from './words.js';

const local = (phone = '') => toPhone(phone);
const formOf = (me) => ({
  name: me.name,
  images: me.images || [],
  brand: '',
  address: '',
  followers: '',
  ...me.details,
  phone: local(me.details?.phone),
  page: toPage(me.details?.instagram || ''),
});

/** The member's profile, account and reminders. */
export default function File({ me }) {
  const { t, n, time } = useWords();
  const { say, look, setLook } = useApp();
  const signOut = useSignOut();
  const blogger = me.role === 'BLOGGER';
  const [f, setF] = useState(() => formOf(me));
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const data = useLoad(async () => (blogger ? gate.act('data') : { data: {} }), 'once');
  const waiting = sent || data.data?.changes?.some((c) => c.status === 'PENDING');
  const last = data.data?.changes?.filter((c) => c.status === 'REJECTED').sort((a, b) => (a.created_at < b.created_at ? 1 : -1))[0];
  const base = formOf(me);
  const dirty = Object.keys(base).some((k) => JSON.stringify(f[k]) !== JSON.stringify(base[k]));
  const put = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const bad =
    (f.name.trim().length < 2 && 'نام را بنویس.') ||
    (f.city.trim().length < 2 && 'شهر را بنویس.') ||
    (!/^9\d{9}$/.test(toPhone(f.phone)) && 'شماره موبایل ایران را کامل بنویس.') ||
    (blogger && !pageOk(toPage(f.page)) && 'شناسه اینستاگرام درست نیست.') ||
    (blogger && !(Number(latin(String(f.followers))) >= LEAST) && 'عضویت بلاگر از ۱۵۰ هزار فالوور شروع می‌شود.') ||
    (!blogger && f.brand.trim().length < 2 && 'نام مجموعه را بنویس.') ||
    (!blogger && f.address.trim().length < 5 && 'نشانی را کامل بنویس.');
  const save = async () => {
    setBusy(true);
    const { page, name, images, ...rest } = f;
    const { error } = await gate.act('profile_submit', {
      name: name.trim(),
      images,
      details: {
        ...me.details,
        phone: '+98' + toPhone(rest.phone),
        city: rest.city.trim(),
        category: rest.category,
        ...(page && { instagram: `https://www.instagram.com/${toPage(page)}/` }),
        ...(blogger ? { followers: latin(String(rest.followers)) } : { brand: rest.brand.trim(), address: rest.address.trim() }),
      },
    });
    setBusy(false);
    say(error || 'تغییرها در صف بررسی مدیر است.');
    if (!error) setSent(true);
  };
  const row = (k, label, more = {}) => (
    <label key={k}>
      <span>{t(label)}</span>
      <input id={k} dir="auto" maxLength={200} value={f[k]} onChange={put(k)} {...more} />
    </label>
  );
  return (
    <Shell id={blogger ? 'BloggerProfile' : 'BusinessProfile'} cover={<Cover path={me.images?.[0]} name={blogger ? 'rose' : 'cafe'} />} sub={t(blogger ? 'بلاگر' : 'کسب‌وکار')} title={t(blogger ? me.name : me.details?.brand || me.name)}>
      {blogger && <Start me={me} />}
      <div className="profile">
        <div>
          <section>
            <h2>{t('مشخصات')}</h2>
            <p className="muted">{t('تغییرها بعد از بررسی مدیر دیده می‌شوند.')}</p>
            <div className="fields">
              {row('name', blogger ? 'نام' : 'نام رابط')}
              {!blogger && row('brand', 'نام مجموعه')}
              {row('page', 'شناسه اینستاگرام', { dir: 'ltr' })}
              {blogger && row('followers', 'تعداد فالوور', { inputMode: 'numeric', dir: 'ltr' })}
              {row('phone', 'موبایل', { inputMode: 'tel', dir: 'ltr', value: showPhone(toPhone(f.phone)) })}
              {row('city', 'شهر')}
              <label>
                <span>{t('دسته')}</span>
                <select value={f.category} onChange={put('category')}>
                  {[...new Set([f.category, ...KINDS])].map((k) => (
                    <option key={k} value={k}>
                      {t(k)}
                    </option>
                  ))}
                </select>
              </label>
              {!blogger && row('address', 'نشانی')}
            </div>
            <Photos paths={f.images} folder="profile" onChange={(images) => setF((now) => ({ ...now, images }))} />
            {dirty && bad && <p className="bad">{t(bad)}</p>}
            {waiting && <p className="done">{t('تغییرها در صف بررسی مدیر است.')}</p>}
            {!waiting && last && (
              <p className="bad" dir="auto">
                {t('تغییر قبلی پذیرفته نشد:')} {last.reason}
              </p>
            )}
            {dirty && (
              <div className="acts">
                <button type="button" className="cta" disabled={busy || !!bad} onClick={save}>
                  {t('فرستادن برای بررسی')}
                </button>
                <button type="button" className="ghost" onClick={() => setF(base)}>
                  {t('لغو تغییرها')}
                </button>
              </div>
            )}
          </section>
          <section>
            <h2>{t('ظاهر')}</h2>
            <div className="chips" role="group" aria-label={t('ظاهر')}>
              {[
                ['auto', 'مثل دستگاه'],
                ['light', 'حالت روشن'],
                ['dark', 'حالت تیره'],
              ].map(([k, name]) => (
                <button key={k} type="button" aria-pressed={look === k} onClick={() => setLook(k)}>
                  {t(name)}
                </button>
              ))}
            </div>
          </section>
          <Reminders />
          <Safety me={me} onOut={signOut} />
        </div>
        {blogger && (
          <aside className="aside-cards">
            <Score n={n} time={time} />
            <Proof me={me} />
          </aside>
        )}
      </div>
    </Shell>
  );
}

const TOPICS = [
  ['visit', 'قرارها و یادآوری'],
  ['content', 'مهلت محتوا'],
  ['urgent', 'خبر فوری'],
];
function Reminders() {
  const { t } = useApp();
  const { say } = useApp();
  const load = useLoad(() => gate.run('member_experience', { op: 'preferences', args: {} }), 'once');
  const x = load.data;
  const topics = x?.topics || TOPICS.map(([k]) => k);
  const save = async (next) => {
    const now = { enabled: x.enabled, start: x.start ?? 0, end: x.end ?? 0, topics, ...next };
    const { error } = await gate.run('member_experience', { op: 'preferences', args: now });
    if (error) say(error);
    load.again();
  };
  return (
    <section>
      <h2>{t('اعلان‌ها')}</h2>
      <State from={load} />
      {x && (
        <>
          <Switch on={x.enabled} onFlip={() => save({ enabled: !x.enabled })}>
            {t('یادآوری در برنامه')}
          </Switch>
          {x.enabled &&
            TOPICS.map(([k, name]) => (
              <Switch key={k} on={topics.includes(k)} onFlip={() => save({ topics: topics.includes(k) ? topics.filter((a) => a !== k) : [...topics, k] })}>
                {t(name)}
              </Switch>
            ))}
        </>
      )}
    </section>
  );
}

function Safety({ me, onOut }) {
  const { t, say, go } = useApp();
  const [open, setOpen] = useState(false);
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const { sample } = useMember();
  const [face, setFace] = useState(false);
  useEffect(() => {
    if (!sample) faceReady().then(setFace);
  }, [sample]);
  const weak = pass && (weakness(pass, [me.name, me.email, me.details?.phone]) || (!passOk(pass) && 'دست‌کم ۱۲ کاراکتر با حروف کوچک و بزرگ انگلیسی و عدد.'));
  return (
    <section>
      <h2>{t('امنیت حساب')}</h2>
      <p className="line">
        <span>{t('ایمیل')}</span>
        <bdi>{me.email}</bdi>
      </p>
      {!open && (
        <div className="line">
          <span>{t('رمز عبور')}</span>
          <button type="button" className="ghost" onClick={() => setOpen(true)}>
            {t('تغییر رمز')}
          </button>
        </div>
      )}
      {open && (
        <form
          className="why-form form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const { error } = sample ? {} : await newPassword(pass);
            setBusy(false);
            say(error || 'رمز عوض شد.');
            if (!error) {
              setOpen(false);
              setPass('');
            }
          }}
        >
          <Password label="رمز تازه" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="new-password" />
          {weak && <p className="bad">{t(weak)}</p>}
          <div className="acts">
            <button type="submit" className="cta" disabled={busy || !pass || !!weak}>
              {t('ذخیره رمز')}
            </button>
            <button type="button" className="ghost" onClick={() => setOpen(false)}>
              {t('برگشت')}
            </button>
          </div>
        </form>
      )}
      {face && (
        <div className="line">
          <span>{t('ورود با Face ID یا اثر انگشت')}</span>
          <button
            type="button"
            className="ghost"
            onClick={async () => {
              const { error } = await faceSave();
              say(error || 'از این به بعد با چهره یا اثر انگشت هم وارد می‌شوی.');
            }}
          >
            {t('فعال کردن')}
          </button>
        </div>
      )}
      <div className="line">
        <span>{t('همین دستگاه')}</span>
        <button type="button" className="ghost" onClick={onOut}>
          {t('خروج از حساب')}
        </button>
      </div>
      <div className="line">
        <span>{t('همه دستگاه‌ها')}</span>
        <button type="button" className="ghost" onClick={() => leave(true).then(() => go('/'))}>
          {t('خروج از همه')}
        </button>
      </div>
    </section>
  );
}

function Score({ n, time }) {
  const { t, say } = useApp();
  const load = useLoad(() => gate.act('action_query', { mode: 'my_score' }), 'once');
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const s = load.data?.score;
  return (
    <section className="paper-card">
      <h2>{t('اعتبار تو')}</h2>
      <State from={load} />
      {s && (
        <>
          <p className="score">{s.score == null ? t('بعد از سه همکاری حساب می‌شود.') : <><b>{n(s.score)}</b> {t('از ۱۰۰')}</>}</p>
          <Facts
            rows={[
              ['حضور', n(s.attended)],
              ['محتوای کامل', n(s.completed)],
              ['به‌موقع', n(s.timely)],
              ['لغو دیرهنگام', n(s.cancelled)],
            ]}
          />
          {load.data.appeals.map((a) => (
            <p key={a.id} dir="auto">
              {a.resolution || t('اعتراضت در حال بررسی است.')} <small>{time(a.created_at)}</small>
            </p>
          ))}
          {!open && !load.data.appeals.some((a) => a.status === 'OPEN') && (
            <button type="button" className="cta quiet" onClick={() => setOpen(true)}>
              {t('اعتراض به امتیاز')}
            </button>
          )}
          {open && (
            <form
              className="why-form"
              onSubmit={async (e) => {
                e.preventDefault();
                const { error } = await gate.act('score_appeal', { body: text.trim() });
                say(error || 'اعتراضت به مدیر رسید.');
                if (!error) {
                  setOpen(false);
                  load.again();
                }
              }}
            >
              <textarea rows={3} maxLength={2000} dir="auto" aria-label={t('دلیل اعتراض')} placeholder={t('بگو کدام همکاری اشتباه حساب شده')} value={text} onChange={(e) => setText(e.target.value)} />
              <button type="submit" className="cta" disabled={text.trim().length < 10}>
                {t('فرستادن به مدیر')}
              </button>
            </form>
          )}
        </>
      )}
    </section>
  );
}

/** A short code in the page's bio shows that the page is theirs. */
function Proof({ me }) {
  const { t, say } = useApp();
  const { time } = useWords();
  const load = useLoad(() => gate.run('quality_v1', { op: 'my_proof' }), 'once');
  const p = load.data;
  const live = p?.code && (p.verified || new Date(p.expires) > new Date());
  useEffect(() => {
    if (p?.verified) check();
  }, [p?.verified]);
  if (!me.details?.instagram) return null;
  return (
    <section className="paper-card">
      <h2>{t('تأیید صفحه اینستاگرام')}</h2>
      <State from={load} />
      {p?.verified ? (
        <p className="done">{t('صفحه‌ات تأیید شده است.')}</p>
      ) : live ? (
        <>
          <p>{t('این کد را چند ساعت در بیوی صفحه‌ات بگذار تا مدیر ببیند:')}</p>
          <p className="big secret" dir="ltr">
            {p.code}
          </p>
          <p>
            {t('مهلت')}: {time(p.expires)}
          </p>
        </>
      ) : (
        <>
          <p>{t('با یک کد کوتاه نشان بده که صفحه مال خودت است.')}</p>
          <button
            type="button"
            className="cta"
            onClick={async () => {
              const { error } = await gate.run('quality_v1', { op: 'start_proof' });
              if (error) say(error);
              load.again();
            }}
          >
            {t('گرفتن کد')}
          </button>
        </>
      )}
    </section>
  );
}

/** Three steps for a new member. It leaves once they are done. */
function Start({ me }) {
  const { t, n } = useWords();
  const proof = useLoad(() => gate.run('quality_v1', { op: 'my_proof' }), 'once');
  const asked = useLoad(() => gate.act('collaborations', { filter: 'ALL' }), 'once');
  if (!proof.data && proof.busy) return null;
  const steps = [
    ['یک عکس پروفایل بگذار', me.images?.length > 0],
    ['صفحه اینستاگرامت را تأیید کن', !!proof.data?.verified],
    ['اولین آفرت را بخواه', asked.data?.total > 0],
  ];
  const did = steps.filter(([, ok]) => ok).length;
  if (did === 3) return null;
  return (
    <details className="fold">
      <summary>
        {t('سه قدم برای شروع')}
        <span className="muted">
          {n(did)} / {n(3)}
        </span>
      </summary>
      <ul className="ticks">
        {steps.map(([name, ok]) => (
          <li key={name} className={ok ? undefined : 'todo'}>
            <Icon name={ok ? 'tick' : 'dot'} size={20} />
            {t(name)}
          </li>
        ))}
      </ul>
    </details>
  );
}

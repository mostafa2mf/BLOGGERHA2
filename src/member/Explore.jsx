import { useContext, useEffect, useState } from 'react';
import { Icon, Office, Sheet, Shell, useApp } from '../lib/app.jsx';
import { Search, State, useLoad, useWords } from '../lib/kit.jsx';
import { WORK, plain } from '../parts/Visits.jsx';
import { gate } from './server.js';
import { planOf } from './words.js';

/** The first photo of a campaign, or a quiet mark when it has none. */
export function Cover({ path }) {
  const { picture } = useContext(Office);
  const [src, setSrc] = useState('');
  useEffect(() => {
    let gone = false;
    if (path) Promise.resolve(picture(path)).then((u) => !gone && setSrc(u));
    return () => {
      gone = true;
    };
  }, [path, picture]);
  return src ? <img src={src} alt="" /> : <span className="no-cover" />;
}
const useWork = () => {
  const { t, n, comma } = useWords();
  return (c) => {
    const p = planOf(c.requirements);
    const list = Object.keys(WORK).filter((k) => p[k]);
    return list.length ? list.map((k) => `${n(p[k])} ${t(WORK[k])}`).join(comma) : plain(c.requirements);
  };
};

export function Offer({ c, onOpen, asked }) {
  const { t, time, comma } = useWords();
  const work = useWork();
  return (
    <article className="offer">
      <div className="shot">
        <Cover path={c.images?.[0]} />
        {asked && <span className="stamp">{t('فرستاده شد')}</span>}
      </div>
      <h3 className="offer-name" dir="auto">
        {c.title}
      </h3>
      <p className="muted">
        {c.city}
        {comma}
        {t(c.category)}
      </p>
      <p className="when">{time(c.starts_at)}</p>
      <dl className="deal">
        <div>
          <dt>{t('می‌گیری')}</dt>
          <dd dir="auto">{c.offer}</dd>
        </div>
        <div>
          <dt>{t('می‌سازی')}</dt>
          <dd>{work(c)}</dd>
        </div>
      </dl>
      {onOpen && (
        <button type="button" className="ghost full" onClick={onOpen} aria-label={`${t('دیدن شرایط')} ${c.title}`}>
          {t(asked ? 'دیدن درخواست' : 'دیدن شرایط')}
        </button>
      )}
    </article>
  );
}

/** Conditions, whether this blogger fits, and the request itself. */
export function OfferSheet({ c, asked, onDone, onClose }) {
  const { t, n, time, comma } = useWords();
  const { say } = useApp();
  const work = useWork();
  const fit = useLoad(async () => (asked ? { data: null } : gate.act('campaign_match', { id: c.id })), c.id);
  const [busy, setBusy] = useState(false);
  const ask = async () => {
    setBusy(true);
    const { data, error } = await gate.act('invite_request', { id: c.id });
    setBusy(false);
    say(error || (data.status === 'WAITLIST' ? 'ظرفیت پر بود. به فهرست انتظار رفتی.' : 'درخواستت به مدیر رسید.'));
    if (!error) {
      onDone();
      onClose();
    }
  };
  const m = fit.data;
  return (
    <Sheet label={c.title} onClose={onClose}>
      <Cover path={c.images?.[0]} />
      <h2 dir="auto">{c.title}</h2>
      <dl>
        {[
          ['می‌گیری', c.offer],
          ['می‌سازی', work(c)],
          ['زمان', `${time(c.starts_at)} - ${time(c.ends_at)}`],
          ['جا', `${c.city}${comma}${c.address}`],
          ['حداقل فالوور', n(c.min_followers)],
          ['جای خالی', m ? n(m.remaining) : ''],
          ['شرایط', plain(c.requirements)],
          ['توضیح', c.description],
        ]
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k}>
              <dt>{t(k)}</dt>
              <dd dir="auto">{v}</dd>
            </div>
          ))}
      </dl>
      <State from={fit} />
      {m && !m.eligible && (
        <ul className="reasons">
          {m.reasons.map((r) => (
            <li key={r}>
              <Icon name="warn" size={18} />
              {t(r)}
            </li>
          ))}
        </ul>
      )}
      {asked && <p>{t('درخواستت پیش مدیر است. نتیجه را در همکاری‌ها می‌بینی.')}</p>}
      {m?.eligible && (
        <>
          <p>{t('با فرستادن درخواست، این شرایط را می‌پذیری.')}</p>
          <button type="button" className="cta dark" disabled={busy} onClick={ask}>
            {t(m.remaining ? 'فرستادن درخواست' : 'رفتن به فهرست انتظار')}
          </button>
        </>
      )}
    </Sheet>
  );
}

export default function Explore() {
  const { t, n } = useWords();
  const load = useLoad(() => gate.act('data'), 'once');
  const [text, setText] = useState('');
  const [city, setCity] = useState('');
  const [kind, setKind] = useState('');
  const [open, setOpen] = useState(null);
  const all = load.data?.campaigns || [];
  const asked = new Set((load.data?.invites || []).filter((i) => !['CANCELLED', 'REJECTED'].includes(i.status)).map((i) => i.campaign_id));
  const rows = all.filter((c) => (!city || c.city === city) && (!kind || c.category === kind) && (c.title + c.offer + c.city).includes(text.trim()));
  const pick = (label, value, set, key) => (
    <label>
      <span>{t(label)}</span>
      <select value={value} onChange={(e) => set(e.target.value)}>
        <option value="">{t('همه')}</option>
        {[...new Set(all.map((c) => c[key]))].map((x) => (
          <option key={x} value={x}>
            {t(x)}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <Shell id="Explore" sub={t('برنامه‌های هفت روز آینده')} title={load.data ? `${n(rows.length)} ${t('فرصت باز')}` : t('فرصت‌ها')}>
      <div className="filters">
        <Search label="جستجوی برنامه" value={text} onChange={setText} />
        {pick('شهر', city, setCity, 'city')}
        {pick('دسته', kind, setKind, 'category')}
      </div>
      <div className="offers">
        {rows.map((c) => (
          <Offer key={c.id} c={c} asked={asked.has(c.id)} onOpen={() => setOpen(c)} />
        ))}
      </div>
      <State from={load} empty={!rows.length && 'فعلاً فرصتی با این فیلترها نیست.'} />
      {open && <OfferSheet c={open} asked={asked.has(open.id)} onDone={load.again} onClose={() => setOpen(null)} />}
    </Shell>
  );
}

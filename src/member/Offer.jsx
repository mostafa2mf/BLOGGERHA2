import { useState } from 'react';
import { Icon, Link, Shell, useApp, useBack } from '../lib/app.jsx';
import { State, useLoad, useWords } from '../lib/kit.jsx';
import { STATUS, WORK } from '../lib/say.js';
import { gate } from './server.js';
import { Cover, Days, Fact, Fold, Ticks } from './pieces.jsx';
import { hashesIn, planOf, rulesIn, tagsIn } from './words.js';

// ---- offers kept for later, on this device
const KEPT = 'bloggerha-kept:';
const slot = (owner) => owner ? KEPT + encodeURIComponent(owner) : null;
const read = (owner) => {
  try {
    const key = slot(owner);
    const kept = key && JSON.parse(window.localStorage.getItem(key));
    return Array.isArray(kept) ? kept.filter(x => typeof x === 'string') : [];
  } catch {
    return [];
  }
};
export function useKept(owner) {
  const [state, setKept] = useState(() => ({ owner, items: read(owner) }));
  const kept = state.owner === owner ? state.items : read(owner);
  const flip = (key) => {
    const next = kept.includes(key) ? kept.filter((k) => k !== key) : [...kept, key];
    setKept({ owner, items: next });
    try {
      if (slot(owner)) window.localStorage.setItem(slot(owner), JSON.stringify(next));
    } catch {
      /* then only for this visit */
    }
  };
  return [kept, flip];
}
export const useWork = () => {
  const { t, n } = useWords();
  return (c) => {
    const p = planOf(c.requirements);
    return Object.keys(WORK)
      .filter((k) => p[k])
      .map((k) => `${n(p[k])} ${t(WORK[k])}`);
  };
};
export const stampOf = (o) => (o.mine ? (o.mine.status === 'ATTENDED' ? 'استفاده کردی' : 'درخواست دادی') : o.full ? 'پر شد' : '');

export function OfferCard({ o, kept, onKeep, onOpen }) {
  const { t, n, time, day, comma } = useWords();
  const work = useWork();
  const stamp = stampOf(o);
  return (
    <article className={stamp ? 'big-card faded' : 'big-card'}>
      <button type="button" className="open-card" onClick={onOpen} aria-label={`${t('دیدن')} ${t(o.title)}`}>
        <Cover path={o.images?.[0]} />
        <span className="shade" />
        <span className="card-words">
          {stamp && <em>{t(stamp)}</em>}
          <strong dir="auto">{t(o.title)}</strong>
          <span>
            {t(o.place)}
            {comma}
            {o.days.length > 1 ? `${n(o.days.length)} ${t('روز در این هفته')}` : time(o.days[0].starts_at)}
          </span>
          <span className="give">
            <Icon name="gift" size={18} />
            {t(o.offer)}
          </span>
          <small>{[...work(o), o.days.length > 1 && `${t('از')} ${day(o.days[0].starts_at)}`].filter(Boolean).join(comma)}</small>
        </span>
      </button>
      {onKeep && (
        <button type="button" className="keep" aria-pressed={kept} aria-label={`${t('ذخیره')} ${t(o.title)}`} onClick={onKeep}>
          <Icon name="heart" />
        </button>
      )}
    </article>
  );
}

/** The whole page of one offer, with the request always under the thumb. */
export default function OfferPage({ o, id, owed, kept, onKeep, onClose, onDone, initialDay }) {
  const { t, n, time, comma } = useWords();
  const { say } = useApp();
  const work = useWork();
  const first = o.days.find((d) => d.left) || o.days[0];
  const [day, setDay] = useState(() => o.days.some(d => d.day === initialDay) ? initialDay : first.day);
  const [busy, setBusy] = useState(false);
  const c = o.days.find((d) => d.day === day) || first;
  useBack(true, onClose);
  const fit = useLoad(async () => (o.mine ? { data: null } : gate.act('campaign_match', { id: c.id })), c.id);
  const m = fit.data;
  const ask = async () => {
    setBusy(true);
    const { data, error } = await gate.act('invite_request', { id: c.id });
    setBusy(false);
    if (error) return say(error);
    onDone();
    onClose();
    return say(data.status === 'WAITLIST' ? 'ظرفیت پر بود. به فهرست انتظار رفتی.' : 'درخواستت به مدیر رسید.');
  };
  const tags = tagsIn(c.requirements);
  const hashes = hashesIn(c.requirements);
  const copy = () =>
    navigator.clipboard?.writeText([...tags, ...hashes].join(' ')).then(
      () => say('کپی شد.'),
      () => say('کپی نشد.'),
    );
  const place = `${o.place || ''} ${c.city} ${c.address}`;
  const share = async () => {
    const text = `${o.title}، ${o.place}`;
    if (navigator.share) navigator.share({ title: o.title, text }).catch(() => {});
    else navigator.clipboard?.writeText(text).then(() => say('کپی شد.'));
  };
  const stamp = stampOf(o);
  return (
    <Shell
      id={id}
      cover={<Cover path={c.images?.[0]} />}
      sub={t(o.place)}
      title={t(o.title)}
    >
      <div className="offer-page">
        <div className="offer-tools">
          <button type="button" className="round" aria-label={t('فرستادن برای دیگران')} onClick={share}>
            <Icon name="share" />
          </button>
          <button type="button" className="round" aria-pressed={kept} aria-label={t('ذخیره')} onClick={onKeep}>
            <Icon name="heart" />
          </button>
        </div>
        {stamp && <p className="tag">{t(o.mine ? STATUS[o.mine.status] : stamp)}</p>}
        {o.days.length > 1 && (
          <section>
            <h2>{t('کدام روز می‌روی؟')}</h2>
            <Days
              days={o.days.map((d) => d.day)}
              value={day}
              onPick={(d) => d && setDay(d)}
              off={(d) => !o.days.find((x) => x.day === d).left}
              mark={(d) => <small className="seat-note">{o.days.find((x) => x.day === d).left == null ? '—' : o.days.find((x) => x.day === d).left > 0 ? `${n(o.days.find((x) => x.day === d).left)} ${t('جا')}` : t('پر')}</small>}
            />
          </section>
        )}
        <div className="owed-rule">
          <Icon name="cam" />
          <p>
            <strong>{t('عکس‌ها را بعد از هر قرار بفرست')}</strong>
            {t('اگر عکس دو قرار نرسیده باشد، درخواست تازه باز نمی‌شود.')}
          </p>
        </div>
        <dl className="fact-list">
          <Fact icon="date" name="زمان">
            {time(c.starts_at)} - {time(c.ends_at)}
          </Fact>
          <Fact icon="gift" name="می‌گیری">
            {t(c.offer)}
          </Fact>
          <Fact icon="user" name="حداقل فالوور">
            {n(c.min_followers)}
          </Fact>
        </dl>
        {c.description && (
          <Fold title="درباره این آفر">
            <p dir="auto">{c.description}</p>
          </Fold>
        )}
        <Fold title="محتوایی که می‌سازی">
          <Ticks rows={[...work(c), `${t('مهلت')}: ${n(planOf(c.requirements).days)} ${t('روز بعد از قرار')}`]} />
        </Fold>
        {rulesIn(c.requirements.split('\n\nجزئیات برنامه:')[0]).length > 0 && (
          <Fold title="شرایط">
            <Ticks rows={rulesIn(c.requirements.split('\n\nجزئیات برنامه:')[0]).map((r) => t(r))} />
          </Fold>
        )}
        {tags.length + hashes.length > 0 && (
          <section className="hash">
            <h2>{t('تگ و هشتگ')}</h2>
            <div>
              {[...tags, ...hashes].map((x) => (
                <bdi key={x}>{x}</bdi>
              ))}
              <button type="button" className="ghost" onClick={copy}>
                {t('کپی همه')}
              </button>
            </div>
          </section>
        )}
        <Fold title="نشانی">
          <p className="where">
            <span dir="auto">
              {t(c.city)}
              {comma}
              {t(c.address)}
            </span>
            <a className="round" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place)} target="_blank" rel="noreferrer" aria-label={t('باز کردن در نقشه')}>
              <Icon name="pin" />
            </a>
          </p>
        </Fold>
      </div>
      <div className="deal-bar">
        {m && !m.eligible ? (
          <ul>
            {m.reasons.map((r) => (
              <li key={r}>
                <Icon name="warn" size={18} />
                {t(r)}
              </li>
            ))}
          </ul>
        ) : (
          <p>
            {o.mine ? t('این آفر را یک بار می‌شود گرفت.') : time(c.starts_at)}
            {!o.mine && m && <small>{`${n(m.remaining)} ${t('جای خالی')}`}</small>}
          </p>
        )}
        <State from={fit} />
        {o.mine || owed >= 2 ? (
          <Link to="/blogger/invites" className="cta">
            {t(o.mine ? 'دیدن در قرارهای من' : 'فرستادن عکس‌ها')}
          </Link>
        ) : (
          <button type="button" className="cta" disabled={busy || !m?.eligible} onClick={ask}>
            {t('می‌خواهم بروم')}
          </button>
        )}
      </div>
    </Shell>
  );
}

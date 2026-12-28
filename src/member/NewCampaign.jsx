import { useEffect,useState } from 'react';
import { Shell, useApp } from '../lib/app.jsx';
import { useWords } from '../lib/kit.jsx';
import { latin } from '../public/check.js';
import { WORK } from '../lib/say.js';
import { plain } from '../parts/Visits.jsx';
import City, { OPEN } from '../parts/Cities.jsx';
import { When, span } from './Campaigns.jsx';
import { OfferCard } from './Offer.jsx';
import { Days } from './pieces.jsx';
import Photos from './Photos.jsx';
import { gate } from './server.js';
import { KINDS, LEAST, SEATS, details, daysAhead, hashesIn, planOf, tagsIn, tehranDay, tehranHour } from './words.js';

let given = null;
/** The offer opened for correction or as a pattern. */
export const draft = { set: (c) => (given = c) };

const start = (me, c) => {
  const near = daysAhead(8);
  const note = c ? plain(c.requirements) : '';
  return {
    title: c?.title || '',
    offer: c?.offer || '',
    category: c?.category || (KINDS.includes(me.details?.category) ? me.details.category : KINDS[0]),
    city: OPEN.includes(c?.city) ? c.city : OPEN[0],
    address: c?.address || me.details?.address || '',
    days: c?.id && tehranDay(c.starts_at) >= near[0] ? [tehranDay(c.starts_at)] : [],
    from: c ? tehranHour(c.starts_at) : '18:00',
    to: c ? tehranHour(c.ends_at) : '20:00',
    capacity: Math.min(SEATS, c?.capacity || SEATS),
    min_followers: String(Math.max(LEAST, c?.min_followers || 0)),
    note: note.replace(/[@#][\p{L}\p{N}_.\u200c]+/gu, '').replace(/ +/g, ' ').trim(),
    tags: tagsIn(note).join(' '),
    hashes: hashesIn(note).join(' '),
    description: c?.description || '',
    images: c?.images || [],
    work: c ? planOf(c.requirements) : { stories: 2, reels: 0, posts: 1, days: 7 },
  };
};
const num = (x) => Number(latin(x));

export default function NewCampaign({ me }) {
  const { t, n } = useWords();
  const { say, go } = useApp();
  const [old] = useState(() => given?.business_id===me.id ? given : null);
  useEffect(()=>{given=null;},[me.id]);
  const [f, setF] = useState(() => start(me, old));
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const put = (x) => setF((now) => ({ ...now, ...x }));
  const w = f.work;
  const when = (day) => span({ ...f, day });
  const bad = {
    title: f.title.trim().length < 3 && 'نام آفر را بنویس.',
    offer: f.offer.trim().length < 3 && 'هدیه را بنویس.',
    address: f.address.trim().length < 5 && 'نشانی را کامل بنویس.',
    note: f.note.trim().length < 3 && 'بنویس چه محتوایی می‌خواهی.',
    min_followers: !(num(f.min_followers) >= LEAST) && 'کمترین عدد ۱۰۰ هزار است.',
    when: (!f.days.length && 'دست‌کم یک روز انتخاب کن.') || (f.days.some((d) => new Date(when(d).starts_at) < new Date()) && 'این زمان گذشته است.'),
    work: !(w.stories + w.reels + w.posts) && 'دست‌کم یک محتوا لازم است.',
  };
  const faults = Object.values(bad).filter(Boolean).length;
  const wrong = (k) => tried && bad[k] && <em>{t(bad[k])}</em>;
  const marks = (text, sign) =>
    text
      .split(/[\s،,]+/)
      .filter(Boolean)
      .map((x) => (x.startsWith(sign) ? x : sign + x))
      .join(' ');
  const body = {
    ...(old?.id && { id: old.id }),
    title: f.title.trim(),
    offer: f.offer.trim(),
    description: f.description.trim(),
    category: f.category,
    campaign_type: 'تجربه حضوری',
    city: f.city.trim(),
    address: f.address.trim(),
    capacity: f.capacity,
    min_followers: num(f.min_followers) || 0,
    requirements: details([f.note.trim(), marks(f.tags, '@'), marks(f.hashes, '#')].filter(Boolean).join(' '), w),
    is_free: true,
    images: f.images,
  };
  const send = async (e) => {
    e.preventDefault();
    setTried(true);
    if (faults) return say('بخش‌های مشخص‌شده را کامل کن.');
    setBusy(true);
    // one offer for each day, so every day has its own two seats
    const left = [...f.days];
    for (const day of f.days) {
      const { error } = await gate.act('campaign_save', { ...body, ...when(day) });
      if (error) {
        // the days already sent are not sent again
        put({ days: left });
        setBusy(false);
        return say(error);
      }
      left.shift();
    }
    setBusy(false);
    given = null;
    go('/business/campaigns');
    return say('آفر به مدیر رسید. نتیجه همین‌جا می‌آید.');
  };
  const field = (k, label, more = {}) => (
    <label>
      <span>{t(label)}</span>
      {more.rows ? (
        <textarea id={k} dir="auto" maxLength={1500} aria-invalid={!!(tried && bad[k])} value={f[k]} onChange={(e) => put({ [k]: e.target.value })} {...more} />
      ) : (
        <input id={k} dir="auto" maxLength={200} aria-invalid={!!(tried && bad[k])} value={f[k]} onChange={(e) => put({ [k]: e.target.value })} {...more} />
      )}
      {wrong(k)}
    </label>
  );
  const count = (k, label, min, max) => (
    <div className="counter" key={k}>
      <span>{t(label)}</span>
      <button type="button" aria-label={`${t('کمتر')} ${t(label)}`} disabled={w[k] <= min} onClick={() => put({ work: { ...w, [k]: w[k] - 1 } })}>
        −
      </button>
      <b>{n(w[k])}</b>
      <button type="button" aria-label={`${t('بیشتر')} ${t(label)}`} disabled={w[k] >= max} onClick={() => put({ work: { ...w, [k]: w[k] + 1 } })}>
        +
      </button>
    </div>
  );
  return (
    <Shell id="NewCampaign" sub={t('بعد از تأیید مدیر دیده می‌شود')} title={t(old?.id ? 'اصلاح آفر' : 'آفر تازه')}>
      {old?.id && old.reason && (
        <p className="heads-up">
          <span dir="auto">{old.reason}</span>
        </p>
      )}
      <div className="build">
        <form className="form" onSubmit={send} noValidate>
          {field('title', 'نام آفر', { placeholder: t('مثلاً شام دو نفره افتتاح') })}
          {field('offer', 'هدیه برای بلاگر', { placeholder: t('مثلاً شام کامل برای دو نفر') })}
          <label>
            <span>{t('دسته')}</span>
            <select value={f.category} onChange={(e) => put({ category: e.target.value })}>
              {[...new Set([...KINDS, f.category])].map((k) => (
                <option key={k} value={k}>
                  {t(k)}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend>{t(old?.id ? 'روز' : 'چه روزهایی؟')}</legend>
            <Days days={daysAhead(15).slice(1)} many={!old?.id} value={old?.id ? f.days[0] : f.days} onPick={(d) => put({ days: old?.id ? [d || f.days[0]] : d })} />
            {wrong('when')}
          </fieldset>
          <When {...f} hoursOnly onChange={put} />
          <fieldset>
            <legend>{t('هر روز چند مهمان؟')}</legend>
            <div className="chips">
              {[1, 2].map((x) => (
                <button key={x} type="button" aria-pressed={f.capacity === x} onClick={() => put({ capacity: x })}>
                  {n(x)} {t('مهمان')}
                </button>
              ))}
            </div>
          </fieldset>
          <p className="muted">{t('هر روز حداکثر ۲ مهمان می‌آید. بلاگرها هر آفر را از یک هفته قبل می‌بینند.')}</p>
          <div className="fields">
            <div>
              <span className="label">{t('شهر')}</span>
              <City value={f.city} onPick={(city) => put({ city })} />
            </div>
            {field('min_followers', 'حداقل فالوور', { inputMode: 'numeric', dir: 'ltr' })}
          </div>
          {field('address', 'نشانی')}
          <fieldset>
            <legend>{t('چه محتوایی می‌خواهی؟')}</legend>
            {count('stories', WORK.stories, 0, 20)}
            {count('reels', WORK.reels, 0, 10)}
            {count('posts', WORK.posts, 0, 10)}
            {count('days', 'مهلت انتشار، روز', 1, 30)}
            {wrong('work')}
          </fieldset>
          {field('note', 'شرایط محتوا', { rows: 3, placeholder: t('مثلاً نام مجموعه تگ شود') })}
          {field('tags', 'حساب‌هایی که تگ شوند', { dir: 'ltr', placeholder: '@yourpage' })}
          {field('hashes', 'هشتگ‌ها، اختیاری', { placeholder: '#بلاگرها' })}
          {field('description', 'توضیح بیشتر، اختیاری', { rows: 2 })}
          <fieldset>
            <legend>{t('عکس‌ها')}</legend>
            <Photos paths={f.images} folder="campaign" onChange={(images) => put({ images })} />
          </fieldset>
          <button type="submit" className="cta" disabled={busy}>
            {t('فرستادن به مدیر')}
          </button>
        </form>
        <aside className="look" aria-label={t('پیش‌نمایش')}>
          <p className="muted">{t('بلاگر این را می‌بیند')}</p>
          <OfferCard o={{ ...body, title: f.title || t('نام آفر'), offer: f.offer || '…', place: me.details?.brand || me.name, days: (f.days.length ? f.days : [daysAhead(2)[1]]).map((d) => ({ ...when(d) })) }} />
        </aside>
      </div>
    </Shell>
  );
}

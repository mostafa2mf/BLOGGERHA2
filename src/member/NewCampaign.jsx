import { useState } from 'react';
import { Shell, useApp } from '../lib/app.jsx';
import { useWords } from '../lib/kit.jsx';
import { latin } from '../public/check.js';
import { WORK, plain } from '../parts/Visits.jsx';
import { Offer } from './Explore.jsx';
import { When, span } from './Campaigns.jsx';
import Photos from './Photos.jsx';
import { gate } from './server.js';
import { KINDS, details, daysAhead, planOf, tehranDay, tehranHour } from './words.js';

let given = null;
/** The programme opened for correction or as a pattern. */
export const draft = { set: (c) => (given = c) };

const start = (me, c) => {
  const near = daysAhead(8);
  return {
    title: c?.title || '',
    offer: c?.offer || '',
    category: c?.category || (KINDS.includes(me.details?.category) ? me.details.category : KINDS[0]),
    city: c?.city || me.details?.city || '',
    address: c?.address || me.details?.address || '',
    day: c && tehranDay(c.starts_at) >= near[0] ? tehranDay(c.starts_at) : near[5],
    from: c ? tehranHour(c.starts_at) : '18:00',
    to: c ? tehranHour(c.ends_at) : '20:00',
    capacity: String(c?.capacity || 5),
    min_followers: String(c?.min_followers ?? 5000),
    note: c ? plain(c.requirements) : '',
    description: c?.description || '',
    images: c?.images || [],
    work: c ? planOf(c.requirements) : { stories: 2, reels: 0, posts: 1, days: 7 },
  };
};
const num = (x) => Number(latin(x));

export default function NewCampaign({ me }) {
  const { t, n } = useWords();
  const { say, go } = useApp();
  const [old] = useState(given);
  const [f, setF] = useState(() => start(me, old));
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const put = (x) => setF((now) => ({ ...now, ...x }));
  const w = f.work;
  const when = span(f);
  const bad = {
    title: f.title.trim().length < 3 && 'نام برنامه را بنویس.',
    offer: f.offer.trim().length < 3 && 'هدیه را بنویس.',
    city: f.city.trim().length < 2 && 'شهر را بنویس.',
    address: f.address.trim().length < 5 && 'نشانی را کامل بنویس.',
    note: f.note.trim().length < 3 && 'بنویس چه محتوایی می‌خواهی.',
    capacity: !(num(f.capacity) >= 1 && num(f.capacity) <= 1000) && 'یک عدد از ۱ تا ۱۰۰۰ بنویس.',
    min_followers: !(num(f.min_followers) >= 0) && 'یک عدد بنویس.',
    when: new Date(when.starts_at) < new Date() && 'این زمان گذشته است.',
    work: !(w.stories + w.reels + w.posts) && 'دست‌کم یک محتوا لازم است.',
  };
  const faults = Object.values(bad).filter(Boolean).length;
  const wrong = (k) => tried && bad[k] && <em>{t(bad[k])}</em>;
  const body = {
    ...(old?.id && { id: old.id }),
    title: f.title.trim(),
    offer: f.offer.trim(),
    description: f.description.trim(),
    category: f.category,
    campaign_type: 'تجربه حضوری',
    city: f.city.trim(),
    address: f.address.trim(),
    ...when,
    capacity: num(f.capacity) || 0,
    min_followers: num(f.min_followers) || 0,
    requirements: details(f.note, w),
    is_free: true,
    images: f.images,
  };
  const send = async (e) => {
    e.preventDefault();
    setTried(true);
    if (faults) return say('بخش‌های مشخص‌شده را کامل کن.');
    setBusy(true);
    const { error } = await gate.act('campaign_save', body);
    setBusy(false);
    if (error) return say(error);
    given = null;
    go('/business/campaigns');
    return say('برنامه به مدیر رسید. نتیجه همین‌جا می‌آید.');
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
    <Shell id="NewCampaign" sub={t('بعد از تأیید مدیر دیده می‌شود')} title={t(old?.id ? 'اصلاح برنامه' : 'برنامه تازه')}>
      {old?.id && old.reason && (
        <p className="heads-up">
          <span dir="auto">{old.reason}</span>
        </p>
      )}
      <div className="build">
        <form className="form" onSubmit={send} noValidate>
          {field('title', 'نام برنامه', { placeholder: t('مثلاً شام دو نفره افتتاح') })}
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
          <When {...f} onChange={put} />
          {wrong('when')}
          <p className="muted">{t('بلاگرها هر برنامه را از هفت روز پیش از شروع می‌بینند.')}</p>
          <div className="fields">
            {field('city', 'شهر')}
            {field('capacity', 'چند بلاگر؟', { inputMode: 'numeric', dir: 'ltr' })}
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
          <Offer c={{ ...body, title: f.title || t('نام برنامه'), offer: f.offer || '…' }} />
        </aside>
      </div>
    </Shell>
  );
}

import { useState } from 'react';
import { Icon, Link, Shell, useApp } from '../lib/app.jsx';
import { State, useLoad, useWords } from '../lib/kit.jsx';
import City, { OPEN } from '../parts/Cities.jsx';
import { STATUS } from '../lib/say.js';
import { owes, useOffers } from './data.js';
import OfferPage, { OfferCard, useKept } from './Offer.jsx';
import { Cover, Days, Seats } from './pieces.jsx';
import { gate } from './server.js';
import { looking } from './Explore.jsx';
import { KIND, KINDS, SEATS, daysAhead, tehranDay } from './words.js';
import { draft } from './NewCampaign.jsx';

export const HELD = ['APPROVED', 'RECONFIRM', 'CONFIRMED'];

/** How many visits still owe their photos, as two steps that lock the door. */
function Owed({ rows }) {
  const { t, n } = useWords();
  if (!rows.length) return null;
  const shut = rows.length >= 2;
  return (
    <Link to="/blogger/invites" className={shut ? 'owed shut' : 'owed'}>
      <Icon name={shut ? 'lock' : 'cam'} size={26} />
      <span>
        <strong>{t(shut ? 'آفر بعدی قفل است' : 'عکس‌های یک قرار مانده')}</strong>
        <small>{t(shut ? 'عکس‌های یکی از دو قرار قبلی را بفرست تا باز شود.' : 'یک قرار دیگر هم می‌توانی بروی، بعد باید عکس‌ها برسد.')}</small>
      </span>
      <i role="img" aria-label={`${n(rows.length)} ${t('از')} ${n(2)}`}>
        <i className="on" />
        <i className={shut ? 'on' : undefined} />
      </i>
    </Link>
  );
}

export function BloggerHome({ me }) {
  const { t, n, time, comma } = useWords();
  const { say, go } = useApp();
  const load = useOffers();
  const [city, setCity] = useState(OPEN[0]);
  const [open, setOpen] = useState(null);
  const [kept, flip] = useKept();
  const [busy, setBusy] = useState(false);
  const x = load.data;
  const offers = x?.offers || [];
  const next = (x?.invites || [])
    .filter((v) => HELD.includes(v.status) && new Date(v.campaign.ends_at) > new Date())
    .sort((a, b) => (a.campaign.starts_at < b.campaign.starts_at ? -1 : 1))[0];
  const see = (what) => {
    looking.set(what);
    go('/blogger/explore');
  };
  const confirm = async () => {
    setBusy(true);
    const { error } = await gate.act('invite_update', { id: next.id, status: 'CONFIRMED' });
    setBusy(false);
    say(error || 'حضورت تأیید شد.');
    load.again();
  };
  if (open) return <OfferPage o={open} id="Blogger" owed={x.owed} kept={kept.includes(open.key)} onKeep={() => flip(open.key)} onClose={() => setOpen(null)} onDone={load.again} />;
  return (
    <Shell
      id="Blogger"
      cover={<Cover name="table" />}
      sub={`${t('سلام')} ${t(me.name)}`}
      title={t('این هفته مهمان کجایی؟')}
      rich={
        <>
          {t('این هفته')} <em>{t('مهمان')}</em> {t('کجایی؟')}
        </>
      }
    >
      <City value={city} onPick={setCity} />
      <div className="quick-find">
        {[
          ['date', 'چه روزی', { focus: 'day' }],
          ['heart', 'ذخیره‌ها', { kept: true }],
          ['dish', 'چه نوعی', { focus: 'kind' }],
        ].map(([icon, name, what]) => (
          <button key={name} type="button" onClick={() => see(what)}>
            <Icon name={icon} />
            {t(name)}
          </button>
        ))}
      </div>
      <State from={load} />
      {x && <Owed rows={x.invites.filter(owes)} />}
      {next && (
        <section className="next-card">
          <Cover path={next.campaign.images?.[0]} />
          <div>
            <small>{t(next.status === 'CONFIRMED' ? 'قرار بعدی‌ات' : 'منتظر تأیید تو')}</small>
            <strong dir="auto">{t(next.campaign.title)}</strong>
            <p>
              {time(next.campaign.starts_at)}
              {comma}
              {t(x.placeOf(next.campaign_id) || next.campaign.address)}
            </p>
            <div className="acts">
              {next.status !== 'CONFIRMED' && (
                <button type="button" className="cta" disabled={busy} onClick={confirm}>
                  {t('بله، می‌آیم')}
                </button>
              )}
              <Link to="/blogger/invites" className="ghost">
                {t(next.status === 'CONFIRMED' ? 'کارت ورود و جزئیات' : 'جزئیات')}
              </Link>
            </div>
          </div>
        </section>
      )}
      <section className="by-kind">
        <h2>{t('بر اساس نوع')}</h2>
        <div>
          {KINDS.map((k) => {
            const count = offers.filter((o) => o.category === k && !o.mine).length;
            return (
              <button key={k} type="button" disabled={!count} onClick={() => see({ kind: k })}>
                <Icon name={KIND[k]} size={30} />
                <span>{t(k)}</span>
                {count > 0 && <b className="badge">{n(count)}</b>}
              </button>
            );
          })}
        </div>
      </section>
      <section className="for-you">
        <div className="more-head">
          <h2>{t('برای تو')}</h2>
          <Link to="/blogger/explore" className="inline">
            {t('همه آفرها')}
          </Link>
        </div>
        <div className="slide">
          {offers.slice(0, 6).map((o) => (
            <OfferCard key={o.key} o={o} kept={kept.includes(o.key)} onKeep={() => flip(o.key)} onOpen={() => setOpen(o)} />
          ))}
        </div>
        {x && !offers.length && <p className="state">{t('فعلاً آفری نیست. هر آفر از یک هفته قبل اینجا می‌آید.')}</p>}
      </section>
    </Shell>
  );
}

/** A business's week: two guests a day at most. */
export function BusinessHome({ me }) {
  const { t, n, time, comma } = useWords();
  const load = useLoad(() => gate.act('data'), 'once');
  const days = daysAhead(7);
  const [day, setDay] = useState('');
  const x = load.data;
  const plans = x?.campaigns || [];
  const held = (x?.invites || []).filter((v) => [...HELD, 'ATTENDED'].includes(v.status));
  const of = (d) => held.filter((v) => tehranDay(v.campaign.starts_at) === d);
  const week = days.flatMap(of);
  const has = (d) => plans.some((c) => c.status === 'ACTIVE' && tehranDay(c.starts_at) === d);
  const fix = plans.filter((c) => ['CHANGES', 'REJECTED'].includes(c.status));
  const live = new Set(plans.filter((c) => c.status === 'ACTIVE' && new Date(c.ends_at) > new Date()).map((c) => c.title));
  const wait = plans.filter((c) => c.status === 'PENDING').length;
  const title = week.length ? `${n(week.length)} ${t('مهمان در این هفته')}` : t('این هفته مهمانی نداری');
  const local = (d) => time(d + 'T08:30:00Z').split(/[,،]/)[0];
  return (
    <Shell id="Business" cover={<Cover name="cafe" path={me.images?.[0]} />} sub={t(me.details?.brand || me.name)} title={title} rich={week.length ? <><em>{n(week.length)}</em> {t('مهمان در این هفته')}</> : undefined}>
      <section className="week-box">
        <Days days={days} value={day} onPick={setDay} mark={(d) => <Seats taken={of(d).length} />} off={(d) => !has(d) && !of(d).length} />
        <p className="muted">{t('هر روز حداکثر ۲ مهمان می‌آید.')}</p>
      </section>
      <State from={load} />
      <section className="guests">
        <h2>{day ? `${t('مهمان‌های')} ${local(day)}` : t('مهمان‌های هفته')}</h2>
        {(day ? [day] : days).map((d) =>
          of(d).map((v) => (
            <Link key={v.id} to="/business/campaigns" className="guest-card">
              <span className="face">
                <Cover path={v.blogger.images?.[0]} name="rose" />
              </span>
              <span>
                <strong dir="auto">{t(v.blogger.name)}</strong>
                <small>
                  {time(v.campaign.starts_at)}
                  {comma}
                  {t(v.campaign.title)}
                </small>
              </span>
              <em className={v.status === 'CONFIRMED' || v.status === 'ATTENDED' ? 'sure' : undefined}>{t(STATUS[v.status])}</em>
            </Link>
          )),
        )}
        {x && !(day ? of(day) : week).length && (
          <p className="state">{t(day && !has(day) ? 'برای این روز آفری نداری.' : 'هنوز مهمانی نیست. مدیر درخواست‌ها را بررسی می‌کند.')}</p>
        )}
        {day && of(day).length < SEATS && has(day) && (
          <p className="state">
            {n(SEATS - of(day).length)} {t('جای خالی')}
          </p>
        )}
      </section>
      {fix.map((c) => (
        <Link key={c.id} to="/business/campaigns" className="owed shut">
          <Icon name="warn" size={26} />
          <span>
            <strong dir="auto">{t(c.title)}</strong>
            <small>{c.reason}</small>
          </span>
          <Icon name="back" />
        </Link>
      ))}
      <div className="duo">
        <Link to="/business/campaigns" className="tile">
          <span className="tile-name">
            <Icon name="flag" size={20} />
            {t('آفر فعال')}
          </span>
          <strong>{n(live.size)}</strong>
        </Link>
        <Link to="/business/campaigns" className="tile pearl">
          <span className="tile-name">
            <Icon name="hist" size={20} />
            {t('در صف بررسی')}
          </span>
          <strong>{n(wait)}</strong>
        </Link>
      </div>
      <Link to="/business/campaigns/new" className="cta wide-cta" onNavigate={() => draft.set(null)}>
        {t('ساخت آفر تازه')}
      </Link>
    </Shell>
  );
}

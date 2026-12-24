import { useState } from 'react';
import { Icon, Link, Shell, useApp } from '../lib/app.jsx';
import { State, useLoad, useWords } from '../lib/kit.jsx';
import { Card, Dots, Tile } from '../office/charts.jsx';
import { STATUS } from '../parts/Visits.jsx';
import { Offer, OfferSheet } from './Explore.jsx';
import { gate } from './server.js';
import { STATE } from './words.js';

const HELD = ['APPROVED', 'RECONFIRM', 'CONFIRMED'];
const both = async () => {
  const [mine, all] = await Promise.all([gate.act('collaborations', { filter: 'OPEN' }), gate.act('data')]);
  const error = mine.error || all.error;
  return error ? { error } : { data: { rows: mine.data.rows, ...all.data } };
};
const soonest = (a, b) => (a.campaign.starts_at < b.campaign.starts_at ? -1 : 1);

export function BloggerHome({ me }) {
  const { t, n, time, comma } = useWords();
  const { say } = useApp();
  const load = useLoad(both, 'once');
  const score = useLoad(() => gate.act('action_query', { mode: 'my_score' }), 'once');
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);
  const x = load.data;
  const rows = x?.rows || [];
  const next = rows.filter((r) => HELD.includes(r.status) && new Date(r.campaign.ends_at) > new Date()).sort(soonest)[0];
  const answer = next && next.status !== 'CONFIRMED';
  const work = rows.filter((r) => r.status === 'ATTENDED' && !r.completed);
  const taken = new Set((x?.invites || []).filter((i) => !['CANCELLED', 'REJECTED'].includes(i.status)).map((i) => i.campaign_id));
  const offers = (x?.campaigns || []).filter((c) => !taken.has(c.id));
  const s = score.data?.score;
  const confirm = async () => {
    setBusy(true);
    const { error } = await gate.act('invite_update', { id: next.id, status: 'CONFIRMED' });
    setBusy(false);
    say(error || 'حضورت تأیید شد.');
    load.again();
  };
  return (
    <Shell id="Blogger" sub={`${t('سلام')} ${me.name}`} title={t(answer ? 'یک قرار منتظر تأیید توست' : next ? 'قرار بعدی‌ات قطعی است' : 'امروز برنامه‌ای نداری')}>
      <div className="board tiles-only">
        <Tile tone="pearl" icon="date" name="قرار پیش رو" value={n(rows.filter((r) => HELD.includes(r.status)).length)} />
        <Tile icon="hist" name="منتظر مدیر" value={n(rows.filter((r) => ['REQUESTED', 'WAITLIST'].includes(r.status)).length)} />
        <Tile icon="cam" name="محتوای باقی‌مانده" value={n(work.length)} />
        <Tile tone="gold" icon="tick" name="اعتبار" value={s?.score == null ? t('تازه') : n(s.score)} note={t(s?.score == null ? 'بعد از سه همکاری' : 'از ۱۰۰')}>
          {s?.score != null && <Dots part={s.score / 100} />}
        </Tile>
      </div>
      <State from={load} />
      {next && (
        <Card icon="date" title={next.campaign.title} wide>
          <p className="next-visit">
            <strong>{time(next.campaign.starts_at)}</strong>
            <span dir="auto">
              {next.campaign.city}
              {comma}
              {next.campaign.address}
            </span>
            <em>{t(STATUS[next.status])}</em>
          </p>
          <div className="acts">
            {answer && (
              <button type="button" className="cta" disabled={busy} onClick={confirm}>
                {t('بله، می‌آیم')}
              </button>
            )}
            <Link to="/blogger/invites" className="ghost">
              {t('جزئیات و تغییر')}
            </Link>
          </div>
        </Card>
      )}
      {work.length > 0 && (
        <Card icon="cam" title="محتوایی که باید برسد" wide>
          {work.map((r) => (
            <Link key={r.id} to="/blogger/invites" className="to-do">
              <span dir="auto">{r.campaign.title}</span>
              <em>
                {t('تا')} {time(r.due_at)}
              </em>
              <Icon name="back" />
            </Link>
          ))}
        </Card>
      )}
      <section className="more">
        <div className="more-head">
          <h2>{t('تازه برای تو')}</h2>
          <Link to="/blogger/explore" className="inline">
            {t('همه فرصت‌ها')}
          </Link>
        </div>
        <div className="offers">
          {offers.slice(0, 3).map((c) => (
            <Offer key={c.id} c={c} onOpen={() => setOpen(c)} />
          ))}
        </div>
        {x && !offers.length && <p className="state">{t('فعلاً فرصت تازه‌ای نیست. هر فرصت تا هفت روز پیش از برنامه اینجا می‌آید.')}</p>}
      </section>
      {open && <OfferSheet c={open} onDone={load.again} onClose={() => setOpen(null)} />}
    </Shell>
  );
}

export function BusinessHome({ me }) {
  const { t, n, time, comma } = useWords();
  const load = useLoad(both, 'once');
  const week = useLoad(() => gate.act('capacity_calendar'), 'once');
  const x = load.data;
  const rows = x?.rows || [];
  const plans = x?.campaigns || [];
  const fix = plans.filter((c) => ['CHANGES', 'REJECTED'].includes(c.status));
  const seats = (week.data || []).filter((c) => c.status === 'ACTIVE');
  const all = seats.reduce((a, c) => a + c.capacity, 0);
  const full = seats.reduce((a, c) => a + c.reserved, 0);
  const soon = rows.filter((r) => r.status === 'CONFIRMED').sort(soonest);
  return (
    <Shell id="Business" sub={me.details?.brand || me.name} title={t(fix.length ? 'یک برنامه نیاز به اصلاح دارد' : soon.length ? 'مهمان‌های قطعی پیش رو' : 'آماده برنامه تازه')}>
      <div className="board tiles-only">
        <Tile tone="pearl" icon="flag" name="برنامه فعال" value={n(plans.filter((c) => c.status === 'ACTIVE').length)} />
        <Tile icon="hist" name="در صف بررسی" value={n(plans.filter((c) => c.status === 'PENDING').length)} />
        <Tile icon="user" name="مهمان قطعی" value={n(soon.length)} />
        <Tile tone="gold" icon="date" name="صندلی پر" value={`${n(full)} / ${n(all)}`}>
          <Dots part={all ? full / all : 0} />
        </Tile>
      </div>
      <State from={load} />
      {fix.length > 0 && (
        <Card icon="warn" title="نیاز به اصلاح" wide>
          {fix.map((c) => (
            <Link key={c.id} to="/business/campaigns" className="to-do">
              <span dir="auto">
                {c.title}
                <small>{c.reason}</small>
              </span>
              <em>{t(STATE[c.status])}</em>
              <Icon name="back" />
            </Link>
          ))}
        </Card>
      )}
      <div className="two">
        <Card icon="user" title="مهمان‌های قطعی">
          {soon.slice(0, 6).map((r) => (
            <Link key={r.id} to="/business/campaigns" className="to-do">
              <span dir="auto">
                {r.blogger.name}
                <small>
                  {r.campaign.title}
                  {comma}
                  {time(r.campaign.starts_at)}
                </small>
              </span>
              <Icon name="back" />
            </Link>
          ))}
          {x && !soon.length && <p className="state">{t('هنوز مهمان قطعی نداری. مدیر درخواست‌ها را بررسی می‌کند.')}</p>}
        </Card>
        <Card icon="date" title="هفت روز آینده">
          {(week.data || []).map((c) => (
            <div key={c.id} className="to-do">
              <span dir="auto">
                {c.title}
                <small>{time(c.starts_at)}</small>
              </span>
              <em>
                {n(c.reserved)} {t('از')} {n(c.capacity)}
              </em>
            </div>
          ))}
          <State from={week} empty={!week.data?.length && 'برنامه‌ای در این هفته نیست.'} />
        </Card>
      </div>
      <Link to="/business/campaigns/new" className="cta wide-cta">
        {t('ساخت برنامه تازه')}
      </Link>
    </Shell>
  );
}

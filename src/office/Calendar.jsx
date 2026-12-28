import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon, Sheet, useApp, useWide } from '../lib/app.jsx';
import { State, useLoad, useWords } from '../lib/kit.jsx';
import { STATUS, Visit, plain } from '../parts/Visits.jsx';
import { liveAdminRoadmap } from './admin-adapter.mjs';
import { Kpi, Kpis, Panel, Pill, Wells } from './Glass.jsx';
import { takePlan } from './member-link.js';
import { act, look, run, useBoss } from './server.js';

const DAY = 86400000;
const SHIFT = 3.5 * 3600000;
const iranDay = (ms = Date.now()) => new Date(ms + SHIFT).toISOString().slice(0, 10);
const noon = (day) => new Date(day + 'T12:00:00+03:30');
const step = (day, n) => iranDay(noon(day).getTime() + n * DAY);
const local = (iso) => new Date(Date.parse(iso) + SHIFT).toISOString().slice(0, 16);
const HELD = ['APPROVED', 'RECONFIRM', 'CONFIRMED', 'ATTENDED'];
const GONE = ['CANCELLED', 'REJECTED'];
const real = liveAdminRoadmap({ act, run }, true);
const nameOf = (r) => r.details?.brand || r.name;

/** Every day of the month that holds `day`, in the reader's own calendar. */
function monthOf(day, lang) {
  const of = new Intl.DateTimeFormat(lang === 'en' ? 'en-u-ca-gregory' : 'en-u-ca-persian', { day: 'numeric', timeZone: 'Asia/Tehran' });
  const number = (d) => parseInt(of.formatToParts(noon(d)).find((p) => p.type === 'day').value, 10);
  const first = step(day, 1 - number(day));
  const days = [first];
  for (let d = step(first, 1); number(d) !== 1; d = step(d, 1)) days.push(d);
  return days;
}
/** All pages of one list. */
async function every(fetch) {
  let rows = [];
  for (let page = 0; page < 60; page += 1) {
    const { data, error } = await fetch(page);
    if (error) return { error };
    rows = [...rows, ...(data?.rows || [])];
    const more = data?.has_more ?? rows.length < Number(data?.total || 0);
    if (!more || !data?.rows?.length) break;
  }
  return { data: rows };
}

/** The month at a glance, the chosen day's visits, and the open visit beside them. */
export default function CalendarRoom({ planning, onPlanned }) {
  const { t, n, time, day: short, comma } = useWords();
  const { lang, say } = useApp();
  const { sample, me } = useBoss();
  const chief = me.role === 'ADMIN';
  const wide = useWide(1100);
  const today = iranDay();
  const [day, setDay] = useState(today);
  const [host, setHost] = useState('');
  const [open, setOpen] = useState(null);
  const [modal, setModal] = useState(null);
  const days = monthOf(day, lang);
  const from = days[0];
  const to = days.at(-1);
  const see = !sample && chief ? real.look : look;
  const work = !sample && chief ? real.act : act;
  const month = useLoad(async () => {
    // the server gives two weeks at a time
    const parts = [0, 14, 28].filter((i) => i < days.length).map((i) => [days[i], days[Math.min(i + 13, days.length - 1)]]);
    const answers = await Promise.all(parts.map(([a, b]) => every((page) => see('calendar', { from: a, to: b, page }))));
    const error = answers.find((a) => a.error)?.error;
    if (error) return { error };
    const seen = new Set();
    return { data: answers.flatMap((a) => a.data).filter((c) => !seen.has(c.id) && seen.add(c.id)) };
  }, from + to);
  const guests = useLoad(() => every((page) => act('collaborations', { filter: 'ALL', page })), 'all');
  // the calendar gives only the host's id to the main admin
  const owners = useLoad(async () => {
    const { data } = await every((page) => see('members', { role: 'BUSINESS', page }));
    return { data: Object.fromEntries((data || []).map((b) => [b.id, nameOf(b)])) };
  }, 'owners');
  const again = useCallback(() => {
    month.again();
    guests.again();
  }, [month.again, guests.again]);
  const whose = (c) => c.business_name || owners.data?.[c.business_id] || t('کسب‌وکار');
  const camps = (month.data || []).filter((c) => !host || c.business_id === host).map((c) => ({ ...c, business_name: whose(c), day: c.business_day || iranDay(Date.parse(c.starts_at)) }));
  const hosts = [...new Map((month.data || []).map((c) => [c.business_id, whose(c)])).entries()];
  const invites = guests.data || [];
  const of = (c) => invites.filter((v) => v.campaign_id === c.id && !GONE.includes(v.status));
  const taken = (d) => camps.filter((c) => c.day === d).reduce((sum, c) => sum + of(c).filter((v) => HELD.includes(v.status)).length, 0);
  // a visit of the day, or an offer that nobody has taken yet
  const rows = camps
    .filter((c) => c.day === day)
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))
    .flatMap((c) => {
      const list = of(c);
      return list.length ? list.map((v) => ({ key: v.id, c, v })) : [{ key: c.id, c }];
    });
  const cur = rows.find((r) => r.key === open) || (wide ? rows[0] : null);
  const waiting = invites.filter((v) => ['APPROVED', 'RECONFIRM'].includes(v.status)).length;
  const asked = invites.filter((v) => ['REQUESTED', 'WAITLIST'].includes(v.status)).length;
  const form = (options) => new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'fa-IR-u-ca-persian', { timeZone: 'Asia/Tehran', ...options });
  const week = lang === 'en' ? ['S', 'S', 'M', 'T', 'W', 'T', 'F'] : ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
  const lead = (noon(from).getUTCDay() + 1) % 7;
  const num = (d) => form({ day: 'numeric' }).format(noon(d));
  const move = (to_) => {
    setDay(to_);
    setOpen(null);
  };
  const plan = (item) => setModal({ kind: 'assign', ...item });
  useEffect(() => {
    if (!planning) return;
    plan(takePlan() || planning);
    onPlanned();
  }, [planning, onPlanned]);
  const movable = (c) => chief && c.status === 'ACTIVE' && Date.parse(c.starts_at) > Date.now();

  const file = cur && (
    <>
      {cur.v ? (
        <Visit key={cur.v.id} id={cur.v.id} role="ADMIN" seed={cur.v} onChange={again} />
      ) : (
        <section className="glass folder" aria-label={t('آفر باز')}>
          <h2 dir="auto">{cur.c.title}</h2>
          <Wells
            rows={[
              ['کسب‌وکار', cur.c.business_name],
              ['زمان', time(cur.c.starts_at)],
              ['ظرفیت', n(cur.c.capacity)],
              ['شهر', cur.c.city],
              ['هدیه', cur.c.offer, true],
              ['نشانی', cur.c.address, true],
              ['شرایط', plain(cur.c.requirements), true],
            ]}
          />
          <p className="state">{t(cur.c.status === 'PENDING' ? 'این آفر هنوز منتظر تأیید توست.' : 'هنوز بلاگری برای این آفر قطعی نشده.')}</p>
        </section>
      )}
      {movable(cur.c) && (
        <div className="acts og-plan">
          <button type="button" className="ghost" onClick={() => setModal({ kind: 'move', c: cur.c })}>
            <Icon name="date" size={20} />
            {t('تغییر زمان')}
          </button>
          <button type="button" className="ghost" onClick={() => plan({ campaign: cur.c.id })}>
            <Icon name="send" size={20} />
            {t('دعوت مستقیم')}
          </button>
        </div>
      )}
    </>
  );

  return (
    <>
      <Kpis>
        <Kpi main icon="date" label="برنامه امروز" value={`${n(day === today || days.includes(today) ? taken(today) : 0)} ${t('همکاری')}`} note={short(new Date())} onPick={() => move(today)} />
        <Kpi icon="users" label="دعوت در انتظار" value={`${n(waiting)} ${t('عضو')}`} note={`${n(asked)} ${t('درخواست منتظر پاسخ تو')}`} />
        <Kpi icon="pin" label="ظرفیت" value={t('۲ نفر در روز')} note={t('برای هر کسب‌وکار، پیش از رزرو کنترل می‌شود')} />
      </Kpis>
      <div className="og-two">
        <Panel
          title={`${form({ month: 'long' }).format(noon(day))} ${form({ year: 'numeric' }).formatToParts(noon(day)).find((p) => p.type === 'year').value}`}
          tag={
            <div className="og-turn">
              <button type="button" className="round" aria-label={t('ماه قبل')} onClick={() => move(step(from, -1))}>
                <Icon name="back" size={20} />
              </button>
              <button type="button" className="ghost" onClick={() => move(today)}>
                {t('امروز')}
              </button>
              <button type="button" className="round" aria-label={t('ماه بعد')} onClick={() => move(step(to, 1))}>
                <Icon name="go" size={20} />
              </button>
            </div>
          }
        >
          {hosts.length > 1 && (
            <label className="pick-one">
              <span className="only-heard">{t('کسب‌وکار')}</span>
              <select value={host} onChange={(e) => (setHost(e.target.value), setOpen(null))}>
                <option value="">{t('همه کسب‌وکارها')}</option>
                {hosts.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="og-month" aria-busy={month.busy}>
            {week.map((w, i) => (
              <small key={i} aria-hidden="true">
                {w}
              </small>
            ))}
            {days.map((d, i) => {
              const offers = camps.filter((c) => c.day === d).length;
              const full = taken(d);
              return (
                <button key={d} type="button" data-day={d} style={i ? undefined : { gridColumnStart: lead + 1 }} className={d === today ? 'today' : undefined} aria-pressed={d === day} aria-label={`${form({ weekday: 'long', day: 'numeric', month: 'long' }).format(noon(d))}${comma}${full ? `${n(full)} ${t('قرار')}` : offers ? `${n(offers)} ${t('آفر')}` : t('قرار ندارد')}`} onClick={() => move(d)}>
                  <b>{num(d)}</b>
                  {(full > 0 || offers > 0) && (
                    <span className={full ? 'full' : undefined}>
                      <i />
                      {n(full || offers)} <u>{t(full ? 'قرار' : 'آفر')}</u>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <State from={month} />
          <header>
            <h2>{t('برنامه روز انتخاب‌شده')}</h2>
            <Pill tone="blue">{short(noon(day))}</Pill>
          </header>
          <div className="og-rows">
            {rows.map((r) => (
              <button key={r.key} type="button" className="case" aria-pressed={r === cur} onClick={() => setOpen(r.key)}>
                <i className="og-letter">{[...(r.c.business_name || r.c.title)][0]}</i>
                <span>
                  <strong dir="auto">
                    {r.c.business_name}
                    {r.v && ` × ${r.v.blogger?.name}`}
                  </strong>
                  <small>
                    {time(r.c.starts_at).split(/[،,] ?/).pop()}
                    {comma}
                    {r.c.title}
                  </small>
                </span>
                <Pill tone={!r.v ? 'blue' : ['CONFIRMED', 'ATTENDED'].includes(r.v.status) ? 'green' : 'gold'}>{t(r.v ? STATUS[r.v.status] : r.c.status === 'PENDING' ? 'منتظر مدیر' : 'جای خالی')}</Pill>
                <Icon name="go" size={18} />
              </button>
            ))}
            {!month.busy && !rows.length && <p className="state">{t('برای این روز قراری نیست.')}</p>}
          </div>
        </Panel>
        {wide ? (
          <Panel title={t('پرونده همکاری')} className="og-file" tag={cur && <Pill tone="blue">{t('جزئیات')}</Pill>}>
            {file || (
              <div className="og-empty">
                <i className="og-ico">
                  <Icon name="date" size={26} />
                </i>
                <span>{t('روزی را انتخاب کن که قرار دارد.')}</span>
              </div>
            )}
          </Panel>
        ) : (
          cur &&
          !modal && (
            <Sheet label={t('پرونده همکاری')} onClose={() => setOpen(null)}>
              <h2>{t('پرونده همکاری')}</h2>
              {file}
            </Sheet>
          )
        )}
      </div>
      {modal && (
        <Planner
          modal={modal}
          work={work}
          onClose={() => setModal(null)}
          onDone={(words, where) => {
            setModal(null);
            say(words);
            if (where) move(where);
            again();
          }}
          chief={chief}
          see={see}
        />
      )}
    </>
  );
}

/** Gives a blogger an appointment, or moves an offer to another time. */
function Planner({ modal, see, work, chief, onClose, onDone }) {
  const { t, n, time, comma } = useWords();
  const assign = modal.kind === 'assign';
  const c = modal.c;
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [f, setF] = useState(assign ? { campaign: modal.campaign || '', blogger: modal.blogger || '' } : { start: local(c.starts_at), end: local(c.ends_at), reason: '' });
  const put = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const x = useLoad(async () => {
    if (!assign) return { data: null };
    const [offers, people, hosts] = await Promise.all([
      every((page) => see('calendar', { from: iranDay(), to: iranDay(Date.now() + 7 * DAY), page })),
      every((page) => see('members', { role: 'BLOGGER', status: 'ACTIVE', page })),
      every((page) => see('members', { role: 'BUSINESS', page })),
    ]);
    if (offers.error || people.error) return { error: offers.error || people.error };
    const open = offers.data.filter((o) => o.status === 'ACTIVE' && Date.parse(o.starts_at) > Date.now() && Number(o.remaining ?? o.capacity - o.reserved) > 0);
    const brand = Object.fromEntries((hosts.data || []).map((h) => [h.id, nameOf(h)]));
    return { data: { offers: open.map((o) => ({ ...o, business_name: o.business_name || brand[o.business_id] })), people: people.data } };
  }, 'plan');
  const offers = x.data?.offers || [];
  const campaign = offers.some((o) => o.id === f.campaign) ? f.campaign : offers[0]?.id || '';
  const send = async (e) => {
    e.preventDefault();
    if (lock.current) return;
    let action = 'schedule_assign_v1';
    let payload = { campaign_id: campaign, blogger_id: f.blogger };
    if (assign) {
      if (!campaign || !x.data.people.some((p) => p.id === f.blogger)) return setError('آفر و بلاگر معتبر را انتخاب کن.');
    } else {
      const start = new Date(f.start + ':00+03:30');
      const end = new Date(f.end + ':00+03:30');
      if (!Number.isFinite(+start) || !Number.isFinite(+end) || +start <= Date.now() || +end <= +start || f.reason.trim().length < 3) return setError('زمان تازه و دلیل معتبر لازم است.');
      action = 'schedule_change_v1';
      payload = { campaign_id: c.id, expected_starts_at: c.starts_at, expected_ends_at: c.ends_at, starts_at: start.toISOString(), ends_at: end.toISOString(), reason: f.reason.trim() };
    }
    lock.current = true;
    setBusy(true);
    setError('');
    const answer = await work(action, payload).catch(() => ({ error: 'عملیات انجام نشد.' }));
    lock.current = false;
    setBusy(false);
    if (answer.error || answer.data?.ok !== true) return setError(answer.error || 'عملیات تأیید نشد.');
    const at = assign ? offers.find((o) => o.id === campaign).starts_at : payload.starts_at;
    return onDone(assign ? 'قرار اختصاص یافت؛ منتظر تأیید بلاگر است.' : 'زمان تازه ثبت شد؛ مهمان‌های قبلی دوباره تأیید می‌کنند.', iranDay(Date.parse(at)));
  };
  const title = assign ? 'ایجاد قرار' : 'تغییر زمان آفر';
  return (
    <Sheet label={t(title)} onClose={() => !lock.current && onClose()}>
      <h2>{t(title)}</h2>
      {!chief ? (
        <p className="state">{t('این کار فقط با مدیر اصلی است.')}</p>
      ) : assign && !x.data ? (
        <State from={x} />
      ) : assign && !offers.length ? (
        <p className="state">{t('آفر فعالی با جای خالی در هفت روز آینده نیست. اول باید کسب‌وکار آفر بسازد و تو تأییدش کنی.')}</p>
      ) : (
        <form className="rd-form" onSubmit={send}>
          {assign ? (
            <>
              <label>
                {t('آفر')}
                <select value={campaign} onChange={put('campaign')}>
                  {offers.map((o) => (
                    <option key={o.id} value={o.id}>
                      {[o.business_name, o.title, time(o.starts_at)].filter(Boolean).join(comma)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t('بلاگر')}
                <select value={f.blogger} onChange={put('blogger')} required>
                  <option value="">{t('انتخاب بلاگر')}</option>
                  {x.data.people.map((p) => (
                    <option key={p.id} value={p.id}>
                      {nameOf(p)}
                      {p.details?.followers ? comma + n(p.details.followers) : ''}
                    </option>
                  ))}
                </select>
              </label>
              <small>{t('شرایط و ظرفیت موقع ثبت دوباره بررسی می‌شود و بلاگر باید حضورش را تأیید کند.')}</small>
            </>
          ) : (
            <>
              <strong dir="auto">{c.title}</strong>
              <small>{t('زمان کل آفر عوض می‌شود و همه مهمان‌ها دوباره باید تأیید کنند.')}</small>
              <label>
                {t('شروع تازه')}
                <input type="datetime-local" value={f.start} onChange={put('start')} required />
              </label>
              <label>
                {t('پایان تازه')}
                <input type="datetime-local" value={f.end} onChange={put('end')} required />
              </label>
              <label>
                {t('دلیل تغییر')}
                <textarea value={f.reason} rows={2} onChange={put('reason')} minLength={3} required dir="auto" />
              </label>
            </>
          )}
          {error && (
            <p role="alert" className="rd-error">
              {t(error)}
            </p>
          )}
          <button className="cta" type="submit" disabled={busy}>
            {t(busy ? 'کمی صبر کن' : assign ? 'ثبت قرار' : 'ثبت تغییر')}
          </button>
        </form>
      )}
    </Sheet>
  );
}

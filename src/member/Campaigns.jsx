import { useState } from 'react';
import { Icon, Link, Shell, Split, useApp, useBack } from '../lib/app.jsx';
import { Chips, Facts, Row, Shots, State, useLoad, useWords } from '../lib/kit.jsx';
import { STATUS, WORK } from '../lib/say.js';
import Export from '../parts/Export.jsx';
import Scan from '../parts/Scan.jsx';
import Visits, { plain } from '../parts/Visits.jsx';
import { gate } from './server.js';
import { HOURS, STATE, daysAhead, details, planOf, tehranDay, tehranHour, tehranIso } from './words.js';
import { draft } from './NewCampaign.jsx';

/** A business's own programmes and their guests. */
export default function Campaigns({ me }) {
  const { t, time } = useWords();
  const [part, setPart] = useState('plans');
  const [open, setOpen] = useState(null);
  const load = useLoad(() => gate.act('data'), 'once');
  const rows = load.data?.campaigns || [];
  const cur = rows.find((r) => r.id === open) || rows[0];
  const { say } = useApp();
  const [scan, setScan] = useState(false);
  const [turn, setTurn] = useState(0);
  const guests = (load.data?.invites || []).filter((v) => ['CONFIRMED', 'ATTENDED'].includes(v.status));
  return (
    <Shell id="Campaigns" sub={t(me.details?.brand || me.name)} title={t('آفرها و مهمان‌ها')}>
      <Chips
        label="بخش"
        options={[
          ['plans', 'آفرها'],
          ['guests', 'مهمان‌ها'],
        ]}
        value={part}
        onPick={setPart}
      />
      <div className="under">
        {part === 'guests' ? (
          <>
            <div className="ways">
              <button type="button" className="cta" disabled={!guests.length} onClick={() => setScan(true)}>
                <Icon name="qr" />
                {t('ثبت ورود مهمان')}
              </button>
              {guests.length > 0 && (
                <Export
                  name="guests"
                  sheets={[
                    {
                      name: 'مهمان‌ها',
                      rows: [['نام', 'آفر', 'زمان', 'وضعیت'], ...guests.map((v) => [v.blogger.name, v.campaign.title, time(v.campaign.starts_at), STATUS[v.status]])],
                    },
                  ]}
                />
              )}
            </div>
            <Visits key={turn} role={me.role} />
            {scan && (
              <Scan
                guests={guests.map((v) => ({ id: v.id, name: v.blogger.name, status: v.status }))}
                onClose={() => setScan(false)}
                onGuest={async (g) => {
                  const { error } = await gate.act('invite_update', { id: g.id, status: 'ATTENDED' });
                  if (error) return error;
                  say('ورود ثبت شد.');
                  load.again();
                  setTurn(turn + 1);
                  return '';
                }}
              />
            )}
          </>
        ) : (
          <Split back="همه آفرها">
            <section className="card" aria-label={t('آفرها')}>
              {rows.map((c) => (
                <Row key={c.id} on={c === cur} onOpen={() => setOpen(c.id)} name={t(c.title)} line={time(c.starts_at)} tag={t(STATE[c.status])} late={['CHANGES', 'REJECTED'].includes(c.status)} />
              ))}
              <State from={load} empty={!rows.length && 'هنوز آفری نساخته‌ای.'} />
              <Link to="/business/campaigns/new" className="cta wide-cta" onNavigate={() => draft.set(null)}>
                {t('ساخت آفر تازه')}
              </Link>
            </section>
            {cur && <Plan key={cur.id} c={cur} />}
          </Split>
        )}
      </div>
    </Shell>
  );
}

function Plan({ c }) {
  const { t, n, time, comma } = useWords();
  const { say } = useApp();
  const report = useLoad(() => gate.act('action_query', { mode: 'campaign_report', id: c.id }), c.id);
  const [edit, setEdit] = useState(false);
  useBack(edit, () => setEdit(false));
  const w = planOf(c.requirements);
  const k = report.data?.counts;
  return (
    <section className="glass folder" aria-label={t('آفر باز')}>
      <p className="kind">{t(STATE[c.status])}</p>
      <h2 dir="auto">{t(c.title)}</h2>
      {c.reason && ['CHANGES', 'REJECTED', 'INACTIVE'].includes(c.status) && (
        <p className="bad" dir="auto">
          {c.reason}
        </p>
      )}
      {k && c.status !== 'PENDING' && (
        <dl className="tiles small-tiles">
          {[
            ['درخواست', k.invited],
            ['جای پر', report.data.reserved],
            ['حضور', k.attended],
            ['کامل', k.completed],
          ].map(([name, v]) => (
            <div key={name}>
              <dt>{t(name)}</dt>
              <dd>{n(v)}</dd>
            </div>
          ))}
        </dl>
      )}
      <Facts
        rows={[
          ['زمان', `${time(c.starts_at)} - ${time(c.ends_at)}`],
          ['نشانی', `${c.city}${comma}${c.address}`],
          ['هدیه', c.offer],
          ['شرایط', plain(c.requirements)],
          ['محتوا', Object.keys(WORK).filter((x) => w[x]).map((x) => `${n(w[x])} ${t(WORK[x])}`).join(comma)],
          ['ظرفیت', n(c.capacity)],
          ['حداقل فالوور', n(c.min_followers)],
          ['توضیح', c.description],
        ]}
      />
      <Shots paths={c.images} />
      {!edit && (
        <div className="acts">
          {['CHANGES', 'REJECTED', 'INACTIVE'].includes(c.status) && (
            <Link to="/business/campaigns/new" className="cta" onNavigate={() => draft.set(c)}>
              {t('اصلاح و فرستادن دوباره')}
            </Link>
          )}
          {c.status === 'ACTIVE' && new Date(c.starts_at) > new Date() && (
            <button type="button" className="ghost" onClick={() => setEdit(true)}>
              {t('درخواست تغییر زمان یا شرایط')}
            </button>
          )}
          <Link to="/business/campaigns/new" className="ghost" onNavigate={() => draft.set({ ...c, id: undefined, images: [] })}>
            {t('ساخت مشابه')}
          </Link>
        </div>
      )}
      {edit && (
        <Change
          c={c}
          w={w}
          onClose={() => setEdit(false)}
          onSend={async (p) => {
            const { error } = await gate.act('campaign_change_request', { id: c.id, ...p });
            say(error || 'درخواست تغییر به مدیر رسید.');
            if (!error) setEdit(false);
          }}
        />
      )}
    </section>
  );
}

export function When({ day, from, to, hoursOnly, onChange }) {
  const { t, lang } = useApp();
  const days = hoursOnly ? [] : [...new Set([...daysAhead(60), day])].sort();
  const name = new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR-u-ca-persian' : 'en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
  const hour = (label, key, value) => (
    <label>
      <span>{t(label)}</span>
      <select value={value} onChange={(e) => onChange({ [key]: e.target.value })}>
        {HOURS.map((h) => (
          <option key={h} value={h}>
            {lang === 'fa' ? h.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]) : h}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="fields">
      {!hoursOnly && <label>
        <span>{t('روز')}</span>
        <select value={day} onChange={(e) => onChange({ day: e.target.value })}>
          {days.map((d) => (
            <option key={d} value={d}>
              {name.format(new Date(d + 'T12:00:00Z'))}
            </option>
          ))}
        </select>
      </label>}
      {hour('از ساعت', 'from', from)}
      {hour('تا ساعت', 'to', to)}
    </div>
  );
}
/** An end hour before the start means after midnight. */
export const span = (f) => {
  const starts_at = tehranIso(f.day, f.from);
  let end = tehranIso(f.day, f.to);
  if (end <= starts_at) end = new Date(+new Date(end) + 86400000).toISOString();
  return { starts_at, ends_at: end };
};

function Change({ c, w, onSend, onClose }) {
  const { t } = useApp();
  const [f, setF] = useState({ day: tehranDay(c.starts_at), from: tehranHour(c.starts_at), to: tehranHour(c.ends_at), address: c.address, note: plain(c.requirements), reason: '' });
  const [busy, setBusy] = useState(false);
  const put = (x) => setF((old) => ({ ...old, ...x }));
  return (
    <form
      className="why-form form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        await onSend({ ...span(f), address: f.address.trim(), requirements: details(f.note, w), reason: f.reason.trim() });
        setBusy(false);
      }}
    >
      <h3>{t('تغییر زمان یا شرایط')}</h3>
      <p className="muted">{t('بعد از تأیید مدیر، بلاگرهای پذیرفته‌شده دوباره تأیید می‌کنند.')}</p>
      <When {...f} onChange={put} />
      {[
        ['address', 'نشانی'],
        ['note', 'شرایط'],
        ['reason', 'دلیل تغییر'],
      ].map(([k, name]) => (
        <label key={k}>
          <span>{t(name)}</span>
          <textarea rows={2} maxLength={1000} dir="auto" value={f[k]} onChange={(e) => put({ [k]: e.target.value })} />
        </label>
      ))}
      <div className="acts">
        <button type="submit" className="cta" disabled={busy || f.address.trim().length < 5 || f.note.trim().length < 3 || f.reason.trim().length < 3}>
          {t('فرستادن به مدیر')}
        </button>
        <button type="button" className="ghost" onClick={onClose}>
          {t('برگشت')}
        </button>
      </div>
    </form>
  );
}

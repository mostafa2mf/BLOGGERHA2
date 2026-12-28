import { useCallback, useEffect, useState } from 'react';
import { Icon, useApp } from '../lib/app.jsx';
import CalendarRoom from './Calendar.jsx';
import { Shell } from './Glass.jsx';
import { takePlan } from './member-link.js';
import { Chips, Facts, Reason, State, useLoad, useWords } from './kit.jsx';
import List, { Case, plain } from '../parts/Visits.jsx';
import { act, run, useBoss } from './server.js';
import MatchingPanel, { MatchingAllowed } from './MatchingPanel.jsx';

/** Collaborations and everything between a blogger and a business that needs the office. */
export default function Visits() {
  const { t, n } = useWords();
  const [part, setPart] = useState('month');
  const [planning, setPlanning] = useState(takePlan);
  const planned = useCallback(() => setPlanning(null), []);
  const matching = MatchingAllowed(useBoss());
  const { lang } = useApp();
  const more = useLoad(extras, part);
  const { again } = more;
  useEffect(() => {
    const timer = setInterval(() => !document.hidden && again(), 30000);
    return () => clearInterval(timer);
  }, [again]);
  const x = more.data;
  const todo = x ? x.records.length + x.proofs.length + x.appeals.length : 0;
  return (
    <Shell
      id="Visits"
      sub={t('انتخاب روز، دعوت مستقیم، تغییر زمان و گزارش نهایی')}
      title={t('همکاری‌ها و رزروها')}
      action={
        <button
          type="button"
          className="cta"
          onClick={() => {
            setPart('month');
            setPlanning({});
          }}
        >
          <Icon name="plus" />
          {t('ایجاد قرار')}
        </button>
      }
    >
      <Chips
        label="بخش"
        options={[
          ['month', 'تقویم'],
          ['list', 'فهرست'],
          ['ops', `${t('پرونده و اعتراض')}${todo ? ' ' + n(todo) : ''}`],
          ...(matching ? [['matching', lang === 'en' ? 'Suggested bloggers' : 'تطبیق بلاگرها']] : []),
        ]}
        value={part === 'matching' && !matching ? 'month' : part}
        onPick={setPart}
      />
      <div className="under">{part === 'matching' && matching ? <MatchingPanel /> : part === 'ops' ? <Ops x={x} more={more} /> : part === 'list' ? <List role="ADMIN" /> : <CalendarRoom planning={planning} onPlanned={planned} />}</div>
    </Shell>
  );
}

async function extras() {
  const [ops, proofs, appeals] = await Promise.all([act('operation_data'), run('quality_v1', { op: 'proofs' }), act('action_query', { mode: 'appeals' })]);
  const error = ops.error || proofs.error || appeals.error;
  if (error) return { error };
  return { data: { records: ops.data.records, proofs: proofs.data || [], appeals: appeals.data.rows } };
}

function Ops({ x, more }) {
  const { t, time, comma } = useWords();
  const { say } = useApp();
  const [busy, setBusy] = useState(false);
  const [no, setNo] = useState(null);
  const done = async (answer, words) => {
    setBusy(true);
    const { error } = await answer;
    setBusy(false);
    say(error || words);
    if (!error) {
      setNo(null);
      more.again();
    }
    return error || '';
  };
  if (!x) return <State from={more} />;
  const of = (kind) => x.records.filter((r) => r.kind === kind);
  return (
    <div className="ops">
      {of('CASE').map((r) => (
        <section key={r.id} className="card">
          <p className="kind">
            {r.campaign_title}
            {comma}
            {r.owner_name}
          </p>
          <Case x={r} admin busy={busy} go={(action, payload, words) => done(act(action, payload), words)} />
        </section>
      ))}
      {of('CHANGE').map((r) => (
        <section key={r.id} className="card">
          <h2>{t('تغییر شرایط برنامه')}</h2>
          <Facts
            rows={[
              ['برنامه', r.campaign_title],
              ['شروع', time(r.data.proposal.starts_at), time(r.data.before.starts_at)],
              ['پایان', time(r.data.proposal.ends_at), time(r.data.before.ends_at)],
              ['نشانی', r.data.proposal.address, r.data.before.address],
              ['شرایط', plain(r.data.proposal.requirements), plain(r.data.before.requirements)],
              ['دلیل', r.data.reason],
            ]}
          />
          {no === r.id ? (
            <Reason
              title="دلیل رد چیست؟"
              quick={['به زمان برنامه نزدیک است', 'بلاگرها قطعی شده‌اند']}
              danger
              action="رد کردن"
              onSend={(reason) => done(act('campaign_change_decide', { id: r.id, status: 'REJECTED', reason }), 'رد شد.')}
              onClose={() => setNo(null)}
            />
          ) : (
            <div className="acts">
              <button type="button" className="cta" disabled={busy} onClick={() => done(act('campaign_change_decide', { id: r.id, status: 'APPROVED' }), 'شرایط تازه ثبت شد و بلاگرها دوباره تأیید می‌کنند.')}>
                {t('تأیید')}
              </button>
              <button type="button" className="ghost no" onClick={() => setNo(r.id)}>
                {t('رد')}
              </button>
            </div>
          )}
        </section>
      ))}
      {x.proofs.map((p) => (
        <section key={p.member} className="card">
          <h2>{t('تأیید مالکیت اینستاگرام')}</h2>
          <Facts
            rows={[
              ['بلاگر', p.name],
              ['کد در بیو', p.code],
              ['مهلت', time(p.expires)],
            ]}
          />
          <div className="acts">
            <a className="ghost out" href={p.url} target="_blank" rel="noreferrer">
              {t('دیدن صفحه اینستاگرام')}
            </a>
            <button type="button" className="cta" disabled={busy} onClick={() => done(run('quality_v1', { op: 'verify_proof', args: { id: p.member, code: p.code } }), 'صفحه تأیید شد.')}>
              {t('کد را دیدم، تأیید')}
            </button>
          </div>
        </section>
      ))}
      {x.appeals.map((a) => (
        <Appeal key={a.id} a={a} busy={busy} onSend={(payload) => done(act('score_resolve', { id: a.id, ...payload }), 'نتیجه ثبت شد.')} />
      ))}
      {of('SECURITY').map((r) => (
        <section key={r.id} className="card">
          <h2>{t('فرم نامعتبر پشت سر هم')}</h2>
          <p>
            {r.owner_name}
            {comma}
            {time(r.created_at)}
          </p>
          <button type="button" className="ghost" disabled={busy} onClick={() => done(act('security_resolve', { id: r.id }), 'محدودیت برداشته شد.')}>
            {t('برداشتن محدودیت')}
          </button>
        </section>
      ))}
      <State from={more} empty={!x.records.length && !x.proofs.length && !x.appeals.length && 'پرونده یا اعتراض بازی نیست.'} />
    </div>
  );
}

function Appeal({ a, busy, onSend }) {
  const { t } = useApp();
  const [text, setText] = useState('');
  const [skip, setSkip] = useState('');
  return (
    <section className="card">
      <h2>{t('اعتراض به امتیاز')}</h2>
      <p className="kind">{a.name}</p>
      <p dir="auto">{a.body}</p>
      <form
        className="why-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSend({ reason: text.trim(), ...(skip && { exclude_invite_id: skip }) });
        }}
      >
        {a.collaborations.length > 0 && (
          <label className="pick-one">
            <span>{t('کدام همکاری در امتیاز حساب نشود؟')}</span>
            <select value={skip} onChange={(e) => setSkip(e.target.value)}>
              <option value="">{t('هیچ‌کدام')}</option>
              {a.collaborations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
        )}
        <textarea rows={2} maxLength={2000} dir="auto" aria-label={t('نتیجه بررسی')} placeholder={t('نتیجه بررسی را بنویس. بلاگر همین را می‌بیند.')} value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit" className="cta" disabled={busy || text.trim().length < 10}>
          {t('ثبت نتیجه')}
        </button>
      </form>
    </section>
  );
}

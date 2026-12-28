import { useEffect, useState } from 'react';
import { Icon, Split, useApp, useBack } from '../lib/app.jsx';
import Export from '../parts/Export.jsx';
import { Kpi, Kpis, Panel, Pill, Shell, Wells } from './Glass.jsx';
import { SIGN, actionName } from './actions.js';
import { openMember } from './member-link.js';
import { Chips, Pages, Reason, Search, State, useCalmText, useLoad, useWords } from './kit.jsx';
import { act, look } from './server.js';

const KIND = [
  ['', 'همه'],
  ['USER', 'اعضا'],
  ['CAMPAIGN', 'آفرها'],
  ['INVITE', 'همکاری‌ها'],
  ['REVIEW', 'ریویوها'],
];
const back = (d) => new Date(Date.now() - d * 86400000).toISOString().slice(0, 10);

export default function Past() {
  const { t, n, time, day, comma } = useWords();
  const { say, go } = useApp();
  const [open, setOpen] = useState(null);
  const [days, setDays] = useState(30);
  const [text, setText] = useState('');
  const [page, setPage] = useState(0);
  const [bring, setBring] = useState(null);
  const [kind, setKind] = useState('');
  const typed = useCalmText(text);
  const search = typed || kind;
  const log = useLoad(() => look('history', { from: back(days), to: back(-1), search, page }), [days, search, page].join());
  const bin = useLoad(() => look('trash'), 'once');
  useEffect(() => setPage(0), [days, search]);
  useBack(!!bring, () => setBring(null));
  const restore = async (reason) => {
    const { error } = await act('adm_restore', { id: bring.id, reason });
    say(error || 'برگشت. تا فعالش نکنی، بسته می‌ماند.');
    if (error) return;
    setBring(null);
    bin.again();
    log.again();
  };
  const name = (a) => t(actionName(a));
  const rows = log.data?.rows || [];
  const cur = rows.find((r) => r.id === open) || rows[0];
  const person = cur && /USER|STATUS|PROFILE|REGISTR|MEMBER|NOTE/.test(cur.action) && cur.target_id;
  return (
    <Shell
      id="History"
      sub={t('مسیر تصمیم‌ها، دلیل‌ها و موردهای حذف‌شده')}
      title={t('تاریخچه و آرشیو')}
      action={
        rows.length > 0 && (
          <Export
            name="log"
            sheets={[{ name: 'تاریخچه', rows: [['زمان', 'کار', 'چه کسی', 'دلیل'], ...rows.map((r) => [time(r.created_at), actionName(r.action), r.actor_name || 'سیستم', r.reason || ''])] }]}
          />
        )
      }
    >
      <Kpis>
        <Kpi main icon="hist" label="آخرین رویداد" value={rows[0] && !page ? time(rows[0].created_at) : '…'} note={rows[0] && !page ? name(rows[0].action) : ''} />
        <Kpi icon="grid" label="رویداد در این صفحه" value={`${n(rows.length)}${log.data?.has_more ? '+' : ''} ${t('ثبت')}`} note={`${n(days)} ${t('روز گذشته')}`} />
        <Kpi icon="alert" label="سطل بازیابی" value={bin.data ? `${n(bin.data.rows.length)} ${t('مورد')}` : '…'} note={t('قابل برگرداندن')} onPick={() => document.getElementById('bin')?.scrollIntoView({ behavior: 'smooth' })} />
      </Kpis>
      <div className="tools-row">
        <Search label="جستجوی نام همکار" value={text} onChange={setText} />
        <Chips
          label="نوع"
          options={KIND}
          value={text ? '' : kind}
          onPick={(k) => {
            setText('');
            setKind(k);
          }}
        />
        <Chips
          label="بازه"
          options={[
            [7, '۷ روز'],
            [30, '۳۰ روز'],
            [90, '۹۰ روز'],
          ]}
          value={days}
          onPick={setDays}
        />
      </div>
      <Split back="همه رویدادها">
        <section className="card" aria-label={t('رویدادهای ثبت‌شده')}>
          <div className="og-rows">
            {rows.map((r, i, all) => (
              <div key={r.id} className="log">
                {(!i || day(all[i - 1].created_at) !== day(r.created_at)) && <h3>{day(r.created_at)}</h3>}
                <button type="button" className="case" aria-pressed={r === cur} onClick={() => setOpen(r.id)}>
                  <i className="og-ico">
                    <Icon name={SIGN.find(([like]) => like.test(r.action))?.[1] || 'hist'} size={20} />
                  </i>
                  <span>
                    <strong>{name(r.action)}</strong>
                    <small dir="auto">{[r.actor_name || t('سیستم'), r.reason].filter(Boolean).join(comma)}</small>
                  </span>
                  <small>{time(r.created_at).split(/[،,] ?/).pop()}</small>
                  <Icon name="go" size={18} />
                </button>
              </div>
            ))}
          </div>
          <State from={log} empty={!rows.length && 'در این بازه چیزی ثبت نشده.'} />
          <Pages page={page} more={log.data?.has_more} onGo={setPage} />
        </section>
        {cur && (
          <section className="glass folder" aria-label={t('جزئیات رویداد')}>
            <header className="og-line">
              <h2>{t('جزئیات رویداد')}</h2>
              <Pill tone="blue">{t('فقط مشاهده')}</Pill>
            </header>
            <Wells
              rows={[
                ['عملیات', name(cur.action), true],
                ['زمان', time(cur.created_at)],
                ['چه کسی', cur.actor_name || t('سیستم')],
                ['دلیل', cur.reason, true],
              ]}
            />
            {person && (
              <button
                type="button"
                className="ghost full"
                onClick={() => {
                  openMember({ id: person });
                  go('/admin/management');
                }}
              >
                {t('رفتن به پرونده عضو')}
              </button>
            )}
            <p className="og-note">{t('این فهرست پاک یا ویرایش نمی‌شود.')}</p>
          </section>
        )}
      </Split>
      <Panel id="bin" title={t('سطل بازیابی')}>
        <p className="kind">{t('بازگرداندن، دعوت‌های لغوشده را دوباره فعال نمی‌کند.')}</p>
        <div className="mini">
          {bin.data?.rows?.map((r) => (
            <p key={r.id}>
              <span dir="auto">
                {r.title}
                <small>
                  {t(r.kind === 'user' ? 'عضو' : 'کمپین')}
                  {comma}
                  {time(r.created_at)}
                </small>
              </span>
              <button type="button" className="ghost" onClick={() => setBring(r)}>
                {t('برگرداندن')}
              </button>
            </p>
          ))}
        </div>
        <State from={bin} empty={!bin.data?.rows?.length && 'سطل خالی است.'} />
        {bring && (
          <Reason title="دلیل برگرداندن چیست؟" quick={['اشتباهی حذف شد', 'درخواست خود عضو']} action="برگرداندن" onSend={restore} onClose={() => setBring(null)} />
        )}
      </Panel>
    </Shell>
  );
}

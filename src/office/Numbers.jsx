import { useState } from 'react';
import { Shell } from '../lib/app.jsx';
import Export from '../parts/Export.jsx';
import { Chips, State, useLoad, useWords } from './kit.jsx';
import { INVITE } from './People.jsx';
import { look } from './server.js';

const COUNT = {
  registrations: 'ثبت‌نام',
  campaigns: 'کمپین تازه',
  invitations: 'درخواست همکاری',
  attended: 'حضور',
  completed: 'همکاری تمام‌شده',
};

/** Days gathered into at most ten bars. */
const bars = (series) => {
  const size = Math.ceil(series.length / 10);
  const out = [];
  for (let i = 0; i < series.length; i += size) {
    const part = series.slice(i, i + size);
    out.push({ from: part[0].day, to: part.at(-1).day, n: part.reduce((sum, x) => sum + x.registrations, 0) });
  }
  return out;
};

export default function Numbers() {
  const { t, n, day, time } = useWords();
  const [days, setDays] = useState(30);
  const all = useLoad(() => look('analytics', { days }), days);
  const x = all.data;
  const list = x ? bars(x.series) : [];
  const top = Math.max(1, ...list.map((b) => b.n));
  return (
    <Shell
      id="Stats"
      sub={t('آمار پلتفرم')}
      title={x ? `${n(x.active_bloggers)} ${t('بلاگر و')} ${n(x.active_businesses)} ${t('کسب‌وکار فعال')}` : t('آمار')}
    >
      <div className="tools-row">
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
        {x && (
          <Export
            name="stats"
            sheets={[
              {
                name: 'خلاصه',
                rows: [
                  ['شاخص', 'این بازه', 'بازه قبل'],
                  ...Object.entries(COUNT).map(([k, name]) => [name, x.current[k] || 0, x.previous[k] || 0]),
                ],
              },
              {
                name: 'روزانه',
                rows: [['روز', ...Object.values(COUNT)], ...x.series.map((s) => [s.day, ...Object.keys(COUNT).map((k) => s[k])])],
              },
            ]}
          />
        )}
      </div>
      <State from={all} />
      {x && (
        <>
          <dl className="tiles">
            {Object.entries(COUNT).map(([k, name]) => (
              <div key={k}>
                <dt>{t(name)}</dt>
                <dd>{n(x.current[k] || 0)}</dd>
                <small>
                  {t('بازه قبل')} {n(x.previous[k] || 0)}
                </small>
              </div>
            ))}
            <div>
              <dt>{t('منتظر تصمیم')}</dt>
              <dd>{n(x.pending)}</dd>
              <small>{t('همین حالا')}</small>
            </div>
          </dl>
          <section className="graph">
            <h2>{t('ثبت‌نام در این بازه')}</h2>
            <div style={{ gridTemplateColumns: `repeat(${list.length}, minmax(0, 1fr))` }}>
              {list.map((b) => (
                <div key={b.from} title={`${day(b.from)}: ${n(b.n)}`}>
                  <strong>{n(b.n)}</strong>
                  <i style={{ height: (b.n / top) * 120 + 2 }} />
                  <small>{day(b.from)}</small>
                </div>
              ))}
            </div>
          </section>
          <div className="two">
            <section className="mini">
              <h2>{t('وضعیت همکاری‌ها')}</h2>
              {x.statuses.map((s) => (
                <p key={s.status}>
                  <span>{t(INVITE[s.status] || s.status)}</span>
                  <strong>{n(s.count)}</strong>
                </p>
              ))}
              {!x.statuses.length && <p className="state">{t('در این بازه همکاری ثبت نشده.')}</p>}
            </section>
            <section className="mini">
              <h2>{t('کسب‌وکارهای فعال‌تر')}</h2>
              {x.leaders.map((s) => (
                <p key={s.name}>
                  <span dir="auto">{s.name}</span>
                  <strong>
                    {n(s.completed)} {t('از')} {n(s.invitations)}
                  </strong>
                </p>
              ))}
              {!x.leaders.length && <p className="state">{t('هنوز کسی در این فهرست نیست.')}</p>}
            </section>
          </div>
          <p className="state">
            {t('به‌روز شده در')} {time(x.generated_at)}
          </p>
        </>
      )}
    </Shell>
  );
}

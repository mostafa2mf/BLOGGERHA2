import { useState } from 'react';
import { Shell } from './Glass.jsx';
import Export from '../parts/Export.jsx';
import { Chips, State, useLoad, useWords } from './kit.jsx';
import { Card, Meters, Tile, Trend } from './charts.jsx';
import { INVITE } from './People.jsx';
import { look } from './server.js';

const COUNT = {
  registrations: ['user', 'ثبت‌نام'],
  campaigns: ['flag', 'کمپین تازه'],
  invitations: ['chat', 'درخواست همکاری'],
  attended: ['pin', 'حضور'],
  completed: ['tick', 'همکاری تمام‌شده'],
};

export default function Numbers() {
  const { t, n, time } = useWords();
  const [days, setDays] = useState(30);
  const all = useLoad(() => look('analytics', { days }), days);
  const x = all.data;
  const [pick, setPick] = useState('registrations');
  const share = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const change = (k) => {
    const [now, was] = [x.current[k] || 0, x.previous[k] || 0];
    if (!was) return t('بازه قبل') + ' ' + n(was);
    const d = share(now - was, was);
    return d ? `${n(Math.abs(d))}٪ ${t(d > 0 ? 'بیشتر از قبل' : 'کمتر از قبل')}` : t('مثل بازه قبل');
  };
  return (
    <Shell
      id="Stats"
      sub={x ? `${n(x.active_bloggers)} ${t('بلاگر و')} ${n(x.active_businesses)} ${t('کسب‌وکار فعال')}` : t('آمار پلتفرم')}
      title={t('آمار و روندها')}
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
                  ...Object.entries(COUNT).map(([k, [, name]]) => [name, x.current[k] || 0, x.previous[k] || 0]),
                ],
              },
              {
                name: 'روزانه',
                rows: [
                  ['روز', ...Object.values(COUNT).map((c) => c[1])],
                  ...x.series.map((s) => [s.day, ...Object.keys(COUNT).map((k) => s[k])]),
                ],
              },
            ]}
          />
        )}
      </div>
      <State from={all} />
      {x && (
        <>
          <div className="board">
            {Object.entries(COUNT).map(([k, [icon, name]], i) => (
              <Tile
                key={k}
                icon={icon}
                name={name}
                tone={pick === k ? 'gold' : i === 4 ? 'wide' : ''}
                on={pick === k}
                onPick={() => setPick(k)}
                value={n(x.current[k] || 0)}
                note={change(k)}
              />
            ))}
            <Card icon={COUNT[pick][0]} title={COUNT[pick][1]} sub={t('روی هر عدد بالا بزن تا نمودارش اینجا بیاید.')} wide>
              <Trend series={x.series} keys={[[pick, COUNT[pick][1]]]} />
            </Card>
            <Card icon="bars" title="از درخواست تا پایان">
              <Meters
                rows={['invitations', 'attended', 'completed'].map((k) => ({
                  name: `${t(COUNT[k][1])}، ${n(Math.min(100, share(x.current[k] || 0, x.current.invitations || 0)))}٪`,
                  n: x.current[k] || 0,
                }))}
              />
            </Card>
            <Card icon="tick" title="وضعیت همکاری‌ها">
              {x.statuses.length ? (
                <Meters rows={x.statuses.map((s) => ({ name: INVITE[s.status] || s.status, n: s.count }))} />
              ) : (
                <p className="state">{t('در این بازه همکاری ثبت نشده.')}</p>
              )}
            </Card>
            <Card icon="shop" title="کسب‌وکارهای فعال‌تر">
              {x.leaders.length ? (
                <Meters rows={x.leaders.map((s) => ({ name: s.name, n: s.completed }))} />
              ) : (
                <p className="state">{t('هنوز کسی در این فهرست نیست.')}</p>
              )}
            </Card>
          </div>
          <p className="state">
            {t('به‌روز شده در')} {time(x.generated_at)}
          </p>
        </>
      )}
    </Shell>
  );
}

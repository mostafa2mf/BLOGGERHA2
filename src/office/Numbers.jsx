import { useState } from 'react';
import { Shell } from '../lib/app.jsx';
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
                tone={['pearl', '', '', '', 'gold'][i]}
                value={n(x.current[k] || 0)}
                note={`${t('بازه قبل')} ${n(x.previous[k] || 0)}`}
              />
            ))}
            <Card icon="user" title="ثبت‌نام در این بازه" wide>
              <Trend series={x.series} keys={[['registrations', 'ثبت‌نام']]} />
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

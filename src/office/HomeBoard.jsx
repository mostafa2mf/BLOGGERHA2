import { Icon, Link } from '../lib/app.jsx';
import { Face, State, useLoad, useWords } from './kit.jsx';
import { Dial, Panel, Trail, Wave } from './Glass.jsx';
import { openMember } from './member-link.js';
import { look, useBoss } from './server.js';

const day = (iso) => new Date(new Date(iso).getTime() + 3.5 * 3600000).toISOString().slice(0, 10);

/** The three big cards on top of the desk. */
export function Hero({ total, users, urgent, unanswered, week, x, onQueue, onUrgent }) {
  const { t, n, comma } = useWords();
  const today = new Date();
  const now = day(today);
  const seats = week.reduce((sum, v) => sum + (Number(v.reserved) || 0), 0);
  const mine = week.filter((v) => day(v.starts_at) === now).reduce((sum, v) => sum + (Number(v.reserved) || 0), 0);
  const { day: date } = useWords();
  return (
    <div className="og-hero">
      <section className="og-panel first">
        {x && <Wave values={x.series.slice(-14).map((s) => s.registrations + s.invitations)} />}
        <small>
          {t('پرونده‌های امروز')}
          {comma}
          {date(today)}
        </small>
        <h2>
          {total ? (
            <>
              <b>{n(total)}</b> {t('تصمیم')}
              <br />
              {t('در انتظار بررسی')}
            </>
          ) : (
            t('هیچ تصمیمی عقب نمانده')
          )}
        </h2>
        <p>
          {n(users)} {t('درخواست عضویت')} {t('و')} {n(unanswered || 0)} {t('پیام بی‌پاسخ')}
        </p>
        <button type="button" className="cta" onClick={onQueue}>
          {t('بررسی درخواست‌ها')}
          <Icon name="go" size={20} />
        </button>
      </section>
      <Link to="/admin/collaborations" className="og-panel">
        <small>
          {t('همکاری‌های هفته')}
          <Icon name="date" />
        </small>
        <strong>{n(seats)}</strong>
        <p>
          {n(mine)} {t('همکاری برای امروز')}
        </p>
        <span className="og-more">
          {t('نمایش جزئیات')}
          <Icon name="go" size={16} />
        </span>
        <Dial part={seats ? mine / seats : 0} tone="blue">
          {n(mine)}/{n(seats)}
          <small>{t('امروز')}</small>
        </Dial>
      </Link>
      <button type="button" className="og-panel warm" onClick={onUrgent}>
        <small>
          {t('نیازمند توجه')}
          <Icon name="alert" />
        </small>
        <strong>{n(urgent)}</strong>
        <p>{t('پرونده فوری')}</p>
        <span className="og-more">
          {t('نمایش جزئیات')}
          <Icon name="go" size={16} />
        </span>
        <Dial part={total ? urgent / total : 0} tone="gold">
          {n(urgent)}
          <small>{t('اولویت')}</small>
        </Dial>
      </button>
    </div>
  );
}

/** Who joined last, and what the office did last. */
export function Lately() {
  const { t } = useWords();
  const boss = useBoss();
  const chief = boss.me.role === 'ADMIN';
  const people = useLoad(() => look('members'), 'new');
  const log = useLoad(async () => (chief ? look('history') : { data: null }), 'log');
  const fresh = [...(people.data?.rows || [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 12);
  const all = (to) => (
    <Link to={to} className="ghost">
      {t('همه')}
    </Link>
  );
  return (
    <div className="og-two even">
      <Panel title={t('عضوهای تازه')} tag={all('/admin/management')}>
        <div className="faces">
          {fresh.map((r) => (
            <Link key={r.id} to="/admin/management" onNavigate={() => openMember({ id: r.id })}>
              <Face name={r.details?.brand || r.name} path={r.images?.[0]} />
              <span dir="auto">{r.details?.brand || r.name}</span>
              <small>{t(r.role === 'BUSINESS' ? 'کسب‌وکار' : 'بلاگر')}</small>
            </Link>
          ))}
        </div>
        <State from={people} empty={!fresh.length && 'هنوز کسی عضو نشده.'} />
      </Panel>
      {chief && (
        <Panel title={t('آخرین کارها')} tag={all('/admin/logs')}>
          <Trail rows={log.data?.rows?.slice(0, 5)} />
          <State from={log} empty={!log.data?.rows?.length && 'در این بازه چیزی ثبت نشده.'} />
        </Panel>
      )}
    </div>
  );
}

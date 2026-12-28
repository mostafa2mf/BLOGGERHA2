import { Icon, Link, Pic, art, useApp } from '../lib/app.jsx';
import { Face, State, useLoad, useWords } from './kit.jsx';
import { openMember } from './member-link.js';
import { SIGN, actionName } from './Past.jsx';
import { look, useBoss } from './server.js';

const hello = () => {
  const h = new Date().getHours();
  return h < 5 ? 'شب بخیر' : h < 12 ? 'صبح بخیر' : h < 17 ? 'روز بخیر' : h < 21 ? 'عصر بخیر' : 'شب بخیر';
};

/** The first thing the office sees: what waits today, and one tap to the usual jobs. */
export function Welcome({ me, total, urgent, unanswered, x, ready }) {
  const { t, n } = useWords();
  const { lang } = useApp();
  const today = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const news = !ready
    ? ''
    : total
      ? `${n(total)} ${t('تصمیم منتظر توست')}${urgent ? `${lang === 'en' ? ', ' : '، '}${n(urgent)} ${t('تا فوری')}` : ''}`
      : t('هیچ تصمیمی عقب نمانده');
  const jobs = [
    ['user', 'بلاگرها', '/admin/management', { role: 'BLOGGER' }, x && n(x.active_bloggers)],
    ['shop', 'کسب‌وکارها', '/admin/management', { role: 'BUSINESS' }, x && n(x.active_businesses)],
    ['plus', 'افزودن عضو', '/admin/management', { add: true }],
    ['chat', 'پیام‌ها', '/admin/messages', null, unanswered ? n(unanswered) : ''],
    ['date', 'همکاری‌ها', '/admin/collaborations'],
    ['bars', 'آمار', '/admin/stats'],
  ];
  return (
    <div className="welcome">
      <section className="hello">
        <Pic src={art.rose} alt="" />
        <p>{today}</p>
        <h2 dir="auto">
          {t(hello())}
          {lang === 'en' ? ', ' : '، '}
          {me.name.split(' ')[0]}
        </h2>
        <strong>{news}</strong>
      </section>
      <nav className="jobs" aria-label={t('کارهای پرکاربرد')}>
        {jobs.map(([icon, name, to, want, count]) => (
          <Link key={name} to={to} onNavigate={() => want && openMember(want)}>
            <i>
              <Icon name={icon} size={24} />
            </i>
            <span>{t(name)}</span>
            {count && <b>{count}</b>}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** Who joined last, and what the office did last. */
export function Lately() {
  const { t, ago } = useWords();
  const boss = useBoss();
  const chief = boss.me.role === 'ADMIN';
  const people = useLoad(() => look('members'), 'new');
  const log = useLoad(async () => (chief ? look('history') : { data: null }), 'log');
  const fresh = [...(people.data?.rows || [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 12);
  return (
    <div className="lately">
      <section className="rd-panel" aria-label={t('عضوهای تازه')}>
        <div className="rd-heading">
          <h2>{t('عضوهای تازه')}</h2>
          <Link to="/admin/management" className="ghost">
            {t('همه')}
          </Link>
        </div>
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
      </section>
      {chief && (
        <section className="rd-panel" aria-label={t('آخرین کارها')}>
          <div className="rd-heading">
            <h2>{t('آخرین کارها')}</h2>
            <Link to="/admin/logs" className="ghost">
              {t('همه')}
            </Link>
          </div>
          <ul className="trail">
            {log.data?.rows?.slice(0, 6).map((r) => (
              <li key={r.id}>
                <i>
                  <Icon name={SIGN.find(([like]) => like.test(r.action))?.[1] || 'hist'} size={18} />
                </i>
                <span>
                  {t(actionName(r.action))}
                  <small dir="auto">{r.actor_name || t('سیستم')}</small>
                </span>
                <small>{ago(r.created_at)}</small>
              </li>
            ))}
          </ul>
          <State from={log} empty={!log.data?.rows?.length && 'در این بازه چیزی ثبت نشده.'} />
        </section>
      )}
    </div>
  );
}

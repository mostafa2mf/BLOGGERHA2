import { useContext, useEffect, useRef, useState } from 'react';
import { Icon, LangButton, Link, Logo, Office, Sheet, ThemeButton, useApp } from '../lib/app.jsx';
import { Face, State, useLoad, useWords } from '../lib/kit.jsx';
import { SIGN, actionName } from './actions.js';
import { openMember } from './member-link.js';
import { everyone, leave, look } from './server.js';

/** The office's sections: id, icon, name, address, English line above the title. */
const ROOMS = [
  ['Admin', 'grid', 'میز تصمیم', '/admin/desk', 'DECISION CONTROL'],
  ['Visits', 'date', 'همکاری‌ها و تقویم', '/admin/collaborations', 'COLLABORATIONS'],
  ['Inbox', 'chat', 'پیام‌ها', '/admin/messages', 'INBOX'],
  ['Members', 'users', 'اعضا', '/admin/management', 'MEMBERS'],
  ['Stats', 'bars', 'آمار', '/admin/stats', 'ANALYTICS'],
  ['History', 'hist', 'تاریخچه', '/admin/logs', 'AUDIT'],
  ['Account', 'shield', 'حساب و امنیت', '/admin/account', 'SECURITY'],
];
const SHORT = { Visits: 'تقویم', Admin: 'میز', Account: 'حساب' };

/** The frame of every office section: side menu, top bar and title. */
export function Shell({ id, title, sub, action, children }) {
  const { t, back, setLook, theme } = useApp();
  const real = useContext(Office);
  const rooms = ROOMS.filter(([r]) => r === 'Account' || real.sections.includes(r));
  const here = ROOMS.find((r) => r[0] === id);
  const main = useRef(null);
  const [finding, setFinding] = useState(false);
  const [news, setNews] = useState(false);
  const { badges } = real;
  const waiting = (badges.Admin || 0) + (badges.Inbox || 0);
  useEffect(() => {
    document.title = `${title} | ${t('بلاگرها')}`;
  }, [title, t]);
  useEffect(() => {
    const on = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setFinding(true);
      }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
  const menu = (short) =>
    rooms
      .filter(([r]) => !short || r !== 'Account')
      .map(([r, icon, name, to]) => (
        <Link key={r} to={to} className="item" aria-current={r === id ? 'page' : undefined}>
          <Icon name={icon} size={22} />
          <span>{t((short && SHORT[r]) || name)}</span>
          {badges[r] > 0 && <b className="badge">{t(fa(badges[r]))}</b>}
        </Link>
      ));
  return (
    <div className="og shell" data-role="admin">
      <button type="button" className="skip" onClick={() => main.current?.focus()}>
        {t('پرش به محتوا')}
      </button>
      <aside className="og-side">
        <Link to="/admin/desk" className="og-brand">
          <Logo />
          <span>
            <strong>{t('بلاگرها')}</strong>
            <small dir="ltr">BLOGGERHA · OFFICE</small>
          </span>
        </Link>
        <Link to="/admin/account" className="og-me">
          <i>{[...(real.me?.name || 'م').trim()][0]}</i>
          <span>
            <strong dir="auto">{real.me?.name}</strong>
            <small>{t(real.sample ? 'داشبورد نمونه' : real.me?.role === 'STAFF' ? 'کارمند' : 'مدیر اصلی')}</small>
          </span>
        </Link>
        <p>{t('مدیریت روزانه')}</p>
        <nav aria-label={t('منوی اصلی')} className="og-nav">
          {menu()}
        </nav>
        <div className="og-foot">
          <button type="button" className="item" onClick={() => setLook(theme === 'dark' ? 'light' : 'dark')}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={22} />
            <span>{t(theme === 'dark' ? 'حالت روشن' : 'حالت تیره')}</span>
          </button>
          <button type="button" className="item" onClick={leave}>
            <Icon name="out" size={22} />
            <span>{t('خروج از حساب')}</span>
          </button>
        </div>
      </aside>
      <div className="og-page">
        <header className="og-top">
          <Link to="/admin/desk" className="og-mini" aria-label={t('میز تصمیم')}>
            <Logo />
          </Link>
          <div className="og-path">
            <button type="button" onClick={back} aria-label={t('برگشت')}>
              <Icon name="back" size={20} />
            </button>
            <span>{t('دفتر مدیریت')}</span>
            <Icon name="go" size={16} />
            <b>{t(here?.[2])}</b>
          </div>
          <div className="og-tools">
            {real.sample && <span className="tag">{t('نمونه')}</span>}
            <button type="button" className="og-find" onClick={() => setFinding(true)} aria-label={t('جستجوی سریع در دفتر')}>
              <Icon name="look" size={20} />
              <span>{t('جستجوی سریع در دفتر')}</span>
              <kbd dir="ltr">⌘ K</kbd>
            </button>
            <button type="button" className="round" aria-label={t('خبرهای دفتر') + (waiting ? ' ' + waiting : '')} onClick={() => setNews(true)}>
              <Icon name="bell" />
              {waiting > 0 && <i className="og-dot" />}
            </button>
            <ThemeButton />
            <LangButton />
            <Link to="/admin/account" className="face own" aria-label={t('حساب من')} aria-current={id === 'Account' ? 'page' : undefined}>
              {[...(real.me?.name || 'م').trim()][0]}
            </Link>
          </div>
        </header>
        <div className="og-title">
          <div>
            <p dir="ltr">
              OFFICE / {here?.[4]}
              {real.sample && <em className="tag">{t('نمونه')}</em>}
            </p>
            <h1 aria-live="polite">{title}</h1>
            {sub && <span>{sub}</span>}
          </div>
          {action}
        </div>
        <main ref={main} tabIndex={-1}>
          {children}
        </main>
        <footer className="og-end" dir="ltr">
          BLOGGERHA / OFFICE · 2026
        </footer>
      </div>
      <nav aria-label={t('منوی پایین')} className="og-tabs">
        {menu(true)}
      </nav>
      {finding && <Find rooms={rooms} onClose={() => setFinding(false)} />}
      {news && <News badges={badges} chief={real.me?.role === 'ADMIN'} onClose={() => setNews(false)} />}
    </div>
  );
}
const fa = (x) => String(x).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

/** One search for the whole office: sections and members. */
function Find({ rooms, onClose }) {
  const { t, go } = useApp();
  const { sections } = useContext(Office);
  const [text, setText] = useState('');
  const may = sections.includes('Members');
  const all = useLoad(async () => (may ? everyone() : { data: { rows: [] } }), 'find');
  const word = text.trim().toLowerCase();
  const has = (...x) => x.some((v) => String(v || '').toLowerCase().includes(word));
  const places = rooms.filter(([, , name]) => !word || has(name, t(name)));
  const people = word ? (all.data?.rows || []).filter((r) => has(r.name, r.email, r.details?.brand, r.details?.phone, r.details?.instagram, r.details?.city)).slice(0, 12) : [];
  return (
    <Sheet label={t('جستجوی سریع در دفتر')} onClose={onClose}>
      <h2>{t('جستجوی سریع در دفتر')}</h2>
      <div className="search">
        <Icon name="look" />
        <input type="search" autoFocus value={text} maxLength={60} aria-label={t('نام، پیج، موبایل یا بخش')} placeholder={t('نام، پیج، موبایل یا بخش')} onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="og-hits">
        {people.map((r) => (
          <button
            key={r.id}
            type="button"
            className="case"
            onClick={() => {
              openMember({ id: r.id });
              onClose();
              go('/admin/management');
            }}
          >
            <Face name={r.details?.brand || r.name} path={r.images?.[0]} />
            <span>
              <strong dir="auto">{r.details?.brand || r.name}</strong>
              <small>{t(r.role === 'BUSINESS' ? 'کسب‌وکار' : 'بلاگر')}</small>
            </span>
            <Icon name="go" size={18} />
          </button>
        ))}
        {places.map(([r, icon, name, to]) => (
          <button key={r} type="button" className="case" onClick={() => (onClose(), go(to))}>
            <i className="og-ico">
              <Icon name={icon} size={20} />
            </i>
            <span>
              <strong>{t(name)}</strong>
              <small>{t('بخش')}</small>
            </span>
            <Icon name="go" size={18} />
          </button>
        ))}
        {word && !people.length && !places.length && !all.busy && <p className="state">{t('چیزی با این نام پیدا نشد.')}</p>}
      </div>
    </Sheet>
  );
}

/** What waits for the office, and what it did last. */
function News({ badges, chief, onClose }) {
  const { go } = useApp();
  const { t, n } = useWords();
  const { sections } = useContext(Office);
  const log = useLoad(async () => (chief ? look('history') : { data: null }), 'news');
  const jobs = [
    ['Admin', 'desk', 'پرونده منتظر تصمیم است', '/admin/desk'],
    ['Inbox', 'chat', 'گفتگو منتظر پاسخ است', '/admin/messages'],
  ].filter(([id]) => sections.includes(id) && badges[id] > 0);
  return (
    <Sheet label={t('خبرهای دفتر')} onClose={onClose}>
      <h2>{t('خبرهای دفتر')}</h2>
      <div className="og-hits">
        {jobs.map(([id, icon, words, to]) => (
          <button key={id} type="button" className="case" onClick={() => (onClose(), go(to))}>
            <i className="og-ico hot">
              <Icon name={icon} size={20} />
            </i>
            <span>
              <strong>
                {n(badges[id])} {t(words)}
              </strong>
            </span>
            <Icon name="go" size={18} />
          </button>
        ))}
        {!jobs.length && <p className="state">{t('همه‌چیز جواب گرفته. کاری منتظر تو نیست.')}</p>}
      </div>
      {chief && (
        <>
          <h3>{t('آخرین کارها')}</h3>
          <Trail rows={log.data?.rows?.slice(0, 6)} />
          <State from={log} empty={log.data && !log.data.rows?.length && 'در این بازه چیزی ثبت نشده.'} />
        </>
      )}
    </Sheet>
  );
}

export function Trail({ rows }) {
  const { t, ago } = useWords();
  return (
    <ul className="trail">
      {rows?.map((r) => (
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
  );
}

/** The row of numbers under the title. The first is the main one. */
export const Kpis = ({ children }) => <div className="og-kpis">{children}</div>;
export function Kpi({ icon, label, value, note, main, onPick, on }) {
  const { t } = useApp();
  const Box = onPick ? 'button' : 'div';
  return (
    <Box className={'og-kpi' + (main ? ' main' : '')} {...(onPick && { type: 'button', onClick: onPick, 'aria-pressed': on })}>
      <span>
        <small>{t(label)}</small>
        <strong>{value}</strong>
        {note && <em>{note}</em>}
      </span>
      <i className="og-ico">
        <Icon name={icon} size={24} />
      </i>
    </Box>
  );
}
/** A titled glass panel. `tag` stands at the end of the title line. */
export function Panel({ title, tag, id, className = '', children }) {
  return (
    <section className={'og-panel ' + className} id={id} aria-label={title}>
      <header>
        <h2>{title}</h2>
        {tag}
      </header>
      {children}
    </section>
  );
}
export const Pill = ({ tone = '', children }) => <em className={'og-pill ' + tone}>{children}</em>;
/** Name and value in small wells, two in a row. Empty ones are left out. */
export function Wells({ rows }) {
  const { t } = useApp();
  return (
    <dl className="og-wells">
      {rows
        .filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== false)
        .map(([k, v, wide]) => (
          <div key={k} className={wide ? 'wide' : undefined}>
            <dt>{t(k)}</dt>
            <dd>
              <bdi>{v}</bdi>
            </dd>
          </div>
        ))}
    </dl>
  );
}
/** A share as a ring with its number inside. */
export function Dial({ part, tone = '', children }) {
  const size = Math.min(100, Math.max(0, part * 100));
  return (
    <span className={'og-dial ' + tone} aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="42" pathLength="100" />
        {size > 0 && <circle cx="50" cy="50" r="42" pathLength="100" className="on" strokeDasharray={`${size} 100`} />}
      </svg>
      <b>{children}</b>
    </span>
  );
}
/** A smooth line over a soft fill, for the shape of the last days. */
export function Wave({ values }) {
  const top = Math.max(1, ...values);
  const p = values.map((v, i) => [(i / Math.max(1, values.length - 1)) * 300, 92 - (v / top) * 80]);
  if (p.length < 2) return null;
  const line = p.slice(1).reduce((d, [x, y], i) => {
    const [a, b] = p[i];
    const m = (a + x) / 2;
    return `${d} C${m} ${b} ${m} ${y} ${x} ${y}`;
  }, `M${p[0][0]} ${p[0][1]}`);
  return (
    <svg className="og-wave" viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="og-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--blue)" stopOpacity="0.42" />
          <stop offset="1" stopColor="var(--blue)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L300 100 L0 100Z`} fill="url(#og-fill)" />
      <path d={line} fill="none" stroke="var(--blue)" strokeWidth="2.500" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

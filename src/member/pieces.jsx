import { useContext, useEffect, useState } from 'react';
import { Icon, Office, useApp } from '../lib/app.jsx';
import { useWords } from '../lib/kit.jsx';
import { art, twin } from '../lib/art.js';
import { SEATS, daysAhead } from './words.js';

/** A photo from the server or the sample, in the version that suits the colour mode. */
export function Cover({ path, name }) {
  const { theme } = useApp();
  const { picture } = useContext(Office);
  const [src, setSrc] = useState('');
  useEffect(() => {
    let gone = false;
    if (path) Promise.resolve(picture(path)).then((u) => !gone && setSrc(u));
    return () => {
      gone = true;
    };
  }, [path, picture]);
  const plain = name && art[name];
  const shown = src || plain;
  return shown ? <img src={(theme === 'light' && twin.get(shown)) || shown} alt="" /> : <span className="no-cover" />;
}

/** Seven days in a row. `mark` answers what stands under a day. */
export function Days({ value, onPick, days = daysAhead(8).slice(1), mark, off, many }) {
  const { t, lang } = useApp();
  const local = lang === 'fa' ? 'fa-IR-u-ca-persian' : 'en-GB';
  const part = (d, o) => new Intl.DateTimeFormat(local, { timeZone: 'UTC', ...o }).format(new Date(d + 'T12:00:00Z'));
  return (
    <div className="days" role="group" aria-label={t('روز')}>
      {days.map((d) => {
        const on = many ? value.includes(d) : d === value;
        return (
          <button
            key={d}
            type="button"
            aria-pressed={on}
            className={off?.(d) ? 'dim' : undefined}
            onClick={() => (many ? onPick(on ? value.filter((x) => x !== d) : [...value, d].sort()) : onPick(on ? '' : d))}
          >
            <b>{part(d, { day: 'numeric' })}</b>
            <span>{part(d, { month: 'short' })}</span>
            <small>{part(d, { weekday: 'short' })}</small>
            {mark?.(d)}
          </button>
        );
      })}
    </div>
  );
}
/** Two seats a day, filled as guests are confirmed. */
export function Seats({ taken }) {
  const { n, t } = useWords();
  return (
    <i className="seats" role="img" aria-label={`${n(taken)} ${t('از')} ${n(SEATS)}`}>
      {Array.from({ length: SEATS }, (_, i) => (
        <i key={i} className={i < taken ? 'on' : undefined} />
      ))}
    </i>
  );
}
/** One fact with its sign in a circle. */
export function Fact({ icon, name, children }) {
  const { t } = useApp();
  return (
    <div className="fact">
      <span>
        <Icon name={icon} />
      </span>
      <div>
        <dt>{t(name)}</dt>
        <dd dir="auto">{children}</dd>
      </div>
    </div>
  );
}
/** A part that folds. */
export function Fold({ title, open = true, children }) {
  const { t } = useApp();
  return (
    <details className="fold" open={open}>
      <summary>
        {t(title)}
        <Icon name="fold" />
      </summary>
      <div>{children}</div>
    </details>
  );
}
export function Ticks({ rows }) {
  return (
    <ul className="ticks">
      {rows.map((r) => (
        <li key={r}>
          <Icon name="tick" size={20} />
          <span dir="auto">{r}</span>
        </li>
      ))}
    </ul>
  );
}

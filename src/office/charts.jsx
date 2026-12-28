import { Icon } from '../lib/app.jsx';
import { useWords } from './kit.jsx';

/** One number on a card. `tone`: plain, pearl (light on dark) or gold. */
export function Tile({ icon, name, value, note, tone, on, onPick, children }) {
  const { t } = useWords();
  const Box = onPick ? 'button' : 'div';
  return (
    <Box className={'tile ' + (tone || '')} {...(onPick && { type: 'button', 'aria-pressed': on, onClick: onPick })}>
      <span className="tile-name">
        <Icon name={icon} size={20} />
        {t(name)}
      </span>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
      {children}
    </Box>
  );
}
export const Sparks = ({ values }) => {
  const top = Math.max(1, ...values);
  return (
    <span className="sparks" aria-hidden="true">
      {values.map((v, i) => (
        <i key={i} style={{ height: 4 + (v / top) * 24 }} />
      ))}
    </span>
  );
};
/** `part` of ten by three dots, for a share. */
export const Dots = ({ part }) => (
  <span className="dots" aria-hidden="true">
    {Array.from({ length: 30 }, (_, i) => (
      <i key={i} className={i < Math.round(part * 30) ? 'on' : undefined} />
    ))}
  </span>
);
/** Shares of a whole as a ring. Names and numbers stand beside it. */
export function Ring({ parts, middle, label }) {
  const { t, n } = useWords();
  const all = parts.reduce((sum, p) => sum + p.n, 0) || 1;
  let turn = 0;
  return (
    <div className="ring">
      <svg viewBox="0 0 120 120" role="img" aria-label={parts.map((p) => `${t(p.name)} ${n(p.n)}`).join('، ')}>
        <circle cx="60" cy="60" r="48" pathLength="100" className="ring-base" />
        {parts.map((p, i) => {
          const size = (p.n / all) * 100;
          const from = turn;
          turn += size;
          return (
            size > 0 && (
              <circle
                key={p.name}
                cx="60"
                cy="60"
                r="48"
                pathLength="100"
                className={'s' + i}
                strokeDasharray={`${Math.max(0.5, size - 2)} 100`}
                strokeDashoffset={-from}
              />
            )
          );
        })}
        <text x="60" y="62">
          {middle}
        </text>
        <text x="60" y="80" className="sub">
          {t(label)}
        </text>
      </svg>
      <ul>
        {parts.map((p, i) => (
          <li key={p.name}>
            <i className={'s' + i} />
            <span>{t(p.name)}</span>
            <strong>{n(p.n)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
/** Days gathered into at most ten bars, one shade per measure. */
export function Trend({ series, keys }) {
  const { t, n, day } = useWords();
  const size = Math.ceil(series.length / 10);
  const bars = [];
  for (let i = 0; i < series.length; i += size) {
    const part = series.slice(i, i + size);
    bars.push({ from: part[0].day, n: keys.map(([k]) => part.reduce((sum, x) => sum + x[k], 0)) });
  }
  const top = Math.max(1, ...bars.flatMap((b) => b.n));
  return (
    <>
      <div className="trend" style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}>
        {bars.map((b) => (
          <div key={b.from} title={`${day(b.from)}: ${keys.map(([, name], i) => t(name) + ' ' + n(b.n[i])).join('، ')}`}>
            <span className="columns">
              {b.n.map((v, i) => (
                <i key={i} className={'s' + i} style={{ height: (v / top) * 100 + '%' }} />
              ))}
            </span>
            <small>{day(b.from)}</small>
          </div>
        ))}
      </div>
      <p className="legend">
        {keys.map(([k, name], i) => (
          <span key={k}>
            <i className={'s' + i} />
            {t(name)}
          </span>
        ))}
      </p>
    </>
  );
}
export function Meters({ rows }) {
  const { t, n } = useWords();
  const top = Math.max(1, ...rows.map((r) => r.n));
  return (
    <ul className="meters">
      {rows.map((r) => (
        <li key={r.name}>
          <span>{t(r.name)}</span>
          <i>
            <b style={{ width: (r.n / top) * 100 + '%' }} />
          </i>
          <strong>{n(r.n)}</strong>
        </li>
      ))}
    </ul>
  );
}
export function Card({ icon, title, sub, wide, children }) {
  const { t } = useWords();
  return (
    <section className={'card' + (wide ? ' wide-card' : '')}>
      <h2>
        {icon && <Icon name={icon} size={20} />}
        {t(title)}
      </h2>
      {sub && <p className="kind">{sub}</p>}
      {children}
    </section>
  );
}

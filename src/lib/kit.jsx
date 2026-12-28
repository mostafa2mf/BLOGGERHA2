import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Icon, Office, useApp } from './app.jsx';
import { fa } from './text.js';

/** Loads from the server and reloads when `key` changes. Old rows stay while new ones come. */
export function useLoad(fn, key) {
  const [x, setX] = useState({ busy: true });
  const latest = useRef(fn);
  latest.current = fn;
  const turn = useRef(0);
  const again = useCallback(async () => {
    const mine = (turn.current += 1);
    setX((old) => ({ ...old, busy: true }));
    const { data, error } = await latest.current();
    if (mine === turn.current) setX((old) => ({ data: error ? old.data : data, error, busy: false }));
  }, []);
  useEffect(() => {
    const wait = setTimeout(again, 0);
    return () => {
      clearTimeout(wait);
      turn.current += 1;
    };
  }, [again, key]);
  return { ...x, again };
}
/** The typed text, a moment after typing stops. */
export function useCalmText(text) {
  const [calm, setCalm] = useState(text);
  useEffect(() => {
    const wait = setTimeout(() => setCalm(text.trim()), 350);
    return () => clearTimeout(wait);
  }, [text]);
  return calm;
}

export function useWords() {
  const { t, lang } = useApp();
  const local = lang === 'fa' ? 'fa-IR-u-ca-persian' : 'en-GB';
  const n = (x) => (x == null ? '' : Number(x).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-GB'));
  const form = (iso, options) => (iso ? new Intl.DateTimeFormat(local, { timeZone: 'Asia/Tehran', ...options }).format(new Date(iso)) : '');
  const day = (iso) => form(iso, { day: 'numeric', month: 'short' });
  const time = (iso) => form(iso, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const ago = (iso) => {
    const m = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
    const [count, unit] = m < 60 ? [m, 'دقیقه'] : m < 2880 ? [Math.round(m / 60), 'ساعت'] : [Math.round(m / 1440), 'روز'];
    return lang === 'fa' ? `${fa(count)} ${unit}` : `${count} ${{ دقیقه: 'min', ساعت: 'h', روز: 'days' }[unit]}`;
  };
  return { t, n, day, time, ago, comma: lang === 'fa' ? '، ' : ', ' };
}

/** Waiting, a fault with a retry, or an empty list. Shows nothing when there is something to read. */
export function State({ from, empty }) {
  const { t } = useApp();
  if (from.error)
    return (
      <div className="state" role="alert">
        <p>{t(from.error)}</p>
        <button type="button" className="ghost" onClick={from.again}>
          {t('دوباره')}
        </button>
      </div>
    );
  if (from.busy && !from.data) return <p className="state">{t('در حال باز شدن')}</p>;
  return empty ? <p className="state">{t(empty)}</p> : null;
}

export function Chips({ label, options, value, onPick }) {
  const { t } = useApp();
  return (
    <div className="chips tabs" role="group" aria-label={t(label)}>
      {options.map(([id, name]) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onPick(id)}>
          {t(name)}
        </button>
      ))}
    </div>
  );
}
export function Search({ label, value, onChange }) {
  const { t } = useApp();
  return (
    <div className="search">
      <Icon name="look" />
      <input
        type="search"
        value={value}
        maxLength={100}
        aria-label={t(label)}
        placeholder={t(label)}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
export function Pages({ page, more, onGo }) {
  const { t, n } = useWords();
  if (!page && !more) return null;
  return (
    <div className="pages">
      <button type="button" className="ghost" disabled={!page} onClick={() => onGo(page - 1)}>
        {t('قبلی')}
      </button>
      <span>
        {t('صفحه')} {n(page + 1)}
      </span>
      <button type="button" className="ghost" disabled={!more} onClick={() => onGo(page + 1)}>
        {t('بعدی')}
      </button>
    </div>
  );
}
/** A person's picture, or the first letter of the name. */
export function Face({ name, path }) {
  const { picture } = useContext(Office);
  const [url, setUrl] = useState('');
  useEffect(() => {
    let gone = false;
    setUrl('');
    if (path) Promise.resolve(picture(path)).then((u) => !gone && setUrl(u || ''));
    return () => {
      gone = true;
    };
  }, [path, picture]);
  return (
    <i className="face" aria-hidden="true">
      {url ? <img src={url} alt="" onError={() => setUrl('')} /> : [...(name || '').trim()][0]}
    </i>
  );
}
export function Row({ on, onOpen, name, line, tag, late, box, path }) {
  return (
    <button
      type="button"
      className="case"
      {...(box === undefined ? { 'aria-pressed': on } : { role: 'checkbox', 'aria-checked': box })}
      onClick={onOpen}
    >
      {box !== undefined && <span className="tick-box">{box && <Icon name="tick" size={18} />}</span>}
      {box === undefined && <Face name={name} path={path} />}
      <span>
        <strong dir="auto">{name}</strong>
        <small>{line}</small>
      </span>
      {tag && <em className={late ? 'late' : undefined}>{tag}</em>}
    </button>
  );
}
/** Name and value pairs. Empty ones are left out. */
export function Facts({ rows }) {
  const { t } = useApp();
  return (
    <dl className="facts">
      {rows
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v, was]) => (
          <div key={k}>
            <dt>{t(k)}</dt>
            <dd>
              {was !== undefined && was !== v && <s>{was || '-'}</s>}
              <bdi>{v}</bdi>
            </dd>
          </div>
        ))}
    </dl>
  );
}
export function Shots({ paths, subdued = false }) {
  const { t } = useApp();
  const { picture } = useContext(Office);
  const [urls, setUrls] = useState([]);
  const key = (paths || []).join();
  useEffect(() => {
    let gone = false;
    setUrls([]);
    Promise.all((key ? key.split(',') : []).map(picture)).then((list) => !gone && setUrls(list));
    return () => {
      gone = true;
    };
  }, [key, picture]);
  if (!urls.length) return null;
  return (
    <div className={subdued ? 'shots shots-approved' : 'shots'}>
      {urls.map((u, i) =>
        u ? (
          <a key={u} href={u} target="_blank" rel="noreferrer">
            <img src={u} alt={t('عکس') + ' ' + (i + 1)} />
          </a>
        ) : (
          <span key={i}>{t('عکس باز نشد')}</span>
        ),
      )}
    </div>
  );
}
/** A reason is required before anything that says no. Quick answers fill the box. */
export function Reason({ title, quick, danger, action, onSend, onClose, children }) {
  const { t } = useApp();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const box = useRef(null);
  useEffect(() => box.current?.focus(), []);
  return (
    <form
      className="why-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        await onSend(text.trim());
        setBusy(false);
      }}
    >
      <h3>{t(title)}</h3>
      {children}
      <div className="chips">
        {quick.map((q) => (
          <button key={q} type="button" onClick={() => setText(t(q))}>
            {t(q)}
          </button>
        ))}
      </div>
      <textarea
        ref={box}
        rows={2}
        maxLength={500}
        aria-label={t('دلیل')}
        placeholder={t('دلیل را بنویس. عضو همین را می‌بیند.')}
        value={text}
        onChange={(e) => setText(e.target.value)}
        dir="auto"
      />
      <div className="acts">
        <button type="submit" className={danger ? 'cta danger' : 'cta'} disabled={busy || text.trim().length < 3}>
          {t(action)}
        </button>
        <button type="button" className="ghost" onClick={onClose}>
          {t('برگشت')}
        </button>
      </div>
    </form>
  );
}

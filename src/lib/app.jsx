import { Children, Component, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { fa, translate } from './text.js';
import { pulse } from './pulse.js';
import { NAV } from './nav.js';
import { art, twin } from './art.js';

export { art };
const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

// The single-file preview keeps the path as a plain hash name: /blogger/explore is #blogger-explore.
const toHash = (path) => '#' + path.slice(1).replaceAll('/', '-');
const HYPHENATED = ['membership-status', 'reset-password'];
const fromHash = (name) => '/' + (HYPHENATED.includes(name) ? name : name.replaceAll('-', '/'));
const readPath = () => (__HASH__ ? fromHash(window.location.hash.slice(1)) : window.location.pathname);
const KEY = 'bloggerha-preview';
const stored = () => {
  try {
    return JSON.parse(window.localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};
// The preview file remembers its sample state on this device. A real build starts clean and asks the server.
const saved = __HASH__ ? { ...stored(), ...window.claude?.hot?.data } : {};

const savedTheme = () => {
  try {
    return window.localStorage.getItem('bloggerha-theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
};

/** What may stay on this device: never contact details, and nothing of an unfinished sign-up unless its owner agreed. */
const shelf = ({ signup, ...rest }) =>
  signup && (signup.sent || signup.keep) ? { ...rest, signup: { ...signup, f: { ...signup.f, email: '', phone: '', person: '' } } } : rest;

/** Where Back leads when there is no earlier page to return to. */
const parent = (path) => {
  if (path === '/business/campaigns/new') return '/business/campaigns';
  const [, area, page] = path.split('/');
  if (!page || path === '/admin/desk') return '/';
  return { blogger: '/blogger', business: '/business', admin: '/admin/desk' }[area] || '/';
};

/** Language, current path and one in-memory state space per role, so screens agree with each other. */
export function AppProvider({ children }) {
  const [lang, setLang] = useState(saved.lang || 'fa');
  const [path, setPath] = useState(readPath);
  const [spaces, setSpaces] = useState(saved.spaces || {});
  // Which panel this visitor is signed in to. The real check belongs on the server.
  const [role, setRole] = useState(saved.role || null);
  const [toast, setToast] = useState(null);
  const [theme, setTheme] = useState(savedTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'light' ? '#efe9e1' : '#060505');
    try {
      window.localStorage.setItem('bloggerha-theme', theme);
    } catch {
      /* the choice then lasts for this visit only */
    }
  }, [theme]);
  const trail = useRef([]);
  const here = useRef(path);
  // Open parts of a screen, such as a detail or a form step, close first when Back is pressed.
  const inner = useRef([]);
  useEffect(() => {
    if (here.current === path) return;
    if (trail.current.at(-1) === path) trail.current.pop();
    else trail.current.push(here.current);
    here.current = path;
  }, [path]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
  }, [lang]);
  useEffect(() => {
    const sync = () => {
      if (readPath() === here.current) return;
      setPath(readPath());
      setToast(null);
    };
    const event = __HASH__ ? 'hashchange' : 'popstate';
    window.addEventListener(event, sync);
    return () => window.removeEventListener(event, sync);
  }, []);
  useEffect(() => {
    if (!__HASH__) return;
    window.claude?.hot?.snapshot?.(() => ({ lang, spaces: shelf(spaces), role }));
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ lang, spaces: shelf(spaces), role }));
    } catch {
      /* private windows still work, without memory */
    }
  }, [lang, spaces, role]);
  const say = useCallback((text, undo) => setToast({ text, undo, key: Date.now() }), []);
  const reset = useCallback(() => {
    setSpaces({});
    setRole(null);
  }, []);
  const go = useCallback((to) => {
    try {
      if (__HASH__) window.location.hash = toHash(to);
      else window.history.pushState(null, '', to);
    } catch {
      /* a locked-down frame still moves in memory */
    }
    setPath(to);
    setToast(null);
    window.scrollTo(0, 0);
  }, []);
  const back = useCallback(() => {
    const close = inner.current.at(-1);
    if (close) return close.current();
    const open = (p) => {
      // a sent form is not a place to return to
      if (here.current === '/membership-status' && p.startsWith('/register')) return false;
      const area = p.match(/^\/(blogger|business|admin)(\/|$)/)?.[1];
      return area ? area === role : !role || !/^\/(login|register|reset)/.test(p);
    };
    const steps = trail.current;
    while (steps.length && (steps.at(-1) === here.current || !open(steps.at(-1)))) steps.pop();
    return go(steps.at(-1) || parent(here.current));
  }, [go, role]);
  const t = useCallback((value) => translate(value, lang), [lang]);
  const value = useMemo(
    () => ({ lang, setLang, theme, setTheme, path, go, back, inner, t, spaces, setSpaces, role, setRole, toast, setToast, say, reset }),
    [lang, theme, path, go, back, t, spaces, role, toast, say, reset],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** While `active`, Back runs `fn` instead of leaving the page. */
export function useBack(active, fn) {
  const { inner } = useApp();
  const latest = useRef(fn);
  useEffect(() => {
    latest.current = fn;
  });
  useEffect(() => {
    if (!active) return undefined;
    const list = inner.current;
    list.push(latest);
    return () => list.splice(list.indexOf(latest), 1);
  }, [active, inner]);
}

export function Back({ round }) {
  const { t, back } = useApp();
  return (
    <button type="button" className={round ? 'round step-back' : 'step-back'} aria-label={round ? t('برگشت') : undefined} onClick={back}>
      <Icon name="back" />
      {!round && t('برگشت')}
    </button>
  );
}

export function Link({ to, children, onNavigate, ...rest }) {
  const { go } = useApp();
  const onClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    onNavigate?.();
    go(to);
  };
  return (
    <a href={__HASH__ ? toHash(to) : to} onClick={onClick} {...rest}>
      {children}
    </a>
  );
}

/** Runs a screen's logic on its state space and gives the view its values. */
export function useScreen({ space, initial, logic }) {
  const { lang, t, spaces, setSpaces, say } = useApp();
  const s = { ...initial, ...spaces[space] };
  const set = (patch) => setSpaces((all) => ({ ...all, [space]: { ...all[space], ...patch } }));
  const v = { day: lang === 'en' ? '24' : '۳', ...logic(s, set, (name) => spaces[name] || {}, say, setSpaces) };
  return { v, t, field: (x) => t(x) ?? '' };
}

/** Read and write one state space directly. */
export function useSpace(space, initial) {
  const { spaces, setSpaces } = useApp();
  const s = { ...initial, ...spaces[space] };
  const set = (patch) => setSpaces((all) => ({ ...all, [space]: { ...all[space], ...patch } }));
  return [s, set];
}

export function useWide(min) {
  const query = `(min-width: ${min}px)`;
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setWide(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return wide;
}

export function Icon({ name, size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <use href={'#' + name} />
    </svg>
  );
}

/** A picture in the version that suits the current colour mode. */
export function Pic({ src, alt = '', ...rest }) {
  const { theme } = useApp();
  return <img src={(theme === 'light' && twin.get(src)) || src} alt={alt} {...rest} />;
}

export function ThemeButton() {
  const { t, theme, setTheme } = useApp();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" className="round" aria-label={t(next === 'light' ? 'حالت روشن' : 'حالت تیره')} onClick={() => setTheme(next)}>
      <Icon name={next === 'light' ? 'sun' : 'moon'} />
    </button>
  );
}

export function LangButton() {
  const { lang, setLang } = useApp();
  const next = lang === 'fa' ? 'en' : 'fa';
  return (
    <button
      type="button"
      className="round"
      lang={next}
      aria-label={next === 'en' ? 'EN, English' : 'فا، فارسی'}
      onClick={() => setLang(next)}
    >
      {next === 'en' ? 'EN' : 'فا'}
    </button>
  );
}

function Bell({ role }) {
  const { t, spaces, setSpaces } = useApp();
  const { notes } = pulse(role, spaces);
  const read = spaces.read || [];
  const fresh = notes.filter((n) => !read.includes(role + n.id));
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !box.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);
  const mark = (list) => setSpaces((all) => ({ ...all, read: [...new Set([...(all.read || []), ...list.map((n) => role + n.id)])] }));
  return (
    <div className="bell" ref={box}>
      <button
        type="button"
        className="round"
        aria-expanded={open}
        aria-label={t('اعلان‌ها') + (fresh.length ? ' ' + t(fa(fresh.length)) : '')}
        onClick={() => setOpen(!open)}
      >
        <Icon name="bell" />
        {fresh.length > 0 && <span className="count">{t(fa(fresh.length))}</span>}
      </button>
      {open && (
        <div className="notes">
          <div className="notes-head">
            <strong>{t('اعلان‌ها')}</strong>
            {fresh.length > 0 && (
              <button type="button" onClick={() => mark(notes)}>
                {t('همه را خواندم')}
              </button>
            )}
          </div>
          {notes.length === 0 && <p>{t('خبر تازه‌ای نیست.')}</p>}
          {notes.map((n) => (
            <Link
              key={n.id}
              to={n.to}
              className={fresh.includes(n) ? 'new' : undefined}
              onNavigate={() => {
                mark([n]);
                setOpen(false);
              }}
            >
              {t(n.text)}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function useSignOut() {
  const { go, setRole } = useApp();
  return () => {
    setRole(null);
    go('/');
  };
}

/** The frame every signed-in screen shares: side menu on wide screens, bottom menu on phones. */
export function Shell({ id, sub, title, action, children }) {
  const { t, spaces } = useApp();
  const signOut = useSignOut();
  const role = Object.keys(NAV).find((r) => NAV[r].items.some((n) => n.id === id));
  const { items } = NAV[role];
  const { badges } = pulse(role, spaces);
  const main = useRef(null);
  useEffect(() => {
    document.title = `${title} | ${t('بلاگرها')}`;
  }, [title, t]);
  return (
    <div className="shell" data-role={role}>
      <button type="button" className="skip" onClick={() => main.current?.focus()}>
        {t('پرش به محتوا')}
      </button>
      <nav className="menu" aria-label={t('منوی اصلی')}>
        <Link to={items[0].to} className="brand">
          <Logo />
          <span>{t('بلاگرها')}</span>
        </Link>
        {items.map((n) => (
          <Link key={n.id} to={n.to} className="item" aria-current={n.id === id ? 'page' : undefined}>
            <Icon name={n.icon} size={23} />
            <span>{t(n.label)}</span>
            {badges[n.id] > 0 && <b className="badge">{t(fa(badges[n.id]))}</b>}
          </Link>
        ))}
        <button type="button" className="item leave" onClick={signOut}>
          <Icon name="out" size={23} />
          <span>{t('خروج از حساب')}</span>
        </button>
      </nav>
      <div className="page">
        <header className="top">
          <Back round />
          <Link to={items[0].to} className="brand small">
            <Logo />
            <span>{t('بلاگرها')}</span>
          </Link>
          <div className="heading">
            <p>{sub}</p>
            <h1 aria-live="polite">{title}</h1>
          </div>
          <div className="tools">
            {action}
            <ThemeButton />
            <LangButton />
            <Bell role={role} />
          </div>
        </header>
        <main ref={main} tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}

/** A plate seen through a camera frame. */
export function Logo() {
  return (
    <svg className="logo" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <path
        d="M3 11V6a3 3 0 0 1 3-3h5M21 3h5a3 3 0 0 1 3 3v5M29 21v5a3 3 0 0 1-3 3h-5M11 29H6a3 3 0 0 1-3-3v-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="7.500" fill="var(--acc)" />
      <circle cx="16" cy="16" r="3" fill="var(--bg)" />
    </svg>
  );
}

/** A list beside its detail. On phones it shows one at a time, with a way back. */
export function Split({ children, back }) {
  const { t } = useApp();
  const wide = useWide(960);
  const [picked, setPicked] = useState(false);
  const spot = useRef(null);
  const last = useRef(null);
  const [list, detail] = Children.toArray(children);
  const pick = (e) => {
    const row = e.target.closest('button[aria-pressed]');
    if (wide || !row) return;
    last.current = [...e.currentTarget.querySelectorAll('button[aria-pressed]')].indexOf(row);
    setPicked(true);
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      spot.current?.querySelector('.go-back')?.focus({ preventScroll: true });
    });
  };
  const close = () => {
    setPicked(false);
    requestAnimationFrame(() => spot.current?.querySelectorAll('.split-list button[aria-pressed]')[last.current ?? 0]?.focus());
  };
  useBack(!wide && picked && !!detail, close);
  return (
    <div className={wide ? 'split wide' : 'split'} ref={spot}>
      {(wide || !picked || !detail) && (
        <div className="split-list" onClick={pick}>
          {list}
        </div>
      )}
      {(wide || picked) && detail && (
        <div className="split-detail">
          {!wide && (
            <button type="button" className="go-back" onClick={close}>
              <Icon name="back" />
              {t(back)}
            </button>
          )}
          {detail}
        </div>
      )}
    </div>
  );
}

export function Sheet({ label, onClose, children }) {
  const { t } = useApp();
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div>
        <button type="button" className="round close" aria-label={t('بستن')} onClick={onClose}>
          <Icon name="close" />
        </button>
        {children}
      </div>
    </dialog>
  );
}

/** Short confirmations with an undo, and a notice when the connection drops. */
export function Notices() {
  const { t, toast, setToast } = useApp();
  const [online, setOnline] = useState(() => navigator.onLine !== false);
  useEffect(() => {
    const on = () => setOnline(navigator.onLine !== false);
    window.addEventListener('online', on);
    window.addEventListener('offline', on);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', on);
    };
  }, []);
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 7000);
    return () => clearTimeout(timer);
  }, [toast, setToast]);
  return (
    <>
      {!online && (
        <p className="offline" role="status">
          {t('اینترنت قطع است. نوشته‌هایت می‌ماند و بعد از وصل شدن می‌توانی بفرستی.')}
        </p>
      )}
      <div className="toasts" role="status">
        {toast && (
          <div key={toast.key}>
            <span>{t(toast.text)}</span>
            {toast.undo && (
              <button
                type="button"
                onClick={() => {
                  toast.undo();
                  setToast(null);
                }}
              >
                {t('برگردان')}
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}

/** One broken screen should not blank the whole site. */
export class Guard extends Component {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    const { t, children } = this.props;
    if (!this.state.broken) return children;
    return (
      <main className="lost">
        <h1>{t('این بخش باز نشد')}</h1>
        <p>{t('چیزی از نوشته‌هایت پاک نشده. دوباره امتحان کن.')}</p>
        <button type="button" className="cta" onClick={() => this.setState({ broken: false })}>
          {t('دوباره')}
        </button>
      </main>
    );
  }
}

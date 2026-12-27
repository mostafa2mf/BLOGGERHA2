import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AppProvider, areaOf, Guard, Notices, useApp } from './lib/app.jsx';
import Sprite from './lib/Sprite.jsx';
import Login from './public/Login.jsx';
import NotFound from './screens/NotFound.jsx';
import { useMember } from './member/server.js';

const PANELS = {};
const ready = {};
const load = (area) =>
  PANELS[area]().then((m) => {
    ready[area] = m;
    return m;
  });
/** Registers downloads and gives back a maker of screens. A panel that has already arrived opens at once. */
export const panels = (list) => {
  Object.assign(PANELS, list);
  return (area, name) => {
    const Later = lazy(() => load(area).then((m) => ({ default: m[name] })));
    return function Panel() {
      const [Now] = useState(() => ready[area]?.[name] || Later);
      return <Now />;
    };
  };
};

function Opening() {
  const { t } = useApp();
  return <div className="opening" role="status" aria-label={t('در حال باز شدن')} />;
}

function Routes({ map }) {
  const { path, role, setRole, t } = useApp();
  const member = useMember();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else document.querySelector('main')?.focus({ preventScroll: true });
  }, [path]);
  // fetch the panel while its sign-in form is being filled
  const soon = role || /^\/login\//.test(path) ? 'member' : null;
  useEffect(() => {
    if (PANELS[soon]) load(soon).catch(() => {});
  }, [soon]);
  const clean = path.replace(/\/+$/, '') || '/';
  const area = areaOf(clean);
  // Members are sent to their own sign-in. The staff area looks after itself.
  const own = member.state === 'in' ? member.me.role.toLowerCase() : null;
  useEffect(() => {
    if (own !== role && role !== 'admin') setRole(own);
  }, [own, role, setRole]);
  if (area && area !== 'admin' && map[clean]) {
    if (member.state === 'load') return <Opening />;
    if (own !== area) return <Login key={area} role={area} then={clean} />;
  }
  const Screen = map[clean] || NotFound;
  return (
    <Guard key={clean} t={t}>
      <Suspense fallback={<Opening />}>
        <Screen />
      </Suspense>
    </Guard>
  );
}

export default function App({ map }) {
  return (
    <AppProvider>
      <Sprite />
      <Routes map={map} />
      <Notices />
    </AppProvider>
  );
}

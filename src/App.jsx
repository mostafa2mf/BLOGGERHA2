import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AppProvider, Guard, Notices, useApp } from './lib/app.jsx';
import Sprite from './lib/Sprite.jsx';
import Landing from './public/Landing.jsx';
import Register from './public/Register.jsx';
import Login from './public/Login.jsx';
import Status from './public/Status.jsx';
import Reset from './public/Reset.jsx';
import Terms from './public/Terms.jsx';
import NotFound from './screens/NotFound.jsx';

// Each panel is its own download, so visitors get only the public pages.
const PANELS = {
  blogger: () => import('./screens/blogger.js'),
  business: () => import('./screens/business.js'),
  admin: () => import('./screens/admin.js'),
};
const ready = {};
const load = (area) =>
  PANELS[area]().then((m) => {
    ready[area] = m;
    return m;
  });
/** A panel that has already arrived opens at once. The choice is kept for as long as the screen is open. */
const screen = (area, name) => {
  const Later = lazy(() => load(area).then((m) => ({ default: m[name] })));
  return function Panel() {
    const [Now] = useState(() => ready[area]?.[name] || Later);
    return <Now />;
  };
};
const Blogger = screen('blogger', 'Blogger');
const Explore = screen('blogger', 'Explore');
const Invites = screen('blogger', 'Invites');
const BloggerChat = screen('blogger', 'BloggerChat');
const BloggerProfile = screen('blogger', 'BloggerProfile');
const Business = screen('business', 'Business');
const Campaigns = screen('business', 'Campaigns');
const NewCampaign = screen('business', 'NewCampaign');
const BusinessChat = screen('business', 'BusinessChat');
const BusinessProfile = screen('business', 'BusinessProfile');
const Admin = screen('admin', 'Admin');
const Inbox = screen('admin', 'Inbox');
const Members = screen('admin', 'Members');
const Stats = screen('admin', 'Stats');
const History = screen('admin', 'History');

const ROUTES = {
  '/': Landing,
  '/register/blogger': () => <Register role="blogger" />,
  '/register/business': () => <Register role="business" />,
  '/login/blogger': () => <Login role="blogger" />,
  '/login/business': () => <Login role="business" />,
  '/login/admin': () => <Login role="admin" />,
  '/membership-status': Status,
  '/reset-password': Reset,
  '/terms': Terms,
  '/blogger': Blogger,
  '/blogger/explore': Explore,
  '/blogger/invites': Invites,
  '/blogger/messages': BloggerChat,
  '/blogger/profile': BloggerProfile,
  '/business': Business,
  '/business/campaigns': Campaigns,
  '/business/campaigns/new': NewCampaign,
  '/business/messages': BusinessChat,
  '/business/profile': BusinessProfile,
  '/admin/desk': Admin,
  '/admin/messages': Inbox,
  '/admin/management': Members,
  '/admin/stats': Stats,
  '/admin/logs': History,
};

function Routes() {
  const { path, role, t } = useApp();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else document.querySelector('main')?.focus({ preventScroll: true });
  }, [path]);
  // fetch the panel while its sign-in form is being filled
  const soon = role || path.match(/^\/login\/(\w+)/)?.[1];
  useEffect(() => {
    if (PANELS[soon]) load(soon).catch(() => {});
  }, [soon]);
  const clean = path.replace(/\/+$/, '') || '/';
  const area = clean.match(/^\/(blogger|business|admin)(\/|$)/)?.[1];
  // Members are sent to their own sign-in. The admin area answers like any unknown page.
  if (area && area !== role) return area === 'admin' ? <NotFound /> : <Login key={area} role={area} then={clean} />;
  const Screen = ROUTES[clean] || NotFound;
  return (
    <Guard key={clean} t={t}>
      <Suspense fallback={<div className="opening" role="status" aria-label={t('در حال باز شدن')} />}>
        <Screen />
      </Suspense>
    </Guard>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Sprite />
      <Routes />
      <Notices />
    </AppProvider>
  );
}

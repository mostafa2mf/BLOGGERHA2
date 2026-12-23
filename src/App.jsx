import { useEffect, useRef } from 'react';
import { AppProvider, Guard, Notices, useApp } from './lib/app.jsx';
import Sprite from './lib/Sprite.jsx';
import Landing from './public/Landing.jsx';
import Register from './public/Register.jsx';
import Login from './public/Login.jsx';
import Status from './public/Status.jsx';
import Reset from './public/Reset.jsx';
import Terms from './public/Terms.jsx';
import NotFound from './screens/NotFound.jsx';
import Blogger from './screens/Blogger.jsx';
import Explore from './screens/Explore.jsx';
import Invites from './screens/Invites.jsx';
import BloggerChat from './screens/BloggerChat.jsx';
import BloggerProfile from './screens/BloggerProfile.jsx';
import Business from './screens/Business.jsx';
import Campaigns from './screens/Campaigns.jsx';
import NewCampaign from './screens/NewCampaign.jsx';
import BusinessChat from './screens/BusinessChat.jsx';
import BusinessProfile from './screens/BusinessProfile.jsx';
import Admin from './screens/Admin.jsx';
import Inbox from './screens/Inbox.jsx';
import Members from './screens/Members.jsx';
import Stats from './screens/Stats.jsx';
import History from './screens/History.jsx';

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
  const clean = path.replace(/\/+$/, '') || '/';
  const area = clean.match(/^\/(blogger|business|admin)(\/|$)/)?.[1];
  // Members are sent to their own sign-in. The admin area answers like any unknown page.
  if (area && area !== role) return area === 'admin' ? <NotFound /> : <Login key={area} role={area} then={clean} />;
  const Screen = ROUTES[clean] || NotFound;
  return (
    <Guard key={clean} t={t}>
      <Screen />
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

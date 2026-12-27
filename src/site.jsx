import { panels } from './App.jsx';
import Landing from './public/Landing.jsx';
import Register from './public/Register.jsx';
import Login from './public/Login.jsx';
import Status from './public/Status.jsx';
import Reset from './public/Reset.jsx';
import Terms from './public/Terms.jsx';

// The panels are their own download, so visitors get only the public pages.
const screen = panels({ member: () => import('./member/rooms.jsx') });
const room = (name) => screen('member', name);

/** Pages of the members' site. */
export default {
  '/': Landing,
  '/register/blogger': () => <Register role="blogger" />,
  '/register/business': () => <Register role="business" />,
  '/login/blogger': () => <Login role="blogger" />,
  '/login/business': () => <Login role="business" />,
  '/membership-status': Status,
  '/reset-password': Reset,
  '/terms': Terms,
  '/blogger': room('BloggerHome'),
  '/blogger/explore': room('Explore'),
  '/blogger/invites': room('BloggerVisits'),
  '/blogger/messages': room('BloggerTalk'),
  '/blogger/profile': room('BloggerFile'),
  '/business': room('BusinessHome'),
  '/business/campaigns': room('Campaigns'),
  '/business/campaigns/new': room('NewCampaign'),
  '/business/messages': room('BusinessTalk'),
  '/business/profile': room('BusinessFile'),
};

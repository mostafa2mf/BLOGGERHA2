import { panels } from './App.jsx';
import Landing from './public/Landing.jsx';
import Register from './public/Register.jsx';
import Login from './public/Login.jsx';
import Door from './public/Door.jsx';
import Status from './public/Status.jsx';
import Reset from './public/Reset.jsx';
import Terms from './public/Terms.jsx';

// The panels are their own download, so visitors get only the public pages.
const screen = panels({ member: () => import('./member/rooms.jsx') });
const room = (name) => screen('member', name);

/** Pages of the members' site. */
export default {
  '/': Landing,
  '/register/blogger': () => (
    <Door>
      <Register role="blogger" />
    </Door>
  ),
  '/register/business': () => (
    <Door>
      <Register role="business" />
    </Door>
  ),
  '/login/blogger': () => (
    <Door>
      <Login role="blogger" />
    </Door>
  ),
  '/login/business': () => (
    <Door>
      <Login role="business" />
    </Door>
  ),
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

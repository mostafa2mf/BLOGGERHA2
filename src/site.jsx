import { panels } from './App.jsx';
import Landing from './public/Landing.jsx';
import Register from './public/Register.jsx';
import Login from './public/Login.jsx';
import Status from './public/Status.jsx';
import Reset from './public/Reset.jsx';
import Terms from './public/Terms.jsx';

// Each panel is its own download, so visitors get only the public pages.
const screen = panels({
  blogger: () => import('./screens/blogger.js'),
  business: () => import('./screens/business.js'),
  live: () => import('./member/rooms.jsx'),
});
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
  // the same addresses for a member who is really signed in
  'live:/blogger': screen('live', 'BloggerHome'),
  'live:/blogger/explore': screen('live', 'Explore'),
  'live:/blogger/invites': screen('live', 'BloggerVisits'),
  'live:/blogger/messages': screen('live', 'BloggerTalk'),
  'live:/blogger/profile': screen('live', 'BloggerFile'),
  'live:/business': screen('live', 'BusinessHome'),
  'live:/business/campaigns': screen('live', 'Campaigns'),
  'live:/business/campaigns/new': screen('live', 'NewCampaign'),
  'live:/business/messages': screen('live', 'BusinessTalk'),
  'live:/business/profile': screen('live', 'BusinessFile'),
};

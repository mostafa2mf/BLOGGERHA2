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
};

import { createRoot } from 'react-dom/client';
import '@fontsource-variable/vazirmatn';
import '@fontsource/cormorant-garamond/latin-600.css';
import './styles/tokens.css';
import './styles/site.css';
import './styles/public.css';
import './styles/panel.css';
import './styles/forms.css';
import './styles/look.css';
import './styles/office.css';
import './styles/member.css';
import './styles/unity.css';
import './styles/directory.css';
import './styles/glass.css';
import App from './App.jsx';
import site from './site.jsx';
import { firstLang } from './lib/app.jsx';
import { loadEnglish } from './lib/text.js';
import { hasTicket, live, ownPanel } from './lib/server.js';

// After a new release an open tab may ask for a file that is gone. One reload brings the new version.
window.addEventListener('vite:preloadError', () => {
  try {
    if (Date.now() - (Number(window.sessionStorage.getItem('bloggerha-reload')) || 0) < 60000) return;
    window.sessionStorage.setItem('bloggerha-reload', Date.now());
    window.location.reload();
  } catch {
    /* the screen's own message with a retry button stays */
  }
});

// The members' site and the staff office are two separate pages. Only the one-file preview holds both.
// a password link that came back to another page still opens the new-password form
if (!__HASH__ && /type=recovery/.test(window.location.hash) && !/^\/(reset-password|admin)/.test(window.location.pathname))
  window.history.replaceState(null, '', '/reset-password' + window.location.hash);
// Someone waiting for the office's answer opens the app on that answer, and goes in once approved.
if (!__HASH__ && hasTicket() && /^\/($|login|register)/.test(window.location.pathname)) window.history.replaceState(null, '', '/membership-status');
// A signed-in member opens the app in their own panel until they sign out.
else if (live && window.location.pathname === '/' && /^(blogger|business)$/.test(ownPanel() || '')) window.history.replaceState(null, '', '/' + ownPanel());
let map = site;
const start = () => createRoot(document.getElementById('root')).render(<App map={map} />);
const first = firstLang === 'en' ? loadEnglish() : Promise.resolve();
if (__HASH__)
  Promise.all([first, import('./office.jsx')]).then(([, office]) => {
    map = { ...site, ...office.default };
    start();
  });
else first.then(start);

import { lazy, useEffect, useMemo, useState } from 'react';
import { panels } from './App.jsx';
import { Office, useApp } from './lib/app.jsx';
import Landing from './office/Landing.jsx';
import Login from './office/Login.jsx';
import NotFound from './screens/NotFound.jsx';
import { check, leave, run, sectionsOf, useBoss } from './office/server.js';

// The sample dashboard and the real one. Neither is part of the members' site.
const sample = panels({ admin: () => import('./screens/admin.js') });
const real = (name) => lazy(() => import('./office/rooms.js').then((m) => ({ default: m[name] })));
const REST = 30 * 60000;

/** Lets a signed-in staff member into the real room, a visitor with the sample into the sample, and anyone else to the sign-in. */
function room(id, path) {
  const Sample = sample('admin', id);
  const Real = real(id);
  return function Room() {
    const { role } = useApp();
    const boss = useBoss();
    if (boss.state === 'in') return <Signed boss={boss} id={id} Real={Real} />;
    if (role === 'admin') return <Sample />;
    return <Login then={path} />;
  };
}

function Signed({ boss, id, Real }) {
  const { path } = useApp();
  const [badges, setBadges] = useState({});
  const sections = useMemo(() => sectionsOf(boss.me), [boss.me]);
  const desk = sections.includes('Admin');
  useEffect(() => {
    if (!desk) return undefined;
    const count = async () => {
      const { data } = await run('join_desk_v1');
      if (data) setBadges({ Admin: data.pending, Inbox: data.unanswered || 0 });
    };
    count();
    const timer = setInterval(() => !document.hidden && count(), 60000);
    return () => clearInterval(timer);
  }, [desk, path]);
  // an unattended screen signs itself out
  useEffect(() => {
    let timer;
    const stay = () => {
      clearTimeout(timer);
      timer = setTimeout(leave, REST);
    };
    const signs = ['pointerdown', 'keydown', 'scroll'];
    signs.forEach((s) => window.addEventListener(s, stay, { passive: true }));
    stay();
    return () => {
      clearTimeout(timer);
      signs.forEach((s) => window.removeEventListener(s, stay));
    };
  }, []);
  const value = useMemo(() => ({ me: boss.me, sections, badges, leave }), [boss.me, sections, badges]);
  return (
    <Office.Provider value={value}>{sections.includes(id) ? <Real me={boss.me} /> : <Elsewhere first={sections[0]} />}</Office.Provider>
  );
}
const PATH = {
  Admin: '/admin/desk',
  Inbox: '/admin/messages',
  Members: '/admin/management',
  Stats: '/admin/stats',
  History: '/admin/logs',
};
/** A staff member without this permission goes to the first section they do have. */
function Elsewhere({ first }) {
  const { go } = useApp();
  useEffect(() => {
    if (first) go(PATH[first]);
  }, [first, go]);
  return first ? null : <NotFound />;
}

if (!__HASH__) check();

/** Pages of the staff office. */
export default {
  '/admin': Landing,
  '/admin/login': Login,
  ...Object.fromEntries(Object.entries(PATH).map(([id, path]) => [path, room(id, path)])),
};

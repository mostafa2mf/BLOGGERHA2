import { lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Office, useApp } from './lib/app.jsx';
import Landing from './office/Landing.jsx';
import Login from './office/Login.jsx';
import NotFound from './screens/NotFound.jsx';
import { connect } from './office/sample.js';
import { act, check, leave, picture, run, sectionsOf, sound, useBoss } from './office/server.js';

// The rooms are not part of the members' site. The sample opens the same rooms with invented people.
const real = (name) => lazy(() => import('./office/rooms.js').then((m) => ({ default: m[name] })));
const REST = 30 * 60000;

/** Lets a signed-in staff member, or a visitor of the sample, into the room, and anyone else to the sign-in. */
function room(id, path) {
  const Real = real(id);
  return function Room() {
    const boss = useBoss();
    return boss.state === 'in' ? <Signed boss={boss} id={id} Real={Real} /> : <Login then={path} />;
  };
}

function Signed({ boss, id, Real }) {
  const { path, spaces, setSpaces } = useApp();
  // the sample desk also shows what was sent from the sample site on this device
  const all = useRef(spaces);
  all.current = spaces;
  connect({
    get: () => all.current,
    log: (x) => setSpaces((old) => ({ ...old, admin: { ...old.admin, log: [...(old.admin?.log || []), x] } })),
  });
  const [badges, setBadges] = useState({});
  const sections = useMemo(() => sectionsOf(boss.me), [boss.me]);
  const desk = sections.includes('Admin');
  useEffect(() => {
    if (!desk) return undefined;
    const count = async () => {
      const { data } = await run('join_desk_v1');
      if (data) setBadges({ Admin: data.cases ?? data.pending, Inbox: data.unanswered || 0 });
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
  const value = useMemo(() => ({ me: boss.me, sample: boss.sample, sections, badges, leave, act, run, picture, sound }), [boss, sections, badges]);
  return (
    <Office.Provider value={value}>{sections.includes(id) ? <Real me={boss.me} /> : <Elsewhere first={sections[0]} />}</Office.Provider>
  );
}
const PATH = {
  Admin: '/admin/desk',
  Visits: '/admin/collaborations',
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

check();

/** Pages of the staff office. */
export default {
  '/admin': Landing,
  '/admin/login': Login,
  ...Object.fromEntries(Object.entries(PATH).map(([id, path]) => [path, room(id, path)])),
};

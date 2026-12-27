import { useSyncExternalStore } from 'react';
import { ask, dropTicket, live, ownPanel, member as auth } from '../lib/server.js';
import { door, post } from '../lib/door.js';

/** The person using a member panel: 'load', 'out', 'wait' (not approved yet) or 'in'. `sample` marks the sample panels. */
let now = { state: live ? 'load' : 'out', me: null };
const ears = new Set();
const tell = (next) => {
  now = next;
  ears.forEach((f) => f());
};
export const useMember = () =>
  useSyncExternalStore(
    (f) => {
      ears.add(f);
      return () => ears.delete(f);
    },
    () => now,
  );
const real = door(auth.seat, (note) => tell({ state: 'out', me: null, note }));

// ---- the sample panels last as long as the tab
const TAB = 'bloggerha-member-sample';
const tab = (value) => {
  try {
    if (value === undefined) return window.sessionStorage.getItem(TAB);
    if (value) window.sessionStorage.setItem(TAB, value);
    else window.sessionStorage.removeItem(TAB);
  } catch {
    /* then only until the page is reloaded */
  }
  return value;
};
let world;
const enter = async (id) => {
  world = await import('../lib/world.js');
  const me = world.profileOf(id);
  if (me?.status !== 'ACTIVE') {
    tab('');
    tell({ state: 'out', me: null });
    return;
  }
  tab(id);
  tell({ state: 'in', sample: true, me });
};
/** Opens a sample panel: the known sample member of that side, or a sample person by id. */
export const startSample = (side, id) => enter(id || (side === 'business' ? 'anar' : 'nilou'));

const pick =
  (name) =>
  (...args) =>
    now.sample ? SAMPLE[name](...args) : real[name](...args);
const SAMPLE = {
  run: (name, args) => world.serve(now.me.id, name, args),
  act: (action, payload = {}) => world.serve(now.me.id, action, payload),
  read: async () => {
    const { data } = await world.serve(now.me.id, 'chat_get');
    return { data: data.messages.filter((m) => m.sender_id !== now.me.id && !m.read_at) };
  },
  picture: (path) => world.pictureOf(path),
  sound: (path) => path,
  keep: async (blob) => ({ data: await world.packed(blob) }),
};
export const gate = Object.fromEntries(Object.keys(SAMPLE).map((name) => [name, pick(name)]));
export const write = (m) => (now.sample ? world.serve(now.me.id, 'letter', m) : post(real, m));

export async function check() {
  if (tab()) {
    await enter(tab());
    if (now.state === 'in') return now;
  }
  if (!live) return now;
  const who = await auth.seat();
  if (!who) {
    ownPanel(null);
    tell({ state: 'out', me: null });
  }
  else {
    const { data: me, error } = await real.act('me');
    if (error || !me || me.id !== who.id) tell({ state: 'out', me: null, note: error || 'نشست معتبر نیست.' });
    else if (me.status !== 'ACTIVE' || !['BLOGGER', 'BUSINESS'].includes(me.role)) tell({ state: 'wait', me });
    else {
      dropTicket();
      ownPanel(me.role.toLowerCase());
      tell({ state: 'in', me });
      real.run('quality_v1', { op: 'entered' });
    }
  }
  return now;
}
export const leave = async (all) => {
  const { sample } = now;
  tab('');
  if (!sample) ownPanel(null);
  if (!sample) await ask((a) => a.signOut({ scope: all ? 'global' : 'local' }));
  tell({ state: 'out', me: null });
};
if (tab()) now = { state: 'load', me: null };
if (live || tab()) check();

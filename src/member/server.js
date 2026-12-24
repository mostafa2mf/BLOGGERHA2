import { useSyncExternalStore } from 'react';
import { ask, askLeave, live, member as auth } from '../lib/server.js';
import { door } from '../lib/door.js';

/** The signed-in member. 'off' in the sample version, then 'load', 'out', 'wait' (not approved yet) or 'in'. */
let now = { state: live ? 'load' : 'off', me: null };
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
export const gate = door(auth.seat, (note) => tell({ state: 'out', me: null, note }));

export async function check() {
  if (!live) return now;
  const who = await auth.seat();
  if (!who) tell({ state: 'out', me: null });
  else {
    const { data: me, error } = await gate.act('me');
    if (error) tell({ state: 'out', me: null, note: error });
    else if (me.status !== 'ACTIVE' || !['BLOGGER', 'BUSINESS'].includes(me.role)) tell({ state: 'wait', me });
    else {
      tell({ state: 'in', me });
      gate.run('quality_v1', { op: 'entered' });
    }
  }
  return now;
}
export const leave = async (all) => {
  await ask((a) => a.signOut({ scope: all ? 'global' : 'local' }));
  askLeave();
  tell({ state: 'out', me: null });
};
if (live) check();

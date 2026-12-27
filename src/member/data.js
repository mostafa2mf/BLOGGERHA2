import { useLoad } from '../lib/kit.jsx';
import { gate } from './server.js';
import { tehranDay } from './words.js';

const LIVE = ['REQUESTED', 'WAITLIST', 'APPROVED', 'RECONFIRM', 'CONFIRMED', 'ATTENDED'];
const keyOf = (c) => c.business_id + '|' + c.title.trim();

/** A blogger's offers. The same offer on several days is one offer; one that was used stays, faded. */
export function useOffers() {
  const load = useLoad(async () => {
    const [all, board] = await Promise.all([gate.act('data'), gate.run('offers_board_v1')]);
    const error = all.error || board.error;
    if (error) return { error };
    const { invites } = all.data;
    const used = new Map(invites.filter((v) => LIVE.includes(v.status)).map((v) => [keyOf(v.campaign), v]));
    const groups = new Map();
    for (const c of all.data.campaigns) {
      const x = board.data.offers[c.id] || {};
      const day = { ...c, day: tehranDay(c.starts_at), left: x.left ?? c.capacity };
      const g = groups.get(keyOf(c));
      if (g) g.days.push(day);
      else groups.set(keyOf(c), { ...c, key: keyOf(c), place: x.place, days: [day], mine: used.get(keyOf(c)) });
    }
    const offers = [...groups.values()].map((g) => {
      g.days.sort((a, b) => (a.starts_at < b.starts_at ? -1 : 1));
      return { ...g, full: g.days.every((d) => !d.left) };
    });
    // open offers first, then full ones, then the ones already used
    const rank = (o) => (o.mine ? 2 : o.full ? 1 : 0);
    offers.sort((a, b) => rank(a) - rank(b) || (a.days[0].starts_at < b.days[0].starts_at ? -1 : 1));
    return { data: { offers, invites, owed: board.data.owed, changes: all.data.changes || [], placeOf: (id) => board.data.offers[id]?.place } };
  }, 'once');
  return load;
}
/** Visits whose photos have not arrived. After two of them no new offer opens. */
export const owes = (v) => v.status === 'ATTENDED' && !['PENDING', 'APPROVED'].includes(v.review?.status);

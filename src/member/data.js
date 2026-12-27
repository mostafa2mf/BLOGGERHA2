import { useLoad } from '../lib/kit.jsx';
import { gate } from './server.js';
import { tehranDay } from './words.js';
import { activeBlogger, buildOfferData } from './matching.js';

/** Load offers only within the member identity supplied by the signed-in room. */
export function useOffers(me) {
  const owner = activeBlogger(me) ? me.id : null;
  const load = useLoad(async () => {
    if (!owner) return { error: 'دسترسی به آفرها فقط برای بلاگر فعال است.' };
    const [all, board] = await Promise.all([gate.act('data'), gate.run('offers_board_v1')]);
    const error = all.error || board.error;
    if (error) return { error };
    try { return { data: buildOfferData(me, all.data, board.data, tehranDay) }; }
    catch (e) { return { error: 'اطلاعات تازه آفرها دریافت نشد.' }; }
  }, owner || 'closed');
  // useLoad retains prior data on errors and while reloading. Never surface another member's data.
  return { ...load, data: owner && load.data?.owner === owner && !load.error ? load.data : undefined };
}
/** Visits whose photos have not arrived. After two of them no new offer opens. */
export const owes = (v) => v.status === 'ATTENDED' && !['PENDING', 'APPROVED'].includes(v.review?.status);

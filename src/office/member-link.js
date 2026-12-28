let wanted = null;
/** What the members' list should open with: `{ id }`, `{ role }` or `{ add: true }`. */
export const openMember = (who) => (wanted = who);
export const wantedMember = () => wanted;

let plan = null;
/** Opens the "new appointment" window when the calendar opens, perhaps with a blogger already chosen: `{ blogger }`. */
export const planFor = (who) => (plan = who);
export const takePlan = () => {
  const x = plan;
  plan = null;
  return x;
};

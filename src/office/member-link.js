let wanted = null;
/** What the members' list should open with: `{ id }`, `{ role }` or `{ add: true }`. */
export const openMember = (who) => (wanted = who);
export const wantedMember = () => wanted;

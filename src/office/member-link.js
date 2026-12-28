let wanted = null;
/** The member to show first when the members' list opens: `{ id, name }`. */
export const openMember = (who) => (wanted = who);
export const wantedMember = () => wanted;

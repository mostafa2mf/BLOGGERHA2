import { useEffect, useState } from 'react';
import { useApp } from '../lib/app.jsx';
import { hasTicket } from '../lib/server.js';
import { useMember } from '../member/server.js';
import Frame from './Frame.jsx';
import Status from './Status.jsx';

/** In front of the sign-up and sign-in forms: who already asked sees the answer, and a signed-in member goes to their panel. */
export default function Door({ children }) {
  const { go } = useApp();
  const member = useMember();
  const [asked] = useState(hasTicket);
  const own = member.state === 'in' && !member.sample ? '/' + member.me.role.toLowerCase() : '';
  // only for someone who was already in when the page opened; the sign-in form moves on by itself
  const [first, setFirst] = useState(member.state);
  useEffect(() => {
    if (first === 'load' && member.state !== 'load') setFirst(member.state);
  }, [first, member.state]);
  const home = first === 'in' || first === 'load' ? own : '';
  useEffect(() => {
    if (home) go(home, null, true);
  }, [home, go]);
  if (asked) return <Status />;
  if (home || first === 'load') return <Frame plain stage quiet />;
  return children;
}

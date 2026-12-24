import { useEffect, useSyncExternalStore } from 'react';
import { Office, Shell, art, useApp } from '../lib/app.jsx';
import { addLetter, lettersOf, listen, readLetters } from '../lib/letters.js';
import Talk from './Talk.jsx';

const FILES = { picture: (name) => art[name], sample: true };

/** The sample member's conversation with the office. Members never write to each other. */
export default function Chat({ id, user, title, topics }) {
  const { t } = useApp();
  const messages = useSyncExternalStore(listen, () => lettersOf(user));
  useEffect(() => readLetters(user, user), [messages, user]);
  return (
    <Shell id={id} sub={t('پشتیبانی بلاگرها')} title={t(title)}>
      <div className="chat">
        <Office.Provider value={FILES}>
          <Talk me="sample" messages={messages} mine={(m) => m.sender_id === user} onSend={(m) => addLetter(user, user, m)} topics={topics} />
        </Office.Provider>
      </div>
    </Shell>
  );
}

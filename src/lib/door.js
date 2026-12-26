import { HOME, KEY, reason } from './server.js';

/** Every request a signed-in person makes. `seat` answers `{ token, id }`, or null when the session is over. */
export function door(seat, lost) {
  const OVER = 'نشستت تمام شد. دوباره وارد شو.';
  const send = async (path, options = {}, type = 'application/json') => {
    try {
      const who = await seat();
      if (!who) {
        lost(OVER);
        return { error: OVER };
      }
      const answer = await fetch(HOME + path, {
        ...options,
        headers: { apikey: KEY, Authorization: 'Bearer ' + who.token, 'Content-Type': type },
      });
      const data = await answer.json().catch(() => null);
      // The response belongs to the account which sent the request, even if
      // another account becomes active while it is in flight.
      // A refreshed token for the same account is still valid.
      const current = await seat();
      if (!current || current.id !== who.id) return { error: OVER };
      const said = data?.error || (!answer.ok && data?.message);
      // the server's own Persian sentences are shown as they are
      if (said) return { error: /[\u0600-\u06FF]/.test(said) ? said : reason({ status: answer.status || 400 }) };
      return answer.ok ? { data } : { error: reason({ status: answer.status }) };
    } catch (e) {
      return { error: reason(e) };
    }
  };
  const post = (path, body) => send(path, { method: 'POST', body: JSON.stringify(body) });
  const run = (name, args = {}) => post('/rest/v1/rpc/' + name, args);
  const signed = async (bucket, path) => {
    const { data } = await post(`/storage/v1/object/sign/${bucket}/` + path.split('/').map(encodeURIComponent).join('/'), { expiresIn: 300 });
    return data?.signedURL ? HOME + '/storage/v1' + data.signedURL : '';
  };
  return {
    run,
    /** Main door of the server: one action name and its details. */
    act: (action, payload = {}) => run('bloggerha', { action, payload }),
    read: (query) => send('/rest/v1/' + query),
    /** A private file's address, good for five minutes. */
    picture: (path) => signed('bloggerha', path),
    sound: (path) => signed('bloggerha-voice', path),
    /** Puts a file in the person's own folder. Answers `{ data: path }` or `{ error }`. */
    keep: async (blob, folder) => {
      const type = blob.type.split(';')[0];
      if (folder === 'review') {
        const { data, error } = await send('/functions/v1/review-image', { method: 'POST', body: blob }, type);
        return error ? { error } : { data: data.path };
      }
      const who = await seat();
      if (!who) return { error: OVER };
      const end = { 'image/jpeg': 'jpg', 'audio/mp4': 'm4a', 'audio/webm': 'webm', 'audio/ogg': 'ogg' }[type];
      const voice = folder === 'voice';
      const path = `${who.id}/${voice ? '' : folder + '/'}${crypto.randomUUID()}.${end}`;
      const { error } = await send(`/storage/v1/object/${voice ? 'bloggerha-voice' : 'bloggerha'}/${path}`, { method: 'POST', body: blob }, type);
      return error ? { error } : { data: path };
    },
  };
}

/** Sends one chat message with its photo or voice. The token stops a retry from arriving twice. */
export async function post(gate, m) {
  const args = { token: m.token, body: m.body || '', ...(m.id && { id: m.id }) };
  for (const kind of ['image', 'voice'])
    if (m[kind]) {
      // a file that already arrived is not sent again
      m.done ??= {};
      if (!m.done[kind]) {
        const { data, error } = await gate.keep(m[kind], kind === 'image' ? 'chat' : 'voice');
        if (error) return { error };
        m.done[kind] = data;
      }
      args[kind] = m.done[kind];
    }
  if (m.voice) args.seconds = m.seconds;
  return gate.run('member_experience', { op: 'send', args });
}

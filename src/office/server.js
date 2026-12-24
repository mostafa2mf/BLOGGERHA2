import { useSyncExternalStore } from 'react';
import { begin, pictureOf, reply } from './sample.js';
import { HOME, KEY, ask, reason, store } from '../lib/server.js';

/** The staff office's own link to the server. The server checks role, permissions and the second step on every request. */
const auth = store('bloggerha-office');
const call = (fn) => ask(fn, auth);

// ---- who is signed in: 'load', 'out', 'mfa' (password done, second step missing) or 'in'
let now = { state: __HASH__ ? 'out' : 'load', me: null };
const ears = new Set();
const tell = (next) => {
  now = next;
  ears.forEach((f) => f());
};
// the sample dashboard lasts as long as the tab
const TAB = 'bloggerha-office-sample';
const tab = (value) => {
  try {
    if (value === undefined) return window.sessionStorage.getItem(TAB);
    if (value) window.sessionStorage.setItem(TAB, '1');
    else window.sessionStorage.removeItem(TAB);
  } catch {
    /* then only until the page is reloaded */
  }
  return value;
};
export const startSample = () => {
  begin();
  tab(true);
  tell({ state: 'in', sample: true, me: { id: 'boss', role: 'ADMIN', name: 'مدیر اصلی', permissions: [] } });
};
export const useBoss = () =>
  useSyncExternalStore(
    (f) => {
      ears.add(f);
      return () => ears.delete(f);
    },
    () => now,
  );

const NEED = { Admin: 'approvals', Inbox: 'messages', Members: 'management', Stats: 'analytics' };
export const sectionsOf = (me) => [
  ...Object.keys(NEED).filter((id) => me.role === 'ADMIN' || me.permissions?.includes(NEED[id])),
  ...(me.role === 'ADMIN' ? ['History'] : []),
];

const headers = async () => {
  const { data } = await call((a) => a.getSession());
  const token = data?.session?.access_token;
  return token && { apikey: KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
};
const post = async (path, body) => {
  if (now.sample) return { data: await reply(body.action || body.op || path.split('/').at(-1), body.payload || body.args || {}) };
  try {
    const head = await headers();
    if (!head) {
      if (now.state === 'in') tell({ state: 'out', me: null, note: 'نشستت تمام شد. دوباره وارد شو.' });
      return { error: 'نشستت تمام شد. دوباره وارد شو.' };
    }
    const answer = await fetch(HOME + path, { method: 'POST', headers: head, body: JSON.stringify(body) });
    const data = await answer.json().catch(() => null);
    const said = data?.error || (!answer.ok && data?.message);
    // the server's own Persian sentences are shown as they are
    if (said) return { error: /[\u0600-\u06FF]/.test(said) ? said : reason({ status: answer.status || 400 }) };
    return answer.ok ? { data } : { error: reason({ status: answer.status }) };
  } catch (e) {
    return { error: reason(e) };
  }
};
/** Main door of the server: one action name and its details. */
export const act = (action, payload = {}) => post('/rest/v1/rpc/bloggerha', { action, payload });
export const look = (mode, more = {}) => act('adm_query', { mode, ...more });
export const run = (name, args = {}) => post('/rest/v1/rpc/' + name, args);

/** A picture's private address, good for five minutes. */
export const picture = async (path) => {
  if (now.sample) return pictureOf(path);
  const { data } = await post('/storage/v1/object/sign/bloggerha/' + path.split('/').map(encodeURIComponent).join('/'), { expiresIn: 300 });
  return data?.signedURL ? HOME + '/storage/v1' + data.signedURL : '';
};

const out = async (note, scope = 'local') => {
  if (now.sample) {
    tab(false);
    tell({ state: 'out', me: null });
    return;
  }
  await call((a) => a.signOut({ scope }));
  tell({ state: 'out', me: null, note });
};
export const leave = () => out();
export const leaveAll = () => out('از همه دستگاه‌ها خارج شدی.', 'global');

export async function check() {
  if (tab() && !/type=recovery/.test(window.location.hash)) {
    startSample();
    return;
  }
  if (__HASH__) return;
  const { data } = await call((a) => a.getSession());
  if (!data?.session) {
    tell({ state: 'out', me: null, note: now.note });
    return;
  }
  const { data: me, error } = await act('me');
  if (error) {
    tell({ state: 'out', me: null, note: error });
    return;
  }
  if (!['ADMIN', 'STAFF'].includes(me.role) || me.status !== 'ACTIVE') {
    await out('این حساب به دفتر مدیریت دسترسی ندارد.');
    return;
  }
  const { data: level } = await call((a) => a.mfa.getAuthenticatorAssuranceLevel());
  tell({ state: level?.currentLevel === 'aal2' ? 'in' : 'mfa', me });
}
export async function enter(email, password) {
  const { error } = await call((a) => a.signInWithPassword({ email: email.trim().toLowerCase(), password }));
  if (error) return error;
  await check();
  return now.state === 'out' ? now.note : '';
}

/** The second step: an app's code. The first time, gives the picture to scan. */
export async function secondStep() {
  const { data, error } = await call((a) => a.mfa.listFactors());
  if (error) return { error };
  const ready = data.totp?.[0];
  if (ready) return { id: ready.id };
  // leftovers of an unfinished setup would block a new one
  for (const old of (data.all || []).filter((f) => f.status !== 'verified')) await call((a) => a.mfa.unenroll({ factorId: old.id }));
  const made = await call((a) => a.mfa.enroll({ factorType: 'totp', friendlyName: 'bloggerha-office', issuer: 'Bloggerha' }));
  if (made.error) return { error: made.error };
  return { id: made.data.id, qr: made.data.totp.qr_code, secret: made.data.totp.secret };
}
export async function confirmStep(factorId, code) {
  const { error } = await call((a) => a.mfa.challengeAndVerify({ factorId, code }));
  if (error) return error;
  await check();
  return '';
}
export const askReset = (email) =>
  call((a) => a.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: window.location.origin + '/admin/login' }));
/** Opens the emailed reset link when it was pasted here. Takes the link itself, or the address it led to. */
export async function openLink(text) {
  const all = new URLSearchParams(
    text
      .trim()
      .replace(/^[^?#]*[?#]/, '')
      .replace(/#/g, '&'),
  );
  const bad = 'این لینک درست نیست. کل لینک داخل ایمیل را کپی کن.';
  let answer;
  if (all.get('access_token') && all.get('refresh_token'))
    answer = await call((a) => a.setSession({ access_token: all.get('access_token'), refresh_token: all.get('refresh_token') }));
  else if (all.get('token') || all.get('token_hash'))
    answer = await call((a) => a.verifyOtp({ token_hash: all.get('token_hash') || all.get('token'), type: 'recovery' }));
  else return bad;
  if (answer.error) return answer.code === 'otp_expired' ? 'این لینک قبلاً باز شده یا وقتش گذشته. یکی تازه بگیر.' : answer.error;
  await check();
  return now.state === 'out' ? now.note : '';
}
export const newPassword = (password) => call((a) => a.updateUser({ password }));

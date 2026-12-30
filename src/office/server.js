import { useSyncExternalStore } from 'react';
import { enrol, pictureOf, serve } from '../lib/world.js';
import { addMember, ask, askReset as askMember, care, store } from '../lib/server.js';
import { door, post } from '../lib/door.js';

/** The staff office's own link to the server. The server checks role, permissions and the second step on every request. */
const auth = store('bloggerha-office');
const call = (fn) => ask(fn, auth);
// only proves the current password; its session is never kept and is closed at once
const proof = store('bloggerha-office-proof', false);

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
  tab(true);
  tell({ state: 'in', sample: true, me: { id: 'boss', role: 'ADMIN', status: 'ACTIVE', name: 'مدیر اصلی', permissions: [] } });
};
export const useBoss = () =>
  useSyncExternalStore(
    (f) => {
      ears.add(f);
      return () => ears.delete(f);
    },
    () => now,
  );

const NEED = { Admin: 'approvals', Visits: 'approvals', Inbox: 'messages', Members: 'management', Stats: 'analytics' };
export const sectionsOf = (me) => [
  ...Object.keys(NEED).filter((id) => me.role === 'ADMIN' || me.permissions?.includes(NEED[id])),
  ...(me.role === 'ADMIN' ? ['History'] : []),
];

const gate = door(
  async () => {
    const { data } = await call((a) => a.getSession());
    return data?.session && { token: data.session.access_token, id: data.session.user.id };
  },
  (note) => now.state === 'in' && tell({ state: 'out', me: null, note }),
);
export const run = (name, args = {}) => (now.sample ? serve('boss', name, args) : gate.run(name, args));
export const act = (action, payload = {}) => run('bloggerha', { action, payload });
export const look = (mode, more = {}) => act('adm_query', { mode, ...more });
export const picture = (path) => (now.sample ? pictureOf(path) : gate.picture(path));
export const sound = (path) => gate.sound(path);
export const write = (m) => (now.sample ? serve('boss', 'letter', m) : post(gate, m));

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

/** The staff email last used on this device, so it need not be typed again. */
export const lastMail = (value) => {
  try {
    if (value) window.localStorage.setItem('bloggerha-office-mail', value);
    return window.localStorage.getItem('bloggerha-office-mail') || '';
  } catch {
    return '';
  }
};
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
  if (error || !me || me.id !== data.session.user.id) {
    tell({ state: 'out', me: null, note: error || 'نشست معتبر نیست.' });
    return;
  }
  if (!['ADMIN', 'STAFF'].includes(me.role) || me.status !== 'ACTIVE') {
    const whose = { BLOGGER: 'این ایمیل مال حساب بلاگر است، نه مدیر. ایمیل مدیر را بنویس.', BUSINESS: 'این ایمیل مال حساب کسب‌وکار است، نه مدیر. ایمیل مدیر را بنویس.' };
    await out(whose[me.role] || 'این حساب به دفتر مدیریت دسترسی ندارد.');
    return;
  }
  lastMail(data.session.user.email);
  const { data: level } = await call((a) => a.mfa.getAuthenticatorAssuranceLevel());
  // the second step is asked only of someone who turned it on
  const passed = level?.currentLevel === 'aal2' || level?.nextLevel !== 'aal2';
  // came in through the emailed link in the last two hours: may set a new password without the old one
  const mailed = (level?.currentAuthenticationMethods || []).some((x) => ['otp', 'recovery'].includes(x.method) && x.timestamp > Date.now() / 1000 - 7200);
  tell({ state: passed ? 'in' : 'mfa', me, mailed });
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
  const ready = (data.totp || []).map((f) => f.id);
  if (ready.length) return { id: ready };
  // leftovers of an unfinished setup would block a new one
  for (const old of (data.all || []).filter((f) => f.status !== 'verified')) await call((a) => a.mfa.unenroll({ factorId: old.id }));
  const made = await call((a) => a.mfa.enroll({ factorType: 'totp', friendlyName: 'bloggerha-office', issuer: 'Bloggerha' }));
  if (made.error) return { error: made.error };
  return { id: made.data.id, qr: made.data.totp.qr_code, secret: made.data.totp.secret, uri: made.data.totp.uri };
}
export async function confirmStep(factorId, code) {
  let error;
  // a code may come from the main phone or from the spare one
  for (const id of [factorId].flat()) {
    ({ error } = await call((a) => a.mfa.challengeAndVerify({ factorId: id, code })));
    if (!error) break;
  }
  if (error) return error;
  await check();
  return '';
}

// ---- the signed-in admin's own account
let sampleApps = [{ id: 'one', name: 'گوشی اصلی', at: '2026-12-27T21:55:00Z' }];
export async function apps() {
  if (now.sample) return { data: sampleApps };
  const { data, error } = await call((a) => a.mfa.listFactors());
  return error ? { error } : { data: (data.totp || []).map((f) => ({ id: f.id, name: f.friendly_name, at: f.created_at })) };
}
/** Starts a spare authenticator app, so a lost phone does not lock the office. */
export async function addApp() {
  if (now.sample) return { id: 'two', secret: 'SAMPLE', uri: '' };
  const { data } = await call((a) => a.mfa.listFactors());
  for (const old of (data?.all || []).filter((f) => f.status !== 'verified')) await call((a) => a.mfa.unenroll({ factorId: old.id }));
  const made = await call((a) => a.mfa.enroll({ factorType: 'totp', friendlyName: 'bloggerha-spare-' + Date.now().toString(36), issuer: 'Bloggerha' }));
  if (made.error) return { error: made.error };
  return { id: made.data.id, qr: made.data.totp.qr_code, secret: made.data.totp.secret, uri: made.data.totp.uri };
}
export async function proveApp(id, code) {
  if (now.sample) {
    sampleApps = [...sampleApps, { id, name: 'گوشی پشتیبان', at: new Date().toISOString() }];
    return '';
  }
  return (await call((a) => a.mfa.challengeAndVerify({ factorId: id, code }))).error || '';
}
export async function dropApp(id) {
  if (now.sample) {
    sampleApps = sampleApps.filter((x) => x.id !== id);
    return '';
  }
  return (await call((a) => a.mfa.unenroll({ factorId: id }))).error || '';
}
/** Asks for the current password first, then signs every other device out. */
export async function changePassword(old, next) {
  if (now.sample) return '';
  const { data } = await call((a) => a.getUser());
  if (!data?.user) return 'دوباره وارد شو و باز امتحان کن.';
  const known = await ask((a) => a.signInWithPassword({ email: data.user.email, password: old }), proof);
  if (known.error) return known.code === 'invalid_credentials' ? 'رمز فعلی درست نیست.' : known.error;
  await ask((a) => a.signOut({ scope: 'local' }), proof);
  return (await newPassword(next)).error || '';
}
export const leaveOthers = async () => (now.sample ? '' : (await call((a) => a.signOut({ scope: 'others' }))).error || '');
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
export async function newPassword(password) {
  const answer = await call((a) => a.updateUser({ password }));
  // whoever else was signed in with the old password is out
  if (!answer.error) await call((a) => a.signOut({ scope: 'others' }));
  return answer;
}

/** Sends a member the email that lets them choose a new password. The office never sees a password. */
export const sendReset = async (email) => (now.sample ? '' : (await askMember(email)).error || '');
/** `{ op: 'state' }` or `{ op: 'key', id }`: see lib/server.js. */
export async function memberCare(body) {
  if (now.sample) return { data: body.op === 'mailkey' ? { ok: true } : body.op === 'key' ? { password: 'Sahar-4826-golabi' } : { mail: true } };
  const { data } = await call((a) => a.getSession());
  return care(body, data?.session?.access_token);
}
/** Every member, newest first, up to 500. */
export async function everyone() {
  let rows = [];
  for (let page = 0; page < 25; page += 1) {
    const { data, error } = await look('members', { page });
    if (error) return { error };
    rows = [...rows, ...data.rows.filter((r) => !rows.some((x) => x.id === r.id))];
    if (!data.has_more) return { data: { rows } };
  }
  return { data: { rows, more: true } };
}

/** Adds a member who can sign in at once, with the password shown to the office. */
export async function add(who, password) {
  if (now.sample) return { data: { id: enrol(who, 'ACTIVE') } };
  const { data } = await call((a) => a.getSession());
  return addMember(who, password, data?.session?.access_token);
}

/**
 * The link to the real server (Supabase project bloggerha-live). Only public values are here; the database's own rules
 * decide who may do what. The address and key are safe to publish, and a secret key must never be added to this file.
 */
export const HOME = 'https://ktlwqompeiefndufwovx.supabase.co';
export const KEY = 'sb_publishable_3pi74rRo5NUXxfVNDi7P_g_-wbx7YBw';

/** Whether anyone may sign up for real. Until then the owner can try it by opening any page once on a device with ?live=1. */
const OPEN = false;
const FLAG = 'bloggerha-live';

const shelf = (key, value) => {
  try {
    if (value === undefined) return window.localStorage.getItem(key);
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* the value then lasts for this page only */
  }
  return value;
};
const asked = new URLSearchParams(window.location.search).get('live');
if (asked === '1') shelf(FLAG, '1');
if (asked === '0') shelf(FLAG, null);
// a device with a real request keeps to the real server
if (/^[0-9a-f]{64}$/.test(shelf('bloggerha-ticket') || '')) shelf(FLAG, '1');
/** Signing in and resetting a password always reach the real server; ?live=0 shows the sample only. */
export const live = !__HASH__ && asked !== '0';
/** Signing up reaches it only when it is open, or on the owner's devices. */
export const joining = live && (OPEN || shelf(FLAG) === '1' || asked === '1');

/** One sign-in store. Members and staff keep theirs apart. */
export const store = (name, lasting = true) => {
  let made;
  return () =>
    (made ??= import('@supabase/auth-js').then(
      ({ AuthClient }) =>
        new AuthClient({
          url: HOME + '/auth/v1',
          headers: { apikey: KEY },
          storageKey: name,
          persistSession: lasting,
          autoRefreshToken: lasting,
          detectSessionInUrl: lasting,
          flowType: 'implicit',
        }),
    ));
};
const auth = store('bloggerha-auth');

const SAY = {
  invalid_credentials: 'ایمیل یا رمز درست نیست.',
  email_not_confirmed: 'درخواستت هنوز منتظر تأیید مدیر است. بعد از تأیید، با همین ایمیل و رمز وارد می‌شوی.',
  otp_expired: 'کد درست نیست یا وقتش گذشته.',
  over_email_send_rate_limit: 'سقف ایمیل این ساعت پر شد. یک ساعت دیگر دوباره بزن، یا از پشتیبانی رمز تازه بگیر.',
  over_request_rate_limit: 'تلاش‌ها زیاد شد. چند دقیقه صبر کن.',
  weak_password: 'این رمز راحت حدس زده می‌شود.',
  same_password: 'رمز تازه باید با رمز قبلی فرق کند.',
  mfa_verification_failed: 'کد درست نیست یا وقتش گذشته.',
  mfa_challenge_expired: 'کد درست نیست یا وقتش گذشته.',
  reauthentication_needed: 'برای امنیت، یک بار خارج و دوباره وارد شو، بعد رمز را عوض کن.',
  insufficient_aal: 'اول کد دومرحله‌ای را بزن.',
  signup_disabled: 'ثبت‌نام فعلاً بسته است.',
  email_address_invalid: 'این ایمیل پذیرفته نمی‌شود.',
};
/** Every server answer becomes one plain Persian sentence. */
export const reason = (e) => {
  const text = e?.message || '';
  if (SAY[e?.code]) return SAY[e.code];
  if (/توسط ادمین تأیید نشده/.test(text)) return SAY.email_not_confirmed;
  if (/سقف درخواست/.test(text)) return 'با این شماره چند بار درخواست داده‌ای. فردا دوباره تلاش کن.';
  if (e?.status === 429) return SAY.over_request_rate_limit;
  if (!e?.status || [502, 503, 504].includes(e.status)) return 'به سرور وصل نشدیم. اینترنتت را ببین و دوباره بزن.';
  return 'سرور درخواست را نپذیرفت. اطلاعات را مرور کن و دوباره بفرست.';
};
/** Runs one request. Answers `{ data }` or `{ error }` with a sentence to show, and never throws. */
export const ask = async (fn, from = auth) => {
  try {
    const { data, error } = await fn(await from());
    return error ? { error: reason(error), code: error.code } : { data };
  } catch (e) {
    return { error: reason(e) };
  }
};

// the server's own names for the categories, so campaign matching works
const KIND = {
  'غذا و کافه': 'غذا و رستوران',
  شیرینی: 'غذا و رستوران',
  'کافه و رستوران': 'غذا و رستوران',
  قنادی: 'غذا و رستوران',
  سفر: 'اقامت و گردشگری',
  'سبک زندگی': 'لایف‌استایل',
  اقامتگاه: 'اقامت و گردشگری',
  زیبایی: 'زیبایی و مد',
};

/** The panel a signed-in member of this device goes to when the app opens. */
export const ownPanel = (value) => shelf('bloggerha-panel', value);

const TICKET = 'bloggerha-ticket';
const keepTicket = (value) => {
  try {
    if (value === undefined) return window.localStorage.getItem(TICKET) || '';
    if (value) window.localStorage.setItem(TICKET, value);
    else window.localStorage.removeItem(TICKET);
  } catch {
    /* the answer can then be seen by signing in */
  }
  return value || '';
};
const realTicket = (x) => /^[0-9a-f]{64}$/.test(x);
export const hasTicket = () => !!keepTicket();
export const dropTicket = () => keepTicket('');
let fresh = null;

/** One open request to the server: no session, only the public key. */
const open = async (path, body, token) => {
  try {
    const answer = await fetch(HOME + path, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
      body: JSON.stringify(body),
    });
    const data = await answer.json().catch(() => null);
    if (data?.error) return { error: /[\u0600-\u06FF]/.test(data.error) ? data.error : reason({ status: answer.status || 400 }) };
    return answer.ok ? { data } : { error: reason({ status: answer.status }) };
  } catch (e) {
    return { error: reason(e) };
  }
};
/** The form's fields in the server's own shape. */
export const shape = (role, f) => {
  const blogger = role === 'blogger';
  return {
    role: blogger ? 'BLOGGER' : 'BUSINESS',
    name: (blogger ? f.name : f.person).trim(),
    email: f.email.trim().toLowerCase(),
    details: {
      phone: '+98' + f.phone,
      city: f.city.trim(),
      category: KIND[f.kind] || f.kind,
      instagram: `https://www.instagram.com/${f.page}/`,
      ...(blogger ? { followers: String(f.fans) } : { brand: f.name.trim(), address: f.addr.trim() }),
    },
  };
};
/** Asks for membership. The account opens when the office approves it. */
export async function join(role, f, password) {
  const who = shape(role, f);
  if (!joining) {
    const { enrol } = await import('./world.js');
    keepTicket(enrol(who));
    return {};
  }
  const ticket = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join('');
  const answer = await open('/functions/v1/member-join', { ...who, password, ticket });
  if (!answer.error) {
    keepTicket(ticket);
    fresh = { email: who.email, password };
  }
  return answer;
}
/** The office adds a member who may sign in at once. `token` is the staff member's own session. */
export const addMember = (who, password, token) => open('/functions/v1/member-join', { ...who, password, staff: true }, token);

/** What became of the request sent from this device: `{ role, status, name, reason, field }`, or null. */
export async function joinStatus() {
  const ticket = keepTicket();
  if (!ticket) return { data: null };
  if (realTicket(ticket)) return open('/rest/v1/rpc/join_status_v1', { ticket });
  const { profileOf } = await import('./world.js');
  const p = profileOf(ticket);
  return { data: p ? { ...p, sample: p.id } : null };
}
/** After the approval, the page that sent the form goes in by itself. The password was only ever in this page's memory. */
export async function enterFresh() {
  const who = fresh;
  fresh = null;
  return !!who && !(await signIn(who.email, who.password)).error;
}
export async function correctJoin(value) {
  if (realTicket(keepTicket())) return open('/rest/v1/rpc/join_correct_v1', { ticket: keepTicket(), value });
  const { correct } = await import('./world.js');
  correct(keepTicket(), value);
  return {};
}

// ---- Face ID and fingerprint, once the server has them switched on
let able;
export const faceReady = () =>
  (able ??= !live || !window.PublicKeyCredential
    ? Promise.resolve(false)
    : fetch(HOME + '/auth/v1/settings', { headers: { apikey: KEY } })
        .then((r) => r.json())
        .then((x) => !!x.passkeys_enabled)
        .catch(() => false));
const faceWords = async (fn) => {
  const answer = await ask(fn);
  return answer.error ? { error: /closed|abort|cancel|NotAllowed/i.test(answer.code || '') ? 'چهره یا اثر انگشت تأیید نشد. دوباره بزن.' : answer.error } : answer;
};
export const faceIn = () => faceWords((a) => a.signInWithPasskey());
export const faceSave = () => faceWords((a) => a.registerPasskey());

export const signIn = (email, password) => ask((a) => a.signInWithPassword({ email: email.trim().toLowerCase(), password }));
export const signOut = () => ask((a) => a.signOut({ scope: 'local' }));
/** Our own mail first. The database's own mail, which may send only a few an hour, is the way back. */
export async function askReset(email) {
  const to = email.trim().toLowerCase();
  const { data, error } = await open('/functions/v1/member-care', { op: 'reset', email: to });
  if (data?.ok) return { data };
  if (error && /زیاد|درست نیست/.test(error)) return { error };
  return ask((a) => a.resetPasswordForEmail(to, { redirectTo: window.location.origin + '/reset-password' }));
}
/** Opens the link of our own mail. Asked only when the new password is sent, so a mail scanner cannot use it up. */
export const openReset = (token_hash) => ask((a) => a.verifyOtp({ token_hash, type: 'recovery' }));
/** For the main admin only: `state` tells whether mail is connected, `key` gives a member a new password, shown once. */
export const care = (body, token) => open('/functions/v1/member-care', body, token);
export const newPassword = (password) => ask((a) => a.updateUser({ password }));

/** The session behind a member's requests, or null. */
export const member = {
  seat: async () => {
    const { data } = await ask((a) => a.getSession());
    return data?.session ? { token: data.session.access_token, id: data.session.user.id } : null;
  },
};
/** The signed-in member as the server knows them, or null. */
export async function memberStatus() {
  const { data, error } = await ask((a) => a.getSession());
  if (error) return { error };
  const token = data?.session?.access_token;
  if (!token) return { me: null };
  try {
    const answer = await fetch(HOME + '/rest/v1/profiles?select=role,status,name,reason', {
      headers: { apikey: KEY, Authorization: 'Bearer ' + token },
    });
    if (!answer.ok) return { error: reason({ status: answer.status }) };
    return { me: (await answer.json())[0] || null };
  } catch (e) {
    return { error: reason(e) };
  }
}

/**
 * The link to the real server (Supabase project bloggerha-live). Only public values are here; the database's own rules
 * decide who may do what. The address and key are safe to publish, and a secret key must never be added to this file.
 */
export const HOME = 'https://ktlwqompeiefndufwovx.supabase.co';
export const KEY = 'sb_publishable_3pi74rRo5NUXxfVNDi7P_g_-wbx7YBw';

/** Open to everyone. Until then the owner can try it by opening any page once with ?live=1 (and ?live=0 to leave). */
const OPEN = false;
const FLAG = 'bloggerha-live';
const MAIL = 'bloggerha-mail';

const shelf = (key, value) => {
  try {
    if (value === undefined) return window.sessionStorage.getItem(key);
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch {
    /* the value then lasts for this page only */
  }
  return value;
};
const asked = new URLSearchParams(window.location.search).get('live');
if (asked === '1') shelf(FLAG, '1');
if (asked === '0') shelf(FLAG, null);
// links in the server's emails come back with their own marks in the address
const fromMail = /[#&](access_token|error_code)=/.test(window.location.hash);
export const live = !__HASH__ && (OPEN || shelf(FLAG) === '1' || asked === '1' || fromMail);

/** One sign-in store. Members and staff keep theirs apart. */
export const store = (name) => {
  let made;
  return () =>
    (made ??= import('@supabase/auth-js').then(
      ({ AuthClient }) =>
        new AuthClient({
          url: HOME + '/auth/v1',
          headers: { apikey: KEY },
          storageKey: name,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'implicit',
        }),
    ));
};
const auth = store('bloggerha-auth');

const SAY = {
  invalid_credentials: 'ایمیل یا رمز درست نیست.',
  email_not_confirmed: 'اول ایمیلت را تأیید کن.',
  otp_expired: 'کد درست نیست یا وقتش گذشته.',
  over_email_send_rate_limit: 'سقف ایمیل این ساعت پر شد. یک ساعت دیگر دوباره بزن.',
  over_request_rate_limit: 'تلاش‌ها زیاد شد. چند دقیقه صبر کن.',
  weak_password: 'این رمز راحت حدس زده می‌شود.',
  same_password: 'رمز تازه باید با رمز قبلی فرق کند.',
  mfa_verification_failed: 'کد درست نیست یا وقتش گذشته.',
  mfa_challenge_expired: 'کد درست نیست یا وقتش گذشته.',
  signup_disabled: 'ثبت‌نام فعلاً بسته است.',
  email_address_invalid: 'این ایمیل پذیرفته نمی‌شود.',
};
/** Every server answer becomes one plain Persian sentence. */
export const reason = (e) => {
  const text = e?.message || '';
  if (SAY[e?.code]) return SAY[e.code];
  if (/توسط ادمین تأیید نشده/.test(text)) return 'عضویتت هنوز تأیید نشده. نتیجه با ایمیل خبر داده می‌شود.';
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
  اقامتگاه: 'اقامت و گردشگری',
  زیبایی: 'زیبایی و مد',
};

export const mailNow = () => shelf(MAIL) || '';

export async function join(role, f, password) {
  const blogger = role === 'blogger';
  const email = f.email.trim().toLowerCase();
  const details = {
    phone: '+98' + f.phone,
    city: f.city.trim(),
    category: KIND[f.kind] || f.kind,
    instagram: `https://www.instagram.com/${f.page}/`,
    ...(blogger ? { followers: String(f.fans) } : { brand: f.name.trim(), address: f.addr.trim() }),
  };
  const answer = await ask((a) =>
    a.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin + '/membership-status',
        data: { role: blogger ? 'BLOGGER' : 'BUSINESS', name: (blogger ? f.name : f.person).trim(), details },
      },
    }),
  );
  if (!answer.error) shelf(MAIL, email);
  return answer;
}
export const confirmMail = async (email, token) => {
  const answer = await ask((a) => a.verifyOtp({ email, token, type: 'signup' }));
  if (!answer.error) shelf(MAIL, null);
  return answer;
};
export const resendMail = (email) =>
  ask((a) => a.resend({ type: 'signup', email, options: { emailRedirectTo: window.location.origin + '/membership-status' } }));
export const signIn = (email, password) => ask((a) => a.signInWithPassword({ email: email.trim().toLowerCase(), password }));
export const signOut = () => ask((a) => a.signOut({ scope: 'local' }));
export const askReset = (email) =>
  ask((a) => a.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: window.location.origin + '/reset-password' }));
export const newPassword = (password) => ask((a) => a.updateUser({ password }));

/** The session behind a member's requests, or null. */
export const member = {
  seat: async () => {
    const { data } = await ask((a) => a.getSession());
    return data?.session ? { token: data.session.access_token, id: data.session.user.id } : null;
  },
};
/** Nothing of the person stays on a shared device. */
export const askLeave = () => shelf(MAIL, null);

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

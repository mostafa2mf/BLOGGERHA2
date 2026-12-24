import { art } from '../lib/art.js';

/**
 * A stand-in for the server, so the sample dashboard is the real one with invented people. It answers the same
 * requests and keeps its changes until the page is reloaded.
 */
const HOUR = 3600000;
const at = (hours) => new Date(Date.now() - hours * HOUR).toISOString();
const person = (id, name, role, status, hours, details = {}, more = {}) => ({
  id,
  role,
  status,
  name,
  email: id + '@example.com',
  details: { phone: '+989120000000', city: 'تهران', category: 'غذا و رستوران', ...details },
  images: [],
  reason: '',
  permissions: [],
  created_at: at(hours),
  ...more,
});
const ig = (x) => `https://www.instagram.com/${x}/`;
const campaign = (id, title, business_name, hours, ahead, more = {}) => ({
  id,
  title,
  business_name,
  offer: 'شام دو نفره',
  requirements: 'یک پست و سه استوری',
  city: 'تهران',
  address: 'خیابان ایرانشهر، پلاک ۱۲',
  capacity: 8,
  min_followers: 20000,
  description: '',
  images: ['dinner'],
  starts_at: at(-ahead),
  ends_at: at(-ahead - 3),
  created_at: at(hours),
  status: 'PENDING',
  reserved: 0,
  ...more,
});

let db;
export function begin() {
  const people = [
    person('raha', 'رها فرهمند', 'BLOGGER', 'PENDING', 30, { instagram: ig('raha.sample'), followers: '25000' }),
    person('atra', 'آترا', 'BUSINESS', 'PENDING', 6, { brand: 'آترا', address: '', category: 'زیبایی و مد' }),
    person('pouya', 'پویا دانش', 'BLOGGER', 'PENDING', 4, { instagram: ig('pouya.sample'), followers: '61000', city: 'اصفهان' }),
    person('nilou', 'نیلوفر رستگار', 'BLOGGER', 'ACTIVE', 2400, { instagram: ig('niloufar.sample'), followers: '48000' }),
    person('kian', 'کیان مهرجو', 'BLOGGER', 'ACTIVE', 2900, { instagram: ig('kian.sample'), followers: '120000', city: 'شیراز' }),
    person('anar', 'کافه باغ انار', 'BUSINESS', 'ACTIVE', 3100, { brand: 'کافه باغ انار', address: 'خیابان ایرانشهر، پلاک ۱۲' }),
    person('naroon', 'رستوران نارون', 'BUSINESS', 'ACTIVE', 4100, { brand: 'رستوران نارون', address: 'نیاوران، کوچه بهار' }),
    person('mani', 'مانی آذر', 'BLOGGER', 'ACTIVE', 1200, { instagram: ig('mani.sample'), followers: '33000' }),
  ];
  const staff = [
    person('boss', 'مدیر اصلی', 'ADMIN', 'ACTIVE', 5000),
    person('shima', 'شیما وکیلی', 'STAFF', 'ACTIVE', 2000, {}, { permissions: ['messages'] }),
    person('behrad', 'بهراد نامی', 'STAFF', 'ACTIVE', 1800, {}, { permissions: ['approvals', 'analytics'] }),
  ];
  const wait = campaign('open2', 'شام افتتاح شعبه دوم', 'کافه باغ انار', 48, 330, { requirements: '' });
  db = {
    people,
    staff,
    cases: [
      { id: 'open2', kind: 'campaign', title: wait.title, created_at: wait.created_at, current: wait, proposed: null },
      {
        id: 'rev1',
        kind: 'review',
        title: 'سارا نیک‌پور',
        created_at: at(9),
        current: { rating: 5, body: 'اتاق رو به دریا و صبحانه عالی بود.', images: ['hotel', 'breakfast', 'qeshm', 'room'] },
        proposed: null,
      },
      {
        id: 'chg1',
        kind: 'profile',
        title: 'مانی آذر',
        created_at: at(1),
        current: people[7],
        proposed: { name: 'مانی آذر', details: { ...people[7].details, city: 'کرج' }, images: [] },
      },
    ],
    visits: [
      campaign('v1', 'تجربه منوی زمستانی', 'کافه باغ انار', 200, 21, { capacity: 6, reserved: 5 }),
      campaign('v2', 'شام ایرانی نارون', 'رستوران نارون', 220, 70, { capacity: 4, reserved: 4 }),
      campaign('v3', 'صبحانه آخر هفته', 'کافه باغ انار', 150, 160, { reserved: 5 }),
    ],
    chats: [
      ['kian', 'کیان مهرجو', 'BLOGGER', 3, 'سلام، امتیاز آخرم اشتباه حساب شده. بررسی می‌کنید؟'],
      ['naroon', 'رستوران نارون', 'BUSINESS', 0.7, 'می‌خواهیم ساعت شام را به ۲۰:۳۰ تغییر بدهیم.'],
      ['anar', 'کافه باغ انار', 'BUSINESS', null, 'ممنون، همین حالا اضافه می‌کنم.'],
    ].map(([user_id, name, kind, hours, body]) => ({
      id: 'c-' + user_id,
      user_id,
      name,
      kind,
      status: 'OPEN',
      assigned_to: null,
      needs_reply_since: hours && at(hours),
      messages: [
        { id: user_id + 1, conversation_id: 'c-' + user_id, sender_id: user_id, sender_name: name, body, created_at: at(hours || 26) },
        ...(hours
          ? []
          : [
              {
                id: user_id + 2,
                conversation_id: 'c-' + user_id,
                sender_id: 'boss',
                sender_name: 'مدیر اصلی',
                body: 'عالی، منتظریم.',
                created_at: at(25),
              },
            ]),
      ],
    })),
    notes: {},
    log: [
      ['USER_ACTIVE', 'بهراد نامی', '', 12],
      ['CAMPAIGN_REJECTED', 'بهراد نامی', 'تکراری است', 27],
      ['STAFF_UPDATE', 'مدیر اصلی', '', 28],
      ['REVIEW_CHANGES', 'شیما وکیلی', 'یک عکس تار است', 52],
    ].map(([action, actor_name, reason, hours], i) => ({ id: 'l' + i, action, actor_name, reason, created_at: at(hours) })),
    trash: [{ id: 't1', kind: 'campaign', title: 'شیرینی یلدا', created_at: at(50) }],
    n: 0,
  };
}

// what visitors of the sample site have sent on this device, and the way decisions go back to them
let bridge;
export const connect = (b) => {
  bridge = b;
};
function visitors() {
  const { signup, business, blogger, admin } = bridge?.get() || {};
  const done = (id) => (admin?.log || []).some((l) => l.id === id);
  const out = [];
  if (signup?.mailed && !done(8)) {
    const f = signup.f;
    const p = person('guest8', f.name || f.person, signup.role === 'business' ? 'BUSINESS' : 'BLOGGER', 'PENDING', 0, {
      city: f.city,
      category: f.kind,
      instagram: f.page && ig(f.page),
      followers: f.fans,
      brand: signup.role === 'business' ? f.name : undefined,
      address: f.addr,
    });
    out.push({ id: 'guest8', kind: 'user', title: p.name, created_at: p.created_at, current: p, proposed: null });
  }
  if (business?.sent && !done(7)) {
    const c = campaign('guest7', business.f.name, 'کافه باغ انار', 0, 200, { offer: business.f.gift });
    out.push({ id: 'guest7', kind: 'campaign', title: c.title, created_at: c.created_at, current: c, proposed: null });
  }
  if (blogger?.stage?.[2] === 'pending' && !done(9))
    out.push({
      id: 'guest9',
      kind: 'review',
      title: 'نیلوفر رستگار',
      created_at: at(0),
      current: { rating: 5, body: 'هتل ساحل', images: ['hotel', 'tea', 'breakfast', 'room'] },
      proposed: null,
    });
  return out;
}
const WORD = { ACTIVE: 'تأیید شد', APPROVED: 'تأیید شد', REJECTED: 'رد شد', CHANGES: 'برای اصلاح برگشت' };
const answer = (id, status) => id.startsWith('guest') && bridge?.log({ id: Number(id.slice(5)), what: WORD[status] });

const DAY = [3, 5, 2, 6, 4, 7, 5, 8, 3, 6, 9, 4, 7, 6];
const analytics = (days) => {
  const row = (i) => ({
    registrations: DAY[i % 14],
    campaigns: i % 3 === 0 ? 1 : 0,
    invitations: DAY[(i + 5) % 14] * 2,
    completed: Math.floor(DAY[(i + 5) % 14] * 0.9),
    attended: Math.floor(DAY[(i + 5) % 14] * 1.1),
  });
  const series = Array.from({ length: days }, (_, i) => ({ day: at((days - 1 - i) * 24).slice(0, 10), ...row(i) }));
  const sum = (k) => series.reduce((a, x) => a + x[k], 0);
  const keys = ['registrations', 'campaigns', 'invitations', 'completed', 'attended'];
  return {
    days,
    series,
    current: Object.fromEntries(keys.map((k) => [k, sum(k)])),
    previous: Object.fromEntries(keys.map((k) => [k, Math.round(sum(k) * 0.86)])),
    active_bloggers: 184,
    active_businesses: 46,
    pending: queue().length,
    statuses: [
      ['ATTENDED', 0.55],
      ['CONFIRMED', 0.2],
      ['REQUESTED', 0.16],
      ['CANCELLED', 0.09],
    ].map(([status, part]) => ({ status, count: Math.round(sum('invitations') * part) })),
    categories: [],
    leaders: [
      { name: 'کافه باغ انار', invitations: 24, completed: 21 },
      { name: 'رستوران نارون', invitations: 19, completed: 14 },
    ],
    generated_at: at(0),
  };
};
const queue = () =>
  [
    ...visitors(),
    ...db.people
      .filter((p) => p.status === 'PENDING')
      .map((p) => ({ id: p.id, kind: 'user', title: p.name, created_at: p.created_at, current: p, proposed: null })),
    ...db.cases,
  ].sort((a, b) => (a.created_at < b.created_at ? -1 : 1));

function look({ mode, search = '', ...p }) {
  const rows = (list, more) => ({ rows: list, has_more: false, ...more });
  if (mode === 'approvals') return rows(queue().filter((c) => (!p.kind || c.kind === p.kind) && c.title.includes(search)));
  if (mode === 'calendar') return rows(db.visits);
  if (mode === 'members')
    return rows(
      db.people.filter(
        (x) =>
          x.status !== 'DELETED' &&
          (x.name.includes(search) || x.email.includes(search)) &&
          (!p.role || x.role === p.role) &&
          (!p.status || x.status === p.status),
      ),
    );
  if (mode === 'member')
    return rows(db.notes[p.id] || [], { collaborations: [{ id: 'k', status: 'ATTENDED', campaign: { title: 'تجربه منوی زمستانی' } }] });
  if (mode === 'support')
    return rows(
      db.chats.filter((c) => c.name.includes(search) && (!p.status || c.status === p.status)),
      { staff: db.staff.map(({ id, name }) => ({ id, name })), notes: db.notes[p.id] || [] },
    );
  if (mode === 'analytics') return analytics(p.days);
  if (mode === 'history')
    return rows(
      db.log
        .filter((l) => l.created_at >= p.from && (l.actor_name + l.action).includes(search))
        .sort((a, b) => (a.created_at < b.created_at ? 1 : -1)),
    );
  return rows(db.trash);
}

export async function reply(action, p) {
  if (!db) begin();
  if (action === 'adm_query') return look(p);
  if (action === 'join_desk_v1')
    return {
      pending: queue().filter((c) => c.kind === 'user').length,
      cases: queue().length,
      unanswered: db.chats.filter((c) => c.needs_reply_since).length,
      rows: queue().map((c) => ({ id: c.id, verified: true })),
    };
  if (action === 'data') return { users: [...db.people, ...db.staff].filter((x) => x.name.includes(p.search || '')) };
  const chat = db.chats.find((c) => c.id === p.id);
  if (action === 'chat_get') return { messages: [...chat.messages] };
  if (action === 'chat_read') return {};
  db.n += 1;
  const write = (name, reason = '') => db.log.push({ id: 'x' + db.n, action: name, reason, actor_name: 'مدیر اصلی', created_at: at(0) });
  const who = [...db.people, ...db.staff].find((x) => x.id === p.id);
  if (action === 'decision') {
    answer(p.id, p.status);
    if (p.kind === 'user' && who) Object.assign(who, { status: p.status, reason: p.reason || '' });
    if (p.status === 'DELETED') db.trash.push({ id: 'd' + db.n, kind: 'user', title: who.name, created_at: at(0), who });
    db.cases = db.cases.filter((c) => c.id !== p.id);
    write(p.kind.toUpperCase() + '_' + p.status, p.reason);
  } else if (action === 'request_fix') {
    answer(p.id, 'CHANGES');
    if (who) Object.assign(who, { status: 'REJECTED', reason: p.reason });
    write('REGISTRATION_FIX_REQUESTED', p.reason);
  } else if (action === 'chat_send') {
    chat.messages.push({
      id: 'm' + db.n,
      conversation_id: chat.id,
      sender_id: 'boss',
      sender_name: 'مدیر اصلی',
      body: p.body,
      created_at: at(0),
    });
    chat.needs_reply_since = null;
  } else if (action === 'chat_archive') {
    chat.status = 'ARCHIVED';
    write('CHAT_ARCHIVE');
  } else if (action === 'adm_assign') {
    chat.assigned_to = p.staff_id || null;
    write('ADM_ASSIGN');
  } else if (action === 'adm_note') {
    (db.notes[p.id] ??= []).unshift({ id: 'n' + db.n, body: p.body, actor_name: 'مدیر اصلی', created_at: at(0) });
    write('ADM_NOTE');
  } else if (action === 'staff_update') {
    Object.assign(who, { status: p.status, permissions: p.permissions });
    write('STAFF_UPDATE');
  } else if (action === 'adm_restore') {
    const back = db.trash.find((x) => x.id === p.id);
    if (back?.who) back.who.status = 'BLOCKED';
    db.trash = db.trash.filter((x) => x.id !== p.id);
    write('ADM_RESTORE', p.reason);
  }
  return { ok: true };
}
export const pictureOf = (name) => art[name] || art.cafe;

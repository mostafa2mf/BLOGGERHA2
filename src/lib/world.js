import { art } from './art.js';
import { planOf } from './world-plan.js';
import { addLetter, lettersOf, readLetters } from './letters.js';

/**
 * The sample version's own small server, with invented people. All three panels work on it, with the rules of the
 * real one, so a request sent as a blogger reaches the sample office. It lives on this device and starts afresh daily.
 */
const HOUR = 3600000;
const DAY = 24 * HOUR;
const KEY = 'bloggerha-world-2';
const SHIFT = 3.5 * HOUR;
const at = (hours) => new Date(Date.now() - hours * HOUR).toISOString();
export const tehranDay = (iso) => new Date(+new Date(iso) + SHIFT).toISOString().slice(0, 10);
const on = (days, hour) => new Date(`${tehranDay(Date.now() + days * DAY)}T${hour}:00+03:30`).toISOString();
const ig = (x) => `https://www.instagram.com/${x}/`;
export const SEATS = 2;
export const LEAST = 150000;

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
const plan = (stories, reels, posts, days = 7) =>
  `\n\nجزئیات برنامه:\nتعداد استوری: ${stories}\nتعداد ریلز: ${reels}\nتعداد پست: ${posts}\nمهلت انتشار (روز): ${days}`;

function seed() {
  const people = [
    person('raha', 'رها فرهمند', 'BLOGGER', 'PENDING', 30, { instagram: ig('raha.sample'), followers: '165000' }),
    person('atra', 'آترا', 'BUSINESS', 'PENDING', 6, { brand: 'آترا', address: '', category: 'زیبایی و مد' }),
    person('pouya', 'پویا دانش', 'BLOGGER', 'PENDING', 4, { instagram: ig('pouya.sample'), followers: '210000' }),
    person('nilou', 'نیلوفر رستگار', 'BLOGGER', 'ACTIVE', 2400, { instagram: ig('niloufar.sample'), followers: '248000', category: 'لایف‌استایل' }, { images: ['rose', 'cafe', 'tea'] }),
    person('kian', 'کیان مهرجو', 'BLOGGER', 'ACTIVE', 2900, { instagram: ig('kian.sample'), followers: '320000' }),
    person('mani', 'مانی آذر', 'BLOGGER', 'ACTIVE', 1200, { instagram: ig('mani.sample'), followers: '183000', category: 'لایف‌استایل' }),
    person('anar', 'سارا امینی', 'BUSINESS', 'ACTIVE', 3100, { brand: 'کافه باغ انار', address: 'خیابان ایرانشهر، پلاک ۱۲', instagram: ig('anar.sample') }, { images: ['cafe', 'tea'] }),
    person('naroon', 'رستوران نارون', 'BUSINESS', 'ACTIVE', 4100, { brand: 'رستوران نارون', address: 'نیاوران، کوچه بهار' }),
    person('roz', 'کافه رُز', 'BUSINESS', 'ACTIVE', 2100, { brand: 'کافه رُز', address: 'خیابان لارستان' }),
    person('mahan', 'خانه زیبایی ماهان', 'BUSINESS', 'ACTIVE', 1900, { brand: 'خانه زیبایی ماهان', address: 'سعادت‌آباد، میدان کاج', category: 'زیبایی و مد' }),
    person('sahar', 'هتل سحر', 'BUSINESS', 'ACTIVE', 1500, { brand: 'هتل سحر', address: 'خیابان طالقانی', category: 'اقامت و گردشگری' }),
  ];
  const staff = [
    person('boss', 'مدیر اصلی', 'ADMIN', 'ACTIVE', 5000),
    person('shima', 'شیما وکیلی', 'STAFF', 'ACTIVE', 2000, {}, { permissions: ['messages'] }),
    person('behrad', 'بهراد نامی', 'STAFF', 'ACTIVE', 1800, {}, { permissions: ['approvals', 'analytics'] }),
  ];
  const camp = (id, business_id, title, category, offer, day, hour, images, work, more = {}) => {
    const host = people.find((p) => p.id === business_id);
    return {
      id,
      business_id,
      title,
      category,
      offer,
      campaign_type: 'تجربه حضوری',
      requirements: `نام مجموعه در محتوا تگ شود. @${business_id}.sample #بلاگرها #${host.details.brand.replaceAll(' ', '_')}${plan(...work)}`,
      description: '',
      city: 'تهران',
      address: host.details.address,
      capacity: SEATS,
      min_followers: LEAST,
      images,
      is_free: true,
      starts_at: on(day, hour),
      ends_at: new Date(+new Date(on(day, hour)) + 2 * HOUR).toISOString(),
      created_at: at(200 - day),
      status: 'ACTIVE',
      reason: '',
      ...more,
    };
  };
  const week = (id, days, ...rest) => days.map((d) => camp(`${id}-${d}`, rest[0], rest[1], rest[2], rest[3], d, ...rest.slice(4)));
  const camps = [
    ...week('winter', [1, 2, 3, 5], 'anar', 'تجربه منوی زمستانی', 'غذا و رستوران', 'میز دو نفره با منوی زمستانی', '18:30', ['cafe', 'tea', 'pastry'], [3, 0, 1]),
    ...week('brunch', [2, 4, 6], 'anar', 'صبحانه آخر هفته', 'غذا و رستوران', 'صبحانه کامل دو نفره', '10:00', ['breakfast', 'tea'], [2, 0, 1]),
    ...week('naroon', [1, 3, 4], 'naroon', 'شام ایرانی نارون', 'غذا و رستوران', 'شام دو نفره', '20:00', ['table'], [0, 1, 0]),
    ...week('roz', [2, 5], 'roz', 'عصرانه کافه رُز', 'کافه و شیرینی', 'عصرانه دو نفره', '17:00', ['rose', 'pastry'], [3, 0, 0]),
    ...week('skin', [3, 5, 6], 'mahan', 'مراقبت پوست ماهان', 'زیبایی و مد', 'یک جلسه مراقبت کامل پوست', '12:00', ['beauty'], [2, 1, 0]),
    ...week('night', [4, 6], 'sahar', 'یک شب در هتل سحر', 'اقامت و گردشگری', 'یک شب اقامت با صبحانه', '14:00', ['hotel', 'breakfast'], [4, 1, 0], { description: 'اتاق دو نفره با چشم‌انداز شهر. ورود از ساعت ۱۴ و صبحانه تا ۱۰ صبح.' }),
    camp('past-1', 'roz', 'شب یلدای کافه رُز', 'کافه و شیرینی', 'میز یلدا برای دو نفر', -3, '19:00', ['pastry'], [2, 0, 1], { status: 'INACTIVE' }),
    camp('past-2', 'anar', 'عصرانه پاییزی', 'غذا و رستوران', 'عصرانه دو نفره', -6, '17:00', ['tea'], [2, 0, 1], { status: 'INACTIVE' }),
    camp('today', 'anar', 'چای و شیرینی امروز', 'غذا و رستوران', 'سینی چای دو نفره', 0, '00:30', ['tea', 'pastry'], [2, 0, 0]),
    camp('open2', 'anar', 'شام افتتاح شعبه دوم', 'غذا و رستوران', 'شام دو نفره', 8, '20:00', ['table'], [0, 0, 0], { status: 'PENDING', requirements: '', created_at: at(48) }),
  ];
  const visit = (id, campaign_id, blogger_id, status, hours, more = {}) => {
    const c = camps.find((x) => x.id === campaign_id);
    return {
      id,
      campaign_id,
      blogger_id,
      status,
      cancellation_reason: '',
      content_plan: planOf(c.requirements),
      created_at: at(hours),
      due_at: new Date(+new Date(c.ends_at) + 7 * DAY).toISOString(),
      confirm_by: at(-20),
      deliveries: [],
      review: null,
      events: [{ id: id + 'e', event: 'INVITE_REQUESTED', reason: '', created_at: at(hours) }],
      ...more,
    };
  };
  const link = (id, kind, n, status) => ({ id, kind, item_number: n, status, url: 'https://www.instagram.com/p/sample/', reason: '' });
  return {
    day: tehranDay(Date.now()),
    n: 0,
    people,
    staff,
    camps,
    invites: [
      visit('i1', 'winter-1', 'nilou', 'APPROVED', 20),
      visit('i2', 'naroon-3', 'nilou', 'REQUESTED', 5),
      visit('i3', 'past-1', 'nilou', 'ATTENDED', 90),
      visit('i4', 'past-2', 'nilou', 'ATTENDED', 170, {
        deliveries: [link('d1', 'stories', 1, 'APPROVED'), link('d2', 'stories', 2, 'APPROVED'), link('d3', 'posts', 1, 'APPROVED')],
        review: { id: 'rv4', status: 'APPROVED', body: 'چای و شیرینی خانگی‌شان عالی بود.', rating: 5, images: ['tea', 'pastry', 'cafe', 'rose'], reason: '' },
      }),
      visit('i5', 'winter-2', 'mani', 'REQUESTED', 8),
      visit('i6', 'brunch-2', 'kian', 'CONFIRMED', 30),
      visit('i7', 'today', 'kian', 'CONFIRMED', 50),
      visit('i8', 'winter-3', 'kian', 'REQUESTED', 3),
      visit('i9', 'naroon-1', 'mani', 'CONFIRMED', 40),
      visit('i10', 'past-2', 'mani', 'ATTENDED', 180, {
        deliveries: [link('d4', 'stories', 1, 'APPROVED'), link('d5', 'stories', 2, 'PENDING')],
        review: { id: 'rv10', status: 'PENDING', body: 'فضا گرم و پذیرایی خیلی خوب بود.', rating: 5, images: ['tea', 'cafe', 'pastry', 'breakfast'], reason: '' },
      }),
    ],
    changes: [
      {
        id: 'chg1',
        user_id: 'mani',
        status: 'PENDING',
        reason: '',
        payload: { name: 'مانی آذر', details: { ...people[5].details, followers: '192000' }, images: [] },
        created_at: at(1),
      },
    ],
    records: [
      {
        id: 'cs1',
        kind: 'CASE',
        invite_id: 'i10',
        owner_id: 'anar',
        status: 'OPEN',
        created_at: at(8),
        data: { type: 'CONTENT', entries: [{ actor_id: 'anar', name: 'کافه باغ انار', body: 'در استوری دوم نام کافه تگ نشده است.', at: at(8) }] },
      },
    ],
    proofs: [{ member: 'kian', name: 'کیان مهرجو', url: ig('kian.sample'), code: 'BH-4C81D2A7E0', expires: at(-30) }],
    appeals: [],
    chats: {
      kian: [['سلام، امتیاز آخرم اشتباه حساب شده. بررسی می‌کنید؟', 3]],
      naroon: [['می‌خواهیم ساعت شام را به ۲۰:۳۰ تغییر بدهیم.', 0.7]],
    },
    talks: {},
    news: [
      { id: 'w1', user_id: 'nilou', body: 'درخواستت برای «تجربه منوی زمستانی» پذیرفته شد. حضورت را تأیید کن.', route: '/blogger/invites', read_at: null, created_at: at(4) },
      { id: 'w2', user_id: 'nilou', body: 'عکس‌های «شب یلدای کافه رُز» هنوز نرسیده است.', route: '/blogger/invites', read_at: null, created_at: at(10) },
      { id: 'w3', user_id: 'anar', body: 'مهمان آینده: کیان مهرجو، صبحانه آخر هفته', route: '/business/campaigns', read_at: null, created_at: at(6) },
    ],
    prefs: {},
    notes: {},
    log: [
      ['USER_ACTIVE', 'بهراد نامی', '', 12],
      ['CAMPAIGN_REJECTED', 'بهراد نامی', 'تکراری است', 27],
      ['STAFF_UPDATE', 'مدیر اصلی', '', 28],
      ['REVIEW_CHANGES', 'شیما وکیلی', 'یک عکس تار است', 52],
    ].map(([action, actor_name, reason, hours], i) => ({ id: 'l' + i, action, actor_name, reason, created_at: at(hours) })),
    trash: [],
  };
}
const load = () => {
  try {
    const x = JSON.parse(window.localStorage.getItem(KEY));
    return x?.day === tehranDay(Date.now()) ? x : null;
  } catch {
    return null;
  }
};
let db = load() || seed();
window.addEventListener('storage', (e) => {
  if (e.key === KEY) db = load() || seed();
});
const save = () => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* no room for more photos: the change then lasts until the page is closed */
  }
};
export const restart = () => {
  db = seed();
  save();
};

const id = () => 'x' + (db.n += 1) + Math.random().toString(36).slice(2, 6);
const whois = (x) => [...db.people, ...db.staff].find((p) => p.id === x);
const HELD = ['APPROVED', 'RECONFIRM', 'CONFIRMED', 'ATTENDED'];
const LIVE = ['REQUESTED', 'WAITLIST', ...HELD];
const brand = (p) => p.details.brand || p.name;
const campOf = (v) => db.camps.find((c) => c.id === v.campaign_id);
const tell = (user_id, body, route) => db.news.unshift({ id: id(), user_id, body, route, read_at: null, created_at: at(0) });
const write = (who, action, reason = '') => db.log.push({ id: id(), action, reason, actor_name: whois(who)?.name || '', created_at: at(0) });

// ---- the same rules as the server
const owed = (who) => db.invites.filter((v) => v.blogger_id === who && v.status === 'ATTENDED' && !['PENDING', 'APPROVED'].includes(v.review?.status)).length;
const same = (a, b) => a.business_id === b.business_id && a.title.trim() === b.title.trim();
const taken = (who, c, but) => db.invites.some((v) => v.id !== but && v.blogger_id === who && LIVE.includes(v.status) && same(campOf(v), c));
const guests = (c, but) =>
  db.invites.filter((v) => v.id !== but && HELD.includes(v.status) && campOf(v).business_id === c.business_id && tehranDay(campOf(v).starts_at) === tehranDay(c.starts_at)).length;
const reserved = (c) => db.invites.filter((v) => v.campaign_id === c.id && HELD.includes(v.status)).length;
const left = (c) => Math.max(0, Math.min(c.capacity - reserved(c), SEATS - guests(c)));
const soon = (c) => c.status === 'ACTIVE' && new Date(c.starts_at) > new Date() && new Date(c.starts_at) < Date.now() + 7 * DAY;
const reasons = (p, c) =>
  [
    p.details.city !== c.city && 'شهر پروفایل با کمپین یکسان نیست',
    p.details.category !== 'لایف‌استایل' && p.details.category !== c.category && 'زمینهٔ فعالیت با کمپین یکسان نیست',
    Number(p.details.followers) < c.min_followers && 'تعداد فالوئر از حداقل کمپین کمتر است',
    taken(p.id, c) && 'این آفر را قبلاً استفاده کرده‌ای یا درخواستش را داده‌ای',
    owed(p.id) >= 2 && 'اول عکس‌های دو قرار قبلی‌ات را بفرست',
    !left(c) && 'ظرفیت این روز مجموعه پر است',
  ].filter(Boolean);
const complete = (v) =>
  v.status === 'ATTENDED' &&
  v.review?.status === 'APPROVED' &&
  ['stories', 'reels', 'posts'].every((k) => v.deliveries.filter((d) => d.kind === k && d.status === 'APPROVED').length >= (v.content_plan[k] || 0));
const row = (v, who) => {
  const b = whois(v.blogger_id);
  const other = who && whois(who)?.role === 'BUSINESS';
  const cases = db.records.filter((r) => r.kind === 'CASE' && r.invite_id === v.id && (!who || r.owner_id === who || whois(who).role === 'ADMIN'));
  return {
    ...v,
    campaign: campOf(v),
    blogger: { id: b.id, name: b.name, images: b.images },
    completed: complete(v),
    cases,
    review: v.review && other ? { ...v.review, body: '', images: [], reason: '' } : v.review,
    deliveries: other ? v.deliveries.map((d) => (d.status === 'APPROVED' ? d : { ...d, url: '' })) : v.deliveries,
  };
};
const mark = (v, event, reason = '') => {
  v.events = [...v.events, { id: id(), event, reason, created_at: at(0) }];
};

// ---- the office's queue and lists
const queue = () =>
  [
    ...db.people
      .filter((p) => p.status === 'PENDING')
      .map((p) => ({ id: p.id, kind: 'user', title: p.name, created_at: p.created_at, current: p, proposed: null })),
    ...db.camps
      .filter((c) => c.status === 'PENDING')
      .map((c) => ({ id: c.id, kind: 'campaign', title: c.title, created_at: c.created_at, current: c, proposed: null })),
    ...db.invites
      .filter((v) => v.review?.status === 'PENDING')
      .map((v) => ({ id: v.review.id, kind: 'review', title: whois(v.blogger_id).name, created_at: v.review.created_at || at(9), current: v.review, proposed: null })),
    ...db.changes
      .filter((c) => c.status === 'PENDING')
      .map((c) => ({ id: c.id, kind: 'profile', title: whois(c.user_id).name, created_at: c.created_at, current: whois(c.user_id), proposed: c.payload })),
  ].sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
const lettersFor = (u) => [
  ...(db.chats[u] || []).map(([body, hours], i) => ({
    id: u + i,
    conversation_id: 'c-' + u,
    sender_id: u,
    sender_name: brand(whois(u)),
    body,
    created_at: new Date(+new Date(db.day + 'T00:00:00+03:30') - hours * HOUR).toISOString(),
    read_at: null,
  })),
  ...lettersOf(u),
];
const talk = (u) => {
  const list = lettersFor(u);
  const last = list.at(-1);
  const x = db.talks[u] || {};
  const from = list.findLastIndex((m) => m.sender_id !== u) + 1;
  return {
    id: 'c-' + u,
    user_id: u,
    name: brand(whois(u)),
    kind: whois(u).role,
    assigned_to: x.assigned_to || null,
    status: x.shut && x.shut === last?.id ? 'ARCHIVED' : 'OPEN',
    needs_reply_since: last?.sender_id === u && x.shut !== last.id ? list[from].created_at : null,
  };
};
const inbox = () =>
  db.people
    .filter((p) => db.talks[p.id]?.open || lettersFor(p.id).length)
    .map((p) => talk(p.id))
    .sort((a, b) => (a.needs_reply_since || '9' + a.id).localeCompare(b.needs_reply_since || '9' + b.id));

const WAVE = [3, 5, 2, 6, 4, 7, 5, 8, 3, 6, 9, 4, 7, 6];
const analytics = (days) => {
  const part = (i) => ({
    registrations: WAVE[i % 14],
    campaigns: i % 3 === 0 ? 1 : 0,
    invitations: WAVE[(i + 5) % 14] * 2,
    completed: Math.floor(WAVE[(i + 5) % 14] * 0.9),
    attended: Math.floor(WAVE[(i + 5) % 14] * 1.1),
  });
  const series = Array.from({ length: days }, (_, i) => ({ day: at((days - 1 - i) * 24).slice(0, 10), ...part(i) }));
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
    ].map(([status, share]) => ({ status, count: Math.round(sum('invitations') * share) })),
    categories: [],
    leaders: [
      { name: 'کافه باغ انار', invitations: 24, completed: 21 },
      { name: 'رستوران نارون', invitations: 19, completed: 14 },
    ],
    generated_at: at(0),
  };
};
function look({ mode, search = '', ...p }) {
  const rows = (list, more) => ({ rows: list, has_more: false, ...more });
  if (mode === 'approvals') return rows(queue().filter((c) => (!p.kind || c.kind === p.kind) && c.title.includes(search)));
  if (mode === 'calendar') return rows(db.camps.filter(soon).map((c) => ({ ...c, business_name: brand(whois(c.business_id)), reserved: reserved(c) })));
  if (mode === 'members')
    return rows(
      db.people.filter((x) => x.status !== 'DELETED' && (x.name.includes(search) || x.email.includes(search)) && (!p.role || x.role === p.role) && (!p.status || x.status === p.status)),
    );
  if (mode === 'member')
    return rows(db.notes[p.id] || [], { collaborations: db.invites.filter((v) => v.blogger_id === p.id || campOf(v).business_id === p.id).map((v) => row(v)) });
  if (mode === 'support')
    return rows(
      inbox().filter((c) => c.name.includes(search) && (!p.status || c.status === p.status)),
      { staff: db.staff.map(({ id: i, name }) => ({ id: i, name })), notes: db.notes[p.id] || [] },
    );
  if (mode === 'analytics') return analytics(p.days);
  if (mode === 'history')
    return rows(db.log.filter((l) => l.created_at >= p.from && (l.actor_name + l.action).includes(search)).sort((a, b) => (a.created_at < b.created_at ? 1 : -1)));
  return rows(db.trash);
}
const FILTER = {
  ALL: () => true,
  OPEN: (v) => !['CANCELLED', 'REJECTED'].includes(v.status),
  TODAY: (v) => v.status === 'CONFIRMED' && tehranDay(campOf(v).starts_at) === tehranDay(Date.now()),
  DELIVERIES: (v) => v.deliveries.some((d) => d.status === 'PENDING'),
  OVERDUE: (v) => v.status === 'ATTENDED' && new Date(v.due_at) < new Date(),
};
const stop = (text) => {
  throw new Error(text);
};

/** Every request of the sample, whoever asks. The names and answers are the server's own. */
const DO = {
  adm_query: (_, p) => look(p),
  join_desk_v1: () => ({
    pending: queue().filter((c) => c.kind === 'user').length,
    cases: queue().length,
    unanswered: inbox().filter((c) => c.needs_reply_since).length,
    rows: queue().map((c) => ({ id: c.id })),
  }),
  data: (who, p) => {
    const me = whois(who);
    if (me.role === 'ADMIN') return { users: [...db.people, ...db.staff].filter((x) => x.name.includes(p.search || '')) };
    const invites = db.invites.filter((v) => (me.role === 'BLOGGER' ? v.blogger_id === who : campOf(v).business_id === who)).map((v) => row(v, who));
    if (me.role === 'BUSINESS') return { campaigns: db.camps.filter((c) => c.business_id === who && c.status !== 'DELETED').sort((a, b) => (a.created_at < b.created_at ? 1 : -1)), invites };
    return { campaigns: db.camps.filter(soon).sort((a, b) => (a.starts_at < b.starts_at ? -1 : 1)), invites, changes: db.changes.filter((c) => c.user_id === who) };
  },
  offers_board_v1: (who) => ({ owed: owed(who), offers: Object.fromEntries(db.camps.map((c) => [c.id, { place: brand(whois(c.business_id)), left: left(c) }])) }),
  campaign_match: (who, p) => {
    const c = db.camps.find((x) => x.id === p.id);
    const why = reasons(whois(who), c);
    return { eligible: !why.length, reasons: why, remaining: left(c), similar: [] };
  },
  invite_request: (who, p) => {
    const c = db.camps.find((x) => x.id === p.id);
    const [why] = reasons(whois(who), c);
    if (why) stop(why);
    db.invites.push({
      id: id(),
      campaign_id: c.id,
      blogger_id: who,
      status: 'REQUESTED',
      cancellation_reason: '',
      content_plan: planOf(c.requirements),
      created_at: at(0),
      due_at: new Date(+new Date(c.ends_at) + planOf(c.requirements).days * DAY).toISOString(),
      confirm_by: at(-24),
      deliveries: [],
      review: null,
      events: [{ id: id(), event: 'INVITE_REQUESTED', reason: '', created_at: at(0) }],
    });
    return { ok: true, status: 'REQUESTED' };
  },
  collaborations: (who, p) => {
    const me = whois(who);
    const mine = (v) => me.role === 'ADMIN' || (me.role === 'BLOGGER' ? v.blogger_id === who : campOf(v).business_id === who);
    const rows = db.invites
      .filter((v) => mine(v) && (FILTER[p.filter || 'ALL'] || ((x) => x.status === p.filter))(v) && (campOf(v).title + whois(v.blogger_id).name).includes(p.search || ''))
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    return { total: rows.length, rows: rows.slice((p.page || 0) * 20, ((p.page || 0) + 1) * 20).map((v) => row(v, who)) };
  },
  collaboration_detail: (who, p) => row(db.invites.find((v) => v.id === p.id), who),
  invite_update: (who, p) => {
    const v = db.invites.find((x) => x.id === p.id);
    const c = campOf(v);
    if (['APPROVED', 'CONFIRMED'].includes(p.status)) {
      if (owed(v.blogger_id) >= 2) stop('عکس‌های دو قرار قبلی هنوز نرسیده است؛ اول باید آن‌ها فرستاده شود');
      if (guests(c, v.id) >= SEATS) stop('ظرفیت این روز مجموعه پر است؛ هر روز فقط ۲ مهمان');
    }
    if (p.status === 'ATTENDED' && new Date(c.starts_at) > new Date()) stop('ثبت حضور هنوز مجاز نیست');
    Object.assign(v, { status: p.status, cancellation_reason: p.reason || '' });
    mark(v, 'INVITE_' + p.status, p.reason);
    write(who, 'INVITE_' + p.status, p.reason);
    const words = { APPROVED: 'پذیرفته شد. حضورت را تأیید کن.', REJECTED: 'پذیرفته نشد.', CANCELLED: 'لغو شد.', CONFIRMED: 'قطعی شد.', ATTENDED: 'با حضور ثبت شد. عکس‌ها را بفرست.' }[p.status];
    if (v.blogger_id !== who) tell(v.blogger_id, `«${c.title}» ${words}`, '/blogger/invites');
    if (c.business_id !== who && ['CONFIRMED', 'CANCELLED'].includes(p.status)) tell(c.business_id, `${whois(v.blogger_id).name}: «${c.title}» ${words}`, '/business/campaigns');
    return { ok: true };
  },
  delivery_submit: (_, p) => {
    const v = db.invites.find((x) => x.id === p.invite_id);
    v.deliveries = [...v.deliveries.filter((d) => d.kind !== p.kind || d.item_number !== p.item_number), { id: id(), kind: p.kind, item_number: p.item_number, url: p.url, status: 'PENDING', reason: '' }];
    mark(v, 'DELIVERY_PENDING');
    return { ok: true };
  },
  delivery_decide: (who, p) => {
    const v = db.invites.find((x) => x.id === p.invite_id);
    v.deliveries = v.deliveries.map((d) => (d.id === p.delivery_id ? { ...d, status: p.status, reason: p.reason || '' } : d));
    mark(v, 'DELIVERY_' + p.status);
    write(who, 'DELIVERY_' + p.status, p.reason);
    return { ok: true };
  },
  review_submit: (_, p) => {
    const v = db.invites.find((x) => x.id === p.invite_id);
    v.review = { id: id(), status: 'PENDING', body: p.body, rating: p.rating, images: p.images, reason: '', created_at: at(0) };
    mark(v, 'REVIEW_PENDING');
    return { ok: true };
  },
  capacity_calendar: (who) => db.camps.filter((c) => c.business_id === who && ['ACTIVE', 'PENDING'].includes(c.status) && new Date(c.starts_at) < Date.now() + 7 * DAY).map((c) => ({ ...c, reserved: reserved(c), requests: 0 })),
  campaign_save: (who, p) => {
    const old = db.camps.find((c) => c.id === p.id);
    if (old) Object.assign(old, p, { status: 'PENDING', reason: '' });
    else db.camps.push({ ...p, id: id(), business_id: who, status: 'PENDING', reason: '', created_at: at(0) });
    return { ok: true };
  },
  campaign_change_request: (who, p) => {
    const c = db.camps.find((x) => x.id === p.id);
    db.records.push({ id: id(), kind: 'CHANGE', campaign_id: c.id, owner_id: who, status: 'PENDING', created_at: at(0), data: { reason: p.reason, before: c, proposal: { starts_at: p.starts_at, ends_at: p.ends_at, address: p.address, requirements: p.requirements } } });
    return { ok: true };
  },
  campaign_change_decide: (who, p) => {
    const r = db.records.find((x) => x.id === p.id);
    if (p.status === 'APPROVED') {
      Object.assign(db.camps.find((c) => c.id === r.campaign_id), r.data.proposal);
      db.invites.filter((v) => v.campaign_id === r.campaign_id && ['APPROVED', 'CONFIRMED'].includes(v.status)).forEach((v) => (v.status = 'RECONFIRM'));
    }
    db.records = db.records.filter((x) => x !== r);
    write(who, 'CAMPAIGN_CHANGE_DECIDE', p.reason);
    return { ok: true };
  },
  case_open: (who, p) => {
    db.records.push({ id: id(), kind: 'CASE', invite_id: p.invite_id, owner_id: who, status: 'OPEN', created_at: at(0), data: { type: p.kind, entries: [{ actor_id: who, name: brand(whois(who)), body: p.body, at: at(0) }] } });
    return { ok: true };
  },
  case_reply: (who, p) => {
    const r = db.records.find((x) => x.id === p.id);
    r.data = { ...r.data, entries: [...r.data.entries, { actor_id: who, name: whois(who).name, body: p.body, at: at(0) }] };
    return { ok: true };
  },
  case_resolve: (who, p) => {
    const r = db.records.find((x) => x.id === p.id);
    Object.assign(r, { status: 'RESOLVED', data: { ...r.data, resolution: p.resolution } });
    write(who, 'CASE_RESOLVE', p.resolution);
    return { ok: true };
  },
  operation_data: () => ({
    records: db.records
      .filter((r) => ['OPEN', 'PENDING'].includes(r.status))
      .map((r) => ({ ...r, owner_name: brand(whois(r.owner_id)), campaign_title: (db.camps.find((c) => c.id === r.campaign_id) || campOf(db.invites.find((v) => v.id === r.invite_id))).title })),
  }),
  action_query: (who, p) => {
    if (p.mode === 'my_score') {
      const mine = db.invites.filter((v) => v.blogger_id === who);
      const n = (f) => mine.filter(f).length;
      const attended = n((v) => v.status === 'ATTENDED');
      return {
        score: { score: attended >= 2 ? 92 - owed(who) * 8 : null, attended, completed: n(complete), timely: n(complete), cancelled: n((v) => v.status === 'CANCELLED') },
        appeals: db.appeals.filter((a) => a.user_id === who),
      };
    }
    if (p.mode === 'campaign_report') {
      const mine = db.invites.filter((v) => v.campaign_id === p.id);
      return { reserved: mine.filter((v) => HELD.includes(v.status)).length, counts: { invited: mine.length, attended: mine.filter((v) => v.status === 'ATTENDED').length, completed: mine.filter(complete).length } };
    }
    return { rows: db.appeals.filter((a) => a.status === 'OPEN') };
  },
  score_appeal: (who, p) => {
    db.appeals.push({
      id: id(),
      user_id: who,
      name: whois(who).name,
      body: p.body,
      status: 'OPEN',
      resolution: '',
      created_at: at(0),
      collaborations: db.invites.filter((v) => v.blogger_id === who).map((v) => ({ id: v.id, title: campOf(v).title })),
    });
    return { ok: true };
  },
  score_resolve: (who, p) => {
    Object.assign(db.appeals.find((a) => a.id === p.id), { status: 'RESOLVED', resolution: p.reason });
    write(who, 'SCORE_RESOLVE', p.reason);
    return { ok: true };
  },
  proofs: () => db.proofs.filter((x) => !x.verified),
  my_proof: (who) => db.proofs.find((x) => x.member === who) || null,
  start_proof: (who) => {
    db.proofs.push({ member: who, name: whois(who).name, url: whois(who).details.instagram, code: 'BH-' + Math.random().toString(16).slice(2, 12).toUpperCase(), expires: at(-48) });
    return db.proofs.at(-1);
  },
  verify_proof: (who, p) => {
    db.proofs.find((x) => x.member === p.id).verified = at(0);
    write(who, 'INSTAGRAM_BIO_CONFIRMED');
    return {};
  },
  entered: () => ({}),
  preferences: (who, p) => (db.prefs[who] = { enabled: true, topics: ['visit', 'content', 'urgent'], start: 0, end: 0, ...db.prefs[who], ...p }),
  profile_submit: (who, p) => {
    db.changes = db.changes.filter((c) => c.user_id !== who || c.status !== 'PENDING');
    db.changes.push({ id: id(), user_id: who, status: 'PENDING', reason: '', payload: p, created_at: at(0) });
    return { ok: true };
  },
  notifications: (who) => db.news.filter((x) => x.user_id === who),
  notifications_read: (who) => {
    db.news.forEach((x) => x.user_id === who && (x.read_at ||= at(0)));
    return { ok: true };
  },
  chat_get: (who, p) => {
    const u = whois(who).role === 'ADMIN' ? p.id.slice(2) : who;
    return { messages: lettersFor(u) };
  },
  chat_read: (who, p) => {
    const boss = whois(who).role === 'ADMIN';
    readLetters(boss ? p.id.slice(2) : who, boss ? 'boss' : who);
    return {};
  },
  letter: async (who, p) => {
    const u = whois(who).role === 'ADMIN' ? p.id.slice(2) : who;
    await addLetter(u, who, p, brand(whois(who)));
    return {};
  },
  chat_start_v1: (_, p) => {
    db.talks[p.member] = { ...db.talks[p.member], open: true, shut: undefined };
    return 'c-' + p.member;
  },
  chat_archive: (who, p) => {
    const u = p.id.slice(2);
    db.talks[u] = { ...db.talks[u], open: true, shut: lettersFor(u).at(-1)?.id };
    write(who, 'CHAT_ARCHIVE');
    return {};
  },
  adm_assign: (who, p) => {
    db.talks[p.id.slice(2)] = { ...db.talks[p.id.slice(2)], assigned_to: p.staff_id || null };
    write(who, 'ADM_ASSIGN');
    return {};
  },
  adm_note: (who, p) => {
    (db.notes[p.id] ??= []).unshift({ id: id(), body: p.body, actor_name: whois(who).name, created_at: at(0) });
    write(who, 'ADM_NOTE');
    return {};
  },
  decision: (who, p) => {
    if (p.kind === 'user') {
      const x = whois(p.id);
      Object.assign(x, { status: p.status, reason: p.reason || '', field: null });
      if (p.status === 'DELETED') db.trash.push({ id: id(), kind: 'user', target: x.id, title: x.name, created_at: at(0) });
    } else if (p.kind === 'campaign') {
      const c = db.camps.find((x) => x.id === p.id);
      Object.assign(c, { status: p.status, reason: p.reason || '' });
      tell(c.business_id, `«${c.title}» ${{ ACTIVE: 'تأیید شد.', REJECTED: 'رد شد.', CHANGES: 'نیاز به اصلاح دارد.' }[p.status] || ''}`, '/business/campaigns');
    } else if (p.kind === 'review') {
      const v = db.invites.find((x) => x.review?.id === p.id);
      Object.assign(v.review, { status: p.status, reason: p.reason || '' });
      mark(v, 'REVIEW_' + p.status, p.reason);
      tell(v.blogger_id, `عکس‌های «${campOf(v).title}» ${{ APPROVED: 'تأیید شد.', REJECTED: 'رد شد.', CHANGES: 'نیاز به اصلاح دارد.' }[p.status]}`, '/blogger/invites');
    } else {
      const c = db.changes.find((x) => x.id === p.id);
      Object.assign(c, { status: p.status, reason: p.reason || '' });
      if (p.status === 'APPROVED') Object.assign(whois(c.user_id), c.payload);
    }
    write(who, `${p.kind.toUpperCase()}_${p.status}`, p.reason);
    return { ok: true };
  },
  request_fix: (who, p) => {
    Object.assign(whois(p.id), { status: 'REJECTED', reason: p.reason, field: p.field });
    write(who, 'REGISTRATION_FIX_REQUESTED', p.reason);
    return { ok: true };
  },
  staff_update: (who, p) => {
    Object.assign(whois(p.id), { status: p.status, permissions: p.permissions });
    write(who, 'STAFF_UPDATE');
    return { ok: true };
  },
  adm_restore: (who, p) => {
    const x = db.trash.find((q) => q.id === p.id);
    if (x.target) whois(x.target).status = 'BLOCKED';
    db.trash = db.trash.filter((q) => q !== x);
    write(who, 'ADM_RESTORE', p.reason);
    return { ok: true };
  },
};
export async function serve(who, name, args = {}) {
  const action = args.action || args.op || name;
  try {
    const data = await DO[action](who, args.payload || args.args || args);
    if (!/^(adm_query|data|notifications|chat_get|collaborations|collaboration_detail|offers_board_v1|join_desk_v1)$/.test(action)) save();
    return { data: data && structuredClone(data) };
  } catch (e) {
    return { error: /[\u0600-\u06FF]/.test(e.message) ? e.message : 'این کار انجام نشد.' };
  }
}
export const profileOf = (x) => structuredClone(whois(x));
/** A new sample member. The office adds an approved one; a sign-up waits. */
export function enrol({ role, name, email, details }, status = 'PENDING') {
  const p = { ...person(id(), name, role, status, 0, details), email };
  db.people.push(p);
  if (status === 'ACTIVE') write('boss', 'USER_ACTIVE');
  save();
  return p.id;
}
export function correct(who, value) {
  const p = whois(who);
  p.details = { ...p.details, [p.field]: value };
  Object.assign(p, { status: 'PENDING', reason: '', field: null });
  save();
}
export const pictureOf = (name) => (/^(data|blob):/.test(name) ? name : art[name] || art.cafe);
export const packed = (blob) =>
  new Promise((ok) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.readAsDataURL(blob);
  });

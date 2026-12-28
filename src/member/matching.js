/** Browser-safe, deterministic offer selection; no account ranking or advertising ROI.
 * Inputs are existing, authorized API data; a missing seat value is never substituted
 * with advertised capacity. Server campaign_match / invite_request remain authoritative.
 */
export const activeBlogger = (p) => !!p && p.role === 'BLOGGER' && p.status === 'ACTIVE' && typeof p.id === 'string' && p.id.length > 0;
const activeAdmin = (p) => !!p && p.role === 'ADMIN' && p.status === 'ACTIVE' && typeof p.id === 'string' && p.id.length > 0;
const str = (v) => typeof v === 'string' ? v.trim() : '';
const normal = (v) => str(v).replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\s]+/g,' ').trim().toLowerCase();
const same = (a,b) => !!normal(a) && normal(a) === normal(b);
const LIVE = ['REQUESTED','WAITLIST','APPROVED','RECONFIRM','CONFIRMED','ATTENDED'];
const KNOWN = [...LIVE,'REJECTED','CANCELLED'];
const own = (rows,id) => {
 const ids = new Set();
 return (Array.isArray(rows) ? rows : []).filter(v => {
   if (!v || v.blogger_id !== id || !str(v.id) || ids.has(v.id)) return false;
   ids.add(v.id);
   return true;
 });
};
const campaign = (c) => !!c && str(c.id) && str(c.business_id) && str(c.title) && str(c.city) && str(c.category)
 && Number.isFinite(Date.parse(c.starts_at)) && Number.isFinite(Date.parse(c.ends_at));
const keyOf = (c) => c.business_id+'|'+c.title.trim();
const seat = (n) => Number.isSafeInteger(n) && n >= 0 ? n : null;
const chronological = (a,b) => Date.parse(a.starts_at) - Date.parse(b.starts_at) || String(a.id).localeCompare(String(b.id));
const available = (o,day='') => !o.mine && o.days.some(d => (!day || d.day===day) && Number.isSafeInteger(d.left) && d.left>0);
const openMatch = (offer, profile, city) => same(offer.city,city) && same(offer.city,profile.details?.city) &&
 (same(profile.details?.category,'لایف‌استایل') || same(offer.category,profile.details?.category));
export const profileCity = (p,open) => open.find(c => same(c,p?.details?.city)) || open[0] || '';
export const memberActivity = (profile,invites) => {
 if (!activeBlogger(profile) || !Array.isArray(invites)) return null;
 const records = own(invites,profile.id);
 return {
   requested: records.filter(v => ['REQUESTED','WAITLIST'].includes(v.status)).length,
   booked: records.filter(v => ['APPROVED','RECONFIRM','CONFIRMED'].includes(v.status)).length,
   attended: records.filter(v => v.status==='ATTENDED').length,
   completed: records.filter(v => v.status==='ATTENDED' && (v.completed===true || (v.review?.status==='APPROVED' && v.content_plan && Array.isArray(v.deliveries) && ['stories','reels','posts'].every(k=>Number.isSafeInteger(v.content_plan[k]) && v.deliveries.filter(d=>d.kind===k&&d.status==='APPROVED').length>=v.content_plan[k])))).length,
   unknown: records.filter(v => !KNOWN.includes(v.status)).length,
 };
};
export function buildOfferData(profile, payload, board, dayOf, now=Date.now()) {
 if (!activeBlogger(profile)) throw Error('دسترسی به آفرها فقط برای بلاگر فعال است.');
 if (!Array.isArray(payload?.campaigns) || !Array.isArray(payload?.invites) || !board?.offers ||
     typeof board.offers !== 'object' || Array.isArray(board.offers) || seat(board.owed)===null)
    throw Error('اطلاعات تازه آفرها دریافت نشد.');
 const invites = own(payload.invites,profile.id);
 const used = new Map(invites.filter(v => LIVE.includes(v.status) && campaign(v.campaign)).map(v => [keyOf(v.campaign),v]));
 const groups=new Map(), ids=new Set(), conflicting=new Set();
 for (const c of payload.campaigns) {
   if (!campaign(c) || c.status!=='ACTIVE' || Date.parse(c.starts_at)<=now || Date.parse(c.starts_at)>=now+7*86400000 || Date.parse(c.ends_at)<=Date.parse(c.starts_at) || ids.has(c.id)) continue;
   ids.add(c.id);
   const b = Object.hasOwn(board.offers,c.id) ? board.offers[c.id] : null;
   const x = b && typeof b==='object' ? b : {};
   const d={...c,day:dayOf(c.starts_at),left:seat(x.left)};
   const key=keyOf(c), g=groups.get(key);
   if (g && (!same(c.city,g.city) || !same(c.category,g.category))) { conflicting.add(key); continue; }
   if (g) g.days.push(d);
   else groups.set(key,{...c,key,place:str(x.place),days:[d],mine:used.get(key)});
 }
 const offers=[...groups.entries()].filter(([k])=>!conflicting.has(k)).map(([,g])=>{
    g.days.sort(chronological);
    return {...g,full:g.days.every(d=>d.left===0),unavailable:g.days.every(d=>d.left===null)};
 });
 const order=o=>o.mine?3:available(o)?0:o.full?2:1;
 offers.sort((a,b)=>order(a)-order(b)||chronological(a.days[0],b.days[0]));
 return {owner:profile.id,offers,invites,owed:board.owed,
   changes:Array.isArray(payload.changes)?payload.changes.filter(x=>x?.user_id===profile.id):[],
   activity:memberActivity(profile,invites),
   placeOf:id=>Object.hasOwn(board.offers,id)?str(board.offers[id]?.place):''};
}
export function selectOffers(offers,{city,kind='',day='',only=false,kept=[],hide=false,q='',match=(text,query)=>text.includes(query)}={}) {
 if (!str(city) || !Array.isArray(offers)) return [];
 return offers.filter(o => same(o.city,city) && (!kind || same(o.category,kind)) &&
   (!day || o.days.some(d=>d.day===day)) && (!only || kept.includes(o.key)) &&
   (!hide || available(o,day)) && (!q.trim() || match([o.title,o.offer,o.place].filter(Boolean).join(' '),q.trim())));
}
export function dayOfferCount(offers,filters,day) {
 return selectOffers(offers,{...filters,day,hide:true}).length;
}
export function personalOpportunities(profile,offers,city) {
 if (!activeBlogger(profile) || !Array.isArray(offers)) return [];
 return offers.filter(o=>openMatch(o,profile,city) && available(o))
   .sort((a,b)=>(same(b.category,profile.details?.category)?1:0)-(same(a.category,profile.details?.category)?1:0)
     || chronological(a.days.find(d=>d.left>0),b.days.find(d=>d.left>0)));
}
/** This consumes authorized member records only. It neither grants access nor requests
 * members for other roles. No rating, follower inference, contacts or private identifiers
 * apart from the existing member ID needed by the admin to select the person.
 * Lifestyle matches the currently documented category rule, without a numerical score.
 */
export function suggestBloggers(actor,offer,members) {
 if (!activeAdmin(actor) || !offer || !str(offer.city) || !str(offer.category) || !Array.isArray(members)) return [];
 const seen=new Set();
 return members.filter(m=>{
   if (!activeBlogger(m) || seen.has(m.id) || !same(m.details?.city,offer.city) ||
       !(same(m.details?.category,offer.category)||same(m.details?.category,'لایف‌استایل'))) return false;
   seen.add(m.id);return true;
 }).map(m=>({id:m.id,name:str(m.name),city:str(m.details.city),category:str(m.details.category),
    reason:same(m.details.category,offer.category)?'CITY_AND_CATEGORY':'CITY_AND_LIFESTYLE'}))
   .sort((a,b)=>a.name.localeCompare(b.name,'fa')||a.id.localeCompare(b.id));
}

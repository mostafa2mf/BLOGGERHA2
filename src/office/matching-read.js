import { suggestBloggers } from '../member/matching.js';
const clean=v=>typeof v==='string'?v.trim():'';
export function matchingActor(session){
 const me=session?.me;
 if(session?.state!=='in'||me?.role!=='ADMIN'||!clean(me.id))return null;
 if(session.sample===true)return me.status==null||me.status==='ACTIVE'?{id:me.id,role:'ADMIN',status:'ACTIVE'}:null;
 return me.status==='ACTIVE'?{id:me.id,role:'ADMIN',status:'ACTIVE'}:null;
}
const allowed=actor=>actor?.role==='ADMIN'&&actor?.status==='ACTIVE'&&!!clean(actor.id);
const error='اطلاعات تطبیق دریافت نشد.';
const date=v=>Number.isFinite(Date.parse(v));
/** Existing permission-checked calendar read. No personal fields. */
export async function readMatchingOffers(actor,read,{from,to,now=Date.now()}={}){
 if(!allowed(actor)||typeof read!=='function')return{error};
 const answer=await read('calendar',{from,to});
 if(answer?.error||!Array.isArray(answer?.data?.rows))return{error};
 const seen=new Set();
 const offers=answer.data.rows.filter(c=>{
  if(!clean(c?.id)||seen.has(c.id)||!clean(c.title)||!clean(c.city)||!clean(c.category)||c.status!=='ACTIVE'||!date(c.starts_at)||Date.parse(c.starts_at)<=now||Date.parse(c.starts_at)>=now+7*86400000)return false;
  seen.add(c.id);return true;
 }).map(c=>({id:c.id,title:clean(c.title),city:clean(c.city),category:clean(c.category),starts_at:c.starts_at}));
 return{data:{owner:actor.id,offers}};
}
/** Existing role/status-filtered read, projected immediately to safe facts.
 * Page-by-page avoids building a second member directory in the browser.
 * Server remains authoritative; never fall back to invented/unauthorized records.
 */
export async function readMatchingMembers(actor,offer,page,read){
 if(!allowed(actor)||!clean(offer?.id)||!clean(offer.city)||!clean(offer.category)||!Number.isSafeInteger(page)||page<0||typeof read!=='function')return{error};
 const answer=await read('members',{role:'BLOGGER',status:'ACTIVE',search:'',page});
 if(answer?.error||!Array.isArray(answer?.data?.rows)||typeof answer.data.has_more!=='boolean')return{error};
 return{data:{owner:actor.id,offer:offer.id,page,has_more:answer.data.has_more,rows:suggestBloggers(actor,offer,answer.data.rows)}};
}

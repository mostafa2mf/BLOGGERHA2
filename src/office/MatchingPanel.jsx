import { useEffect,useState } from 'react';
import { useApp } from '../lib/app.jsx';
import { useWords } from '../lib/kit.jsx';
import { daysAhead,tehranDay } from '../member/words.js';
import { look,useBoss } from './server.js';
import { matchingActor,readMatchingMembers,readMatchingOffers } from './matching-read.js';
import '../styles/matching-panels.css';
const pick=(lang,fa,en)=>lang==='en'?en:fa;
const fail='اطلاعات تطبیق دریافت نشد.';
const queryKey=(...bits)=>JSON.stringify(bits);
function useScopedRead(key,fn){
 const [state,setState]=useState(null),[turn,setTurn]=useState(0);
 useEffect(()=>{
  if(!key)return;
  let live=true;setState({key,busy:true});
  Promise.resolve().then(fn).then(r=>live&&setState({key,...r,busy:false}),()=>live&&setState({key,error:fail,busy:false}));
  return()=>{live=false};
 },[key,turn]); // owner/offer/page key invalidates prior reads
 const visible=key&&state?.key===key?state:{busy:!!key};
 return {...visible,again:()=>setTurn(x=>x+1)};
}
export const MatchingAllowed=session=>!!matchingActor(session);
export default function MatchingPanel(){
 const session=useBoss(),actor=matchingActor(session);
 const {lang,t}=useApp();const {time,n}=useWords();
 const key=actor?queryKey(actor.id,session.sample===true):null;
 const [choice,setChoice]=useState(null),[pageState,setPageState]=useState(null);
 const offers=useScopedRead(key,()=>readMatchingOffers(actor,look,{from:tehranDay(Date.now()),to:daysAhead(8).at(-1)}));
 const list=actor&&offers.data?.owner===actor.id?offers.data.offers:[];
 const selected=list?.find(o=>choice?.key===key&&o.id===choice.id)||list?.[0]||null;
 const page=pageState?.key===key&&pageState.offer===selected?.id?pageState.page:0;
 const matchKey=actor&&selected?queryKey(key,selected.id,selected.city,selected.category,page):null;
 const matching=useScopedRead(matchKey,()=>readMatchingMembers(actor,selected,page,look));
 const verified=!!actor&&matching.data?.owner===actor.id&&matching.data.offer===selected?.id&&matching.data.page===page;
 if(!actor)return null;
 const onPick=e=>{setChoice({key,id:e.target.value});setPageState(null)};
 const goPage=p=>setPageState({key,offer:selected.id,page:p});
 return <section className="matching-admin" aria-label={pick(lang,'بلاگرهای مناسب این آفر','Bloggers suitable for this offer')}>
   <div className="matching-heading"><h2>{pick(lang,'بلاگرهای مناسب این آفر','Bloggers suitable for this offer')}</h2><p>{pick(lang,'انتخاب نهایی با مدیر است؛ پیشنهادها فقط براساس شهر و دسته ثبت‌شده هستند.','The administrator makes the final choice. Suggestions use registered city and category only.')}</p></div>
   {offers.busy&&<p className="ivory-panel-small" role="status">{t('در حال باز شدن')}</p>}
   {offers.error&&<div className="ivory-panel-small" role="alert">{t(offers.error)} <button className="ghost" type="button" onClick={offers.again}>{t('دوباره')}</button></div>}
   {!offers.busy&&!offers.error&&!selected&&<p className="ivory-panel-small">{pick(lang,'آفر فعالی برای تطبیق وجود ندارد.','No active offer is available to match.')}</p>}
   {selected&&<div className="matching-admin-grid">
    <section className="ivory-match-surface matching-offer">
     <p className="ivory-panel-overline">{pick(lang,'آفر انتخاب‌شده','Selected offer')}</p><h3 dir="auto">{t(selected.title)}</h3>
     <label className="matching-picker"><span>{pick(lang,'تغییر آفر','Change offer')}</span><select value={selected.id} onChange={onPick}>{list.map(o=><option key={o.id} value={o.id}>{t(o.title)} • {time(o.starts_at)}</option>)}</select></label>
     <dl className="matching-facts">
      <div><dt>{pick(lang,'شهر آفر','Offer city')}</dt><dd>{t(selected.city)}</dd></div>
      <div><dt>{pick(lang,'حوزه','Category')}</dt><dd>{t(selected.category)}</dd></div>
      <div><dt>{pick(lang,'نوع پیشنهاد','Suggestion type')}</dt><dd>{pick(lang,'انتخاب دستی مدیر','Manual admin selection')}</dd></div>
     </dl>
     <p className="ivory-panel-note">{pick(lang,'وضعیت واقعی ظرفیت و شرایط همکاری هنگام انتخاب نهایی از سرور بررسی می‌شود.','Actual capacity and eligibility are verified by the server when a collaboration is arranged.')}</p>
    </section>
    <section className="ivory-match-surface matching-results">
     <h3>{pick(lang,'تطبیق پیشنهادی','Suggested matches')}</h3><p className="ivory-panel-sub">{pick(lang,'فقط اعضای فعال از فهرست مجاز • بدون امتیاز یا رتبه','Active members from the authorized list • no ranking or score')}</p>
     {matching.busy&&<p role="status" className="ivory-panel-small">{t('در حال باز شدن')}</p>}
     {matching.error&&<div role="alert" className="ivory-panel-small">{t(matching.error)} <button type="button" className="ghost" onClick={matching.again}>{t('دوباره')}</button></div>}
     {verified&&<MatchingRows key={matchKey} rows={matching.data.rows} lang={lang} t={t}/>}
     {verified&&(page>0||matching.data.has_more)&&<div className="matching-pages"><button className="ghost" type="button" disabled={page===0} onClick={()=>goPage(page-1)}>{pick(lang,'صفحه قبل','Previous')}</button><span>{n(page+1)}</span><button className="ghost" type="button" disabled={!matching.data.has_more} onClick={()=>goPage(page+1)}>{pick(lang,'صفحه بعد','Next')}</button></div>}
     <p className="ivory-panel-note">{pick(lang,'تلفن، ایمیل، لینک پیج و تعداد فالوور در این فهرست نمایان نمی‌شود. این پیشنهاد به معنای تأیید، رزرو یا اعلام صلاحیت نهایی نیست.','Phone, email, profile link and follower counts are not displayed. A suggestion is not approval, booking or final eligibility.')}</p>
    </section>
   </div>}
 </section>;
}
export function MatchingRows({rows,lang,t}){
 const [chosen,setChosen]=useState('');
 if(!rows.length)return <p className="ivory-panel-small">{pick(lang,'در این صفحه پیشنهاد متناسبی نیست.','No suitable suggestions on this page.')}</p>;
 return <>{rows.map(r=><div className="matching-person" key={r.id}><span className="matching-face" aria-hidden="true">{r.name.trim().slice(0,1)||'ب'}</span>
  <span className="matching-person-name"><strong dir="auto">{r.name}</strong><small>{t(r.city)} • {t(r.category)}</small></span>
  <span className="matching-reason">{r.reason==='CITY_AND_CATEGORY'?pick(lang,'شهر و دسته همسان','Same city and category'):pick(lang,'شهر و حوزه سازگار','Same city and compatible category')}</span>
  <button type="button" className="ghost matching-select" aria-pressed={chosen===r.id} onClick={()=>setChosen(chosen===r.id?'':r.id)}>{chosen===r.id?pick(lang,'انتخاب شد','Selected'):pick(lang,'بررسی و انتخاب','Review and select')}</button></div>)}
  {chosen&&rows.some(r=>r.id===chosen)&&<p className="ivory-panel-small" role="status">{pick(lang,'این فقط انتخاب برای بررسی مدیر است؛ رزروی ثبت نشده است.','Selected for admin review only; no booking was made.')}</p>}
 </>;
}

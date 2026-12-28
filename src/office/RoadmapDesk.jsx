import { useEffect, useRef, useState } from 'react';
import { Face, useWords } from '../lib/kit.jsx';
import { Icon, Sheet, useApp } from '../lib/app.jsx';
import { Chips, Search } from '../lib/kit.jsx';

const DAY=86400000, SHIFT=3.5*3600000;
const iranDay=(ms=Date.now())=>new Date(ms+SHIFT).toISOString().slice(0,10);
const local=(iso)=>new Date(Date.parse(iso)+SHIFT).toISOString().slice(0,16);
const keyOf=r=>r.kind+':'+r.id;
const held=new Set(['APPROVED','RECONFIRM','CONFIRMED','ATTENDED']);
const cancellable=new Set(['REQUESTED','WAITLIST','APPROVED','RECONFIRM','CONFIRMED']);
const statusFa={REQUESTED:'منتظر',WAITLIST:'صف انتظار',APPROVED:'تأیید اولیه',RECONFIRM:'تأیید دوباره',CONFIRMED:'قطعی',ATTENDED:'حضور ثبت شد',PENDING:'منتظر مدیر'};
const kindFa={user:'عضویت',campaign:'آفر',review:'گزارش',profile:'تغییر پروفایل'};
function Dialog({title,close,children}){
 return <Sheet label={title} onClose={close}><h2>{title}</h2>{children}</Sheet>;
}
async function board(api,from,to){
 const [cs,bs,bl,first]=await Promise.all([api.look('calendar',{from,to}),api.look('members',{role:'BUSINESS',status:'ACTIVE'}),api.look('members',{role:'BLOGGER',status:'ACTIVE'}),api.act('collaborations',{page:0,filter:'ALL'})]);
 for(const x of [cs,bs,bl,first])if(x.error)throw Error(x.error);
 const pages=Math.ceil(Number(first.data?.total||0)/20);
 if(pages>100)throw Error('فهرست قرارها بیش از اندازه است.');
 const extra=await Promise.all(Array.from({length:Math.max(0,pages-1)},(_,i)=>api.act('collaborations',{page:i+1,filter:'ALL'})));
 if(extra.some(x=>x.error))throw Error(extra.find(x=>x.error).error);
 return {camps:cs.data?.rows||[],business:bs.data?.rows||[],bloggers:bl.data?.rows||[],invites:[...(first.data?.rows||[]),...extra.flatMap(x=>x.data?.rows||[])]};
}
function Agenda({api,onStats}){
 const {n,time}=useWords();const {t,lang}=useApp();
 const [offset,setOffset]=useState(0),[rev,setRev]=useState(0),[chosen,setChosen]=useState('');
 const [x,setX]=useState({busy:true}),[modal,setModal]=useState(null),[form,setForm]=useState({}),[feedback,setFeedback]=useState(''),[working,setWorking]=useState(false),[result,setResult]=useState('');
 const lock=useRef(false),today=iranDay(),from=iranDay(Date.now()+offset*DAY),to=iranDay(Date.now()+(offset+7)*DAY);
 const dayList=Array.from({length:7},(_,i)=>iranDay(Date.now()+(offset+i)*DAY));
 const act=api.act,look=api.look;
 useEffect(()=>{let stale=false;setX({busy:true});board({act,look},from,to).then(data=>{if(!stale)setX({data,from,busy:false});},e=>{if(!stale)setX({error:e?.message||'خطا در دریافت قرارها.',busy:false});});return()=>{stale=true;};},[act,look,from,to,rev]);
 const d=x.data||{}, business=d.business||[],camps=d.camps||[],invites=d.invites||[];
 const businessId=chosen||business.find(b=>camps.some(c=>c.business_id===b.id))?.id||business[0]?.id||'';
 const name=business.find(b=>b.id===businessId)?.details?.brand||business.find(b=>b.id===businessId)?.name||'کسب‌وکار';
 const own=camps.filter(c=>c.business_id===businessId);
 const assignable=own.filter(c=>c.status==='ACTIVE'&&Date.parse(c.starts_at)>Date.now()&&Number(c.remaining)>0);
 const weekInvites=invites.filter(v=>own.some(c=>c.id===v.campaign_id)&&held.has(v.status));
 const days=dayList.map(date=>{const rows=own.filter(c=>c.business_day===date);const used=Math.max(0,...rows.map(c=>Number(c.daily_reserved)||0));const left=Math.max(0,...rows.map(c=>Number(c.daily_remaining)||0));return {date,rows,used,left};});
 // Values come from the selected business only, never a sum of raw offer capacities.
 useEffect(()=>{if(!x.busy&&!x.error)onStats({appointments:weekInvites.length,free:days.reduce((sum,d)=>sum+d.left,0)});},[x.busy,x.error,businessId,weekInvites.length,days.reduce((sum,d)=>sum+d.left,0)]);
 const current=!x.busy&&!x.error&&x.from===from;
 const close=()=>{if(!lock.current){setModal(null);setFeedback('');}};
 const open=(kind,item)=>{if(!current||lock.current)return;setFeedback('');setResult('');setModal({kind,item});setForm(kind==='assign'?{campaign_id:assignable[0]?.id||'',blogger_id:''}:kind==='move'?{start:local(item.starts_at),end:local(item.ends_at),reason:''}:{reason:''});};
 const put=(k,v)=>setForm(f=>({...f,[k]:v}));
 const send=async e=>{
  e.preventDefault();if(lock.current||!modal)return;
  lock.current=true;setWorking(true);setFeedback('');
  try{
   let action,payload;
   if(modal.kind==='assign'){
    action='schedule_assign_v1';payload={campaign_id:form.campaign_id,blogger_id:form.blogger_id};
    if(!assignable.some(c=>c.id===payload.campaign_id)||!d.bloggers?.some(b=>b.id===payload.blogger_id))throw Error('آفر و بلاگر معتبر را انتخاب کن.');
   }else if(modal.kind==='move'){
    const start=new Date(form.start+':00+03:30'),end=new Date(form.end+':00+03:30'),c=modal.item;
    if(!Number.isFinite(+start)||!Number.isFinite(+end)||+start<=Date.now()||+end<=+start||form.reason.trim().length<3)throw Error('زمان تازه و دلیل معتبر لازم است.');
    action='schedule_change_v1';payload={campaign_id:c.id,expected_starts_at:c.starts_at,expected_ends_at:c.ends_at,starts_at:start.toISOString(),ends_at:end.toISOString(),reason:form.reason.trim()};
   }else if(modal.kind==='cancel'){
    if(form.reason.trim().length<3)throw Error('دلیل لغو را بنویس.');
    action='invite_update';payload={id:modal.item.id,status:'CANCELLED',reason:form.reason.trim()};
   }else throw Error('عملیات معتبر نیست.');
   const r=await api.act(action,payload);
   if(r.error||r.data?.ok!==true)throw Error(r.error||'عملیات تأیید نشد.');
   setModal(null);setResult(modal.kind==='assign'?'قرار اختصاص یافت؛ منتظر تأیید بلاگر است.':modal.kind==='move'?'زمان تازه ثبت شد؛ مهمان‌های قبلی دوباره تأیید می‌کنند.':'قرار لغو شد؛ ظرفیت آزاد شد.');setRev(v=>v+1);
  }catch(e){setFeedback(e?.message||'عملیات انجام نشد.');}finally{lock.current=false;setWorking(false);}
 };
 const formatted=new Intl.DateTimeFormat(lang==='en'?'en-GB':'fa-IR-u-ca-persian',{weekday:'long',day:'numeric',month:'short',timeZone:'Asia/Tehran'});
 return <section className="rd-panel" aria-label="تقویم مرکزی همکاری‌ها">
  <div className="rd-heading"><div><h2>{t('تقویم هفته')}</h2><p>{name}، {t('هر روز حداکثر ۲ مهمان')}</p></div><button className="cta" type="button" disabled={!current||!assignable.length||!(d.bloggers||[]).length} onClick={()=>open('assign')}>{t('دادن قرار')}</button></div>
  <Chips label="هفته" options={[[0,'این هفته'],[7,'هفته بعد']]} value={offset} onPick={setOffset}/>
  <label className="rd-pick"><span>{t('کسب‌وکار')}</span><select value={businessId} onChange={e=>{setChosen(e.target.value);setResult('');}} disabled={x.busy||!business.length}>{business.map(b=><option key={b.id} value={b.id}>{b.details?.brand||b.name}</option>)}</select></label>
  {result&&<p className="rd-success" role="status">{result}</p>}{x.error&&<p className="rd-error" role="alert">{x.error} <button type="button" className="rd-action" onClick={()=>setRev(v=>v+1)}>دوباره</button></p>}{x.busy&&<p role="status">در حال دریافت قرارها…</p>}
  {current&&<div className="rd-calendar">{days.map(day=><article className={'rd-day '+(day.date===today?'today':'')} key={day.date} data-day={day.date} data-used={day.used} data-free={day.left}>
    <b>{formatted.format(new Date(day.date+'T12:00:00+03:30'))}</b>
    {day.rows.length?day.rows.map(c=><div key={c.id} className={'rd-event '+(c.status==='PENDING'?'waiting':'')} data-campaign={c.id}>
      <strong>{c.title}</strong><span>{time(c.starts_at)}، {c.status==='PENDING'?t('منتظر مدیر'):n(c.reserved)+' '+t('رزرو')}</span>
      {invites.filter(v=>v.campaign_id===c.id&&(cancellable.has(v.status)||held.has(v.status))).map(v=><div className="rd-guest" key={v.id}><span>{v.blogger?.name||'مهمان'}</span><small>{t(statusFa[v.status]||v.status)}</small>{cancellable.has(v.status)&&<button type="button" className="rd-action danger" aria-label={t('لغو')+' '+v.blogger?.name} onClick={()=>open('cancel',v)}>{t('لغو')}</button>}</div>)}
      {c.status==='ACTIVE'&&Date.parse(c.starts_at)>Date.now()&&<button type="button" className="rd-action" aria-label={t('تغییر زمان')+' '+c.title} onClick={()=>open('move',c)}>{t('تغییر زمان')}</button>}
    </div>):<div className="rd-empty">{t('قرار ندارد')}</div>}
    <div className="rd-capacity" role="img" aria-label={n(day.used)+' '+t('از ۲')}>{[0,1].map(i=><i key={i} className={i<day.used?'full':''}/>)}</div>
    <small>{n(day.used)} {t('از ۲')}{day.used>=2?'، '+t('پر'):day.left>0?'، '+n(day.left)+' '+t('جای خالی'):''}</small>
   </article>)}</div>}
  {modal&&<Dialog title={modal.kind==='assign'?'دادن قرار':modal.kind==='move'?'تغییر زمان آفر':'لغو همکاری'} close={close}><form className="rd-form" onSubmit={send}>
    {modal.kind==='assign'?<><label>آفر<select aria-label="آفر اختصاصی" value={form.campaign_id} onChange={e=>put('campaign_id',e.target.value)} required>{assignable.map(c=><option key={c.id} value={c.id}>{c.title}، {time(c.starts_at)}، {n(c.remaining)} جای خالی</option>)}</select></label><label>بلاگر<select aria-label="بلاگر اختصاصی" value={form.blogger_id} onChange={e=>put('blogger_id',e.target.value)} required><option value="">انتخاب بلاگر</option>{(d.bloggers||[]).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label><small>شرایط و ظرفیت در زمان ثبت دوباره بررسی می‌شوند؛ بلاگر باید حضورش را تأیید کند.</small></>:modal.kind==='move'?<><strong>{modal.item.title}</strong><small>زمان کل آفر تغییر می‌کند و همه رزروهای موجود دوباره منتظر تأیید خواهند بود.</small><label>شروع تازه<input type="datetime-local" aria-label="شروع تازه" value={form.start} onChange={e=>put('start',e.target.value)} required/></label><label>پایان تازه<input type="datetime-local" aria-label="پایان تازه" value={form.end} onChange={e=>put('end',e.target.value)} required/></label><label>دلیل تغییر<textarea aria-label="دلیل تغییر" value={form.reason} onChange={e=>put('reason',e.target.value)} minLength={3} required/></label></>:<><strong>{modal.item.blogger?.name}، {modal.item.campaign?.title}</strong><label>دلیل لغو<textarea aria-label="دلیل لغو" value={form.reason} onChange={e=>put('reason',e.target.value)} minLength={3} required/></label></>}
    {feedback&&<p role="alert" className="rd-error">{feedback}</p>}<button className="cta" type="submit" disabled={working}>{working?'در حال ثبت…':modal.kind==='cancel'?'ثبت لغو':modal.kind==='move'?'ثبت تغییر':'ثبت قرار'}</button>
   </form></Dialog>}
 </section>;
}
export default function RoadmapDesk({sample=true,api,rows,fullRows,urgentCount,queue,total,filterSettled,tabs,kind,setKind,text,setText,priority,setPriority,page,setPage,picked,setPicked,busy,onBulk,bulkResult,open,setOpen,detail,closeDetail}){
 const {n,ago}=useWords();const {t}=useApp();
 const [stats,setStats]=useState({appointments:0,free:0});
 const change=(fn,value)=>{setPicked([]);setOpen(null);fn(value);};
 const selected=rows.filter(r=>picked.includes(keyOf(r))).map(keyOf);
 const urgent=sample?fullRows.filter(r=>r.priority==='urgent').length:Number(urgentCount||0);
 const flip=(k)=>setPicked(selected.includes(k)?selected.filter(x=>x!==k):[...selected,k]);
 const ready=filterSettled&&!queue.busy&&!queue.error&&!busy;
 const toWeek=()=>document.getElementById('week')?.scrollIntoView({behavior:'smooth',block:'start'});
 const toQueue=()=>document.getElementById('queue')?.scrollIntoView({behavior:'smooth',block:'start'});
 const bulkRows=bulkResult?.results||[];
 return <div className="desk-x">
  <div className="rd-metrics">
   {[[total,'پرونده منتظر',()=>{setText('');setKind('');change(setPriority,'');toQueue();},'desk'],[urgent,'فوری',()=>{change(setPriority,'urgent');toQueue();},'warn'],[stats.appointments,'قرار این هفته',toWeek,'date'],[stats.free,'جای خالی',toWeek,'user']].map(([value,label,onClick,icon],i)=><button type="button" className={'rd-stat '+(i===1&&value?'urgent':'')} key={label} onClick={onClick}><i><Icon name={icon} size={20}/></i><b>{n(value)}</b><span>{t(label)}</span></button>)}
  </div>
  <section className="rd-panel" id="queue" aria-label={t('صف تصمیم')}>
   <div className="rd-heading"><h2>{t('صف تصمیم')}</h2><button type="button" className="ghost" aria-pressed={priority==='urgent'} onClick={()=>change(setPriority,priority==='urgent'?'':'urgent')}>{t(priority==='urgent'?'نمایش همه':'فقط فوری‌ها')}</button></div>
   <Chips label="نوع پرونده" options={tabs.map(([id,label])=>[id,id==='campaign'?'آفر':id==='review'?'گزارش':label])} value={kind} onPick={v=>change(setKind,v)}/>
   <Search label="جستجوی نام، شهر یا دسته" value={text} onChange={v=>change(setText,v)}/>
   {queue.error&&<p className="rd-error" role="alert">{t(queue.error)}</p>}{queue.busy&&<p role="status">{t('در حال باز شدن')}</p>}
   {!queue.busy&&!queue.error&&!rows.length&&<p>{t('چیزی در این دسته منتظر نیست.')}</p>}
   <div className="rd-list">
    {rows.map(r=><div key={keyOf(r)} className="rd-row case" data-case={keyOf(r)}>
     <label className="rd-tick"><input type="checkbox" aria-label={t('انتخاب')+' '+r.title} checked={selected.includes(keyOf(r))} disabled={!ready} onChange={()=>flip(keyOf(r))}/></label>
     <button type="button" className="rd-name" disabled={!ready} onClick={()=>setOpen(keyOf(r))}><Face name={r.title} path={r.current?.images?.[0]}/><span><strong dir="auto">{r.title}</strong><small>{t(kindFa[r.kind]||r.kind)}{r.kind==='user'&&'، '+t(r.current?.role==='BUSINESS'?'کسب‌وکار':'بلاگر')}</small></span></button>
     <span className={'rd-age '+(r.priority==='urgent'?'hot':'')}>{r.priority==='urgent'?t('فوری')+'، ':''}{ago(r.created_at)}</span>
    </div>)}
   </div>
   {rows.length>0&&<div className="rd-queuebar"><button type="button" className="ghost" disabled={!ready} onClick={()=>setPicked(selected.length===rows.length?[]:rows.map(keyOf))}>{t(selected.length===rows.length?'برداشتن انتخاب‌ها':'انتخاب همه')}</button><button type="button" className="cta" disabled={!ready||!selected.length} onClick={onBulk}>{t('تأیید انتخاب‌شده‌ها')}{selected.length>0&&' '+n(selected.length)}</button></div>}
   {bulkResult&&<div aria-live="polite">{bulkResult.error?<p className="rd-error">{t(bulkResult.error)}</p>:<><strong>{n(bulkResult.approved)} {t('تأیید شد')}{bulkResult.failed>0&&'، '+n(bulkResult.failed)+' '+t('تأیید نشد')}</strong>{bulkRows.filter(r=>!r.ok).map(r=><p key={r.kind+':'+r.id} className="rd-error">{r.title}: {t(r.error)}</p>)}</>}</div>}
   {(page>0||queue.data?.has_more)&&<div className="rd-pages"><button type="button" className="ghost" disabled={!page||!ready} onClick={()=>setPage(page-1)}>{t('قبلی')}</button><span>{n(page+1)}</span><button type="button" className="ghost" disabled={!queue.data?.has_more||!ready} onClick={()=>setPage(page+1)}>{t('بعدی')}</button></div>}
  </section>
  <div id="week"><Agenda api={api} onStats={setStats}/></div>
  {open&&detail&&<Dialog title={t('پرونده')} close={closeDetail}>{detail}</Dialog>}
 </div>;
}

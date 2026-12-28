import { useEffect, useRef, useState } from 'react';
import { useWords } from '../lib/kit.jsx';
import './RoadmapDesk.css';

const DAY=86400000, SHIFT=3.5*3600000;
const iranDay=(ms=Date.now())=>new Date(ms+SHIFT).toISOString().slice(0,10);
const local=(iso)=>new Date(Date.parse(iso)+SHIFT).toISOString().slice(0,16);
const keyOf=r=>r.kind+':'+r.id;
const held=new Set(['APPROVED','RECONFIRM','CONFIRMED','ATTENDED']);
const cancellable=new Set(['REQUESTED','WAITLIST','APPROVED','RECONFIRM','CONFIRMED']);
const statusFa={REQUESTED:'منتظر',WAITLIST:'صف انتظار',APPROVED:'تأیید اولیه',RECONFIRM:'تأیید دوباره',CONFIRMED:'قطعی',ATTENDED:'حضور ثبت شد',PENDING:'منتظر مدیر'};
const kindFa={user:'عضویت',campaign:'آفر',review:'گزارش',profile:'تغییر پروفایل'};
function Dialog({title,close,children}){
 const ref=useRef(null);
 useEffect(()=>{const d=ref.current;if(d&&!d.open)d.showModal();return ()=>{if(d?.open)d.close();};},[]);
 return <dialog ref={ref} className="rd-dialog" aria-label={title} onCancel={e=>{e.preventDefault();close();}}><header><strong>{title}</strong><button type="button" className="rd-plain" onClick={close}>بستن ×</button></header>{children}</dialog>;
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
 const {n,time}=useWords();
 const [offset,setOffset]=useState(0),[rev,setRev]=useState(0),[chosen,setChosen]=useState(''),[free,setFree]=useState(false);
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
 const formatted=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{weekday:'long',day:'numeric',month:'short',timeZone:'Asia/Tehran'});
 return <section className="rd-panel" aria-label="تقویم مرکزی همکاری‌ها">
  <div className="rd-heading"><div><h2>تقویم مرکزی همکاری‌ها</h2><p>{name} · ظرفیت روزانه حداکثر ۲ مهمان</p></div><button className="rd-cta" type="button" disabled={!current||!assignable.length||!(d.bloggers||[]).length} onClick={()=>open('assign')}>+ اختصاص قرار</button></div>
  <div className="rd-filters"><button type="button" aria-pressed={offset===0} className={'rd-pill '+(offset===0?'sel':'')} onClick={()=>setOffset(0)}>این هفته</button><button type="button" aria-pressed={offset===7} className={'rd-pill '+(offset===7?'sel':'')} onClick={()=>setOffset(7)}>هفته بعد</button>
   <label className="rd-pick"><span className="rd-only">کسب‌وکار</span><select aria-label="کسب‌وکار تقویم" value={businessId} onChange={e=>{setChosen(e.target.value);setResult('');}} disabled={x.busy||!business.length}>{business.map(b=><option key={b.id} value={b.id}>{b.details?.brand||b.name}</option>)}</select></label>
   <button type="button" aria-pressed={free} className={'rd-pill '+(free?'sel':'')} onClick={()=>setFree(v=>!v)}>ظرفیت خالی</button>
  </div>
  {result&&<p className="rd-success" role="status">{result}</p>}{x.error&&<p className="rd-error" role="alert">{x.error} <button type="button" onClick={()=>setRev(v=>v+1)}>دوباره</button></p>}{x.busy&&<p role="status">در حال دریافت قرارها…</p>}
  {current&&<div className="rd-calendar">{days.filter(day=>!free||day.left>0).map(day=><article className={'rd-day '+(day.date===today?'today':'')} key={day.date} data-day={day.date} data-used={day.used} data-free={day.left}>
    <b>{formatted.format(new Date(day.date+'T12:00:00+03:30'))}</b>
    {day.rows.length?day.rows.map(c=><div key={c.id} className={'rd-event '+(c.status==='PENDING'?'waiting':'')} data-campaign={c.id}>
      <strong>{c.title}</strong><span>{time(c.starts_at)} · {c.status==='PENDING'?'منتظر مدیر':n(c.reserved)+' رزرو'}</span>
      {invites.filter(v=>v.campaign_id===c.id&&(cancellable.has(v.status)||held.has(v.status))).map(v=><div className="rd-guest" key={v.id}><span>{v.blogger?.name||'مهمان'}</span><small>{statusFa[v.status]||v.status}</small>{cancellable.has(v.status)&&<button type="button" className="rd-action danger" aria-label={'لغو قرار '+v.blogger?.name} onClick={()=>open('cancel',v)}>لغو</button>}</div>)}
      {c.status==='ACTIVE'&&Date.parse(c.starts_at)>Date.now()&&<button type="button" className="rd-action" aria-label={'تغییر زمان '+c.title} onClick={()=>open('move',c)}>تغییر زمان</button>}
    </div>):<div className="rd-empty">قرار ندارد</div>}
    <div className="rd-capacity" aria-label={n(day.used)+' از ۲ رزرو'}>{[0,1].map(i=><i key={i} className={i<day.used?'full':''}/>)}</div>
    <small>{n(day.used)} از ۲ {day.used>=2?'· پر':day.left>0?'· '+n(day.left)+' آزاد':'· بدون آفر آزاد'}</small>
   </article>)}{free&&!days.some(day=>day.left>0)&&<p>در این هفته ظرفیت خالی نیست.</p>}</div>}
  <div className="rd-foot"><span>ظرفیت برای هر کسب‌وکار و روز مشترک است، نه هر آفر.</span><span>اختصاص / تغییر زمان / لغو با ثبت دلیل</span></div>
  {modal&&<Dialog title={modal.kind==='assign'?'اختصاص قرار':modal.kind==='move'?'تغییر زمان آفر':'لغو همکاری'} close={close}><form className="rd-form" onSubmit={send}>
    {modal.kind==='assign'?<><label>آفر<select aria-label="آفر اختصاصی" value={form.campaign_id} onChange={e=>put('campaign_id',e.target.value)} required>{assignable.map(c=><option key={c.id} value={c.id}>{c.title} · {time(c.starts_at)} · {n(c.remaining)} جای خالی</option>)}</select></label><label>بلاگر<select aria-label="بلاگر اختصاصی" value={form.blogger_id} onChange={e=>put('blogger_id',e.target.value)} required><option value="">انتخاب بلاگر</option>{(d.bloggers||[]).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label><small>شرایط و ظرفیت در زمان ثبت دوباره بررسی می‌شوند؛ بلاگر باید حضورش را تأیید کند.</small></>:modal.kind==='move'?<><strong>{modal.item.title}</strong><small>زمان کل آفر تغییر می‌کند و همه رزروهای موجود دوباره منتظر تأیید خواهند بود.</small><label>شروع تازه<input type="datetime-local" aria-label="شروع تازه" value={form.start} onChange={e=>put('start',e.target.value)} required/></label><label>پایان تازه<input type="datetime-local" aria-label="پایان تازه" value={form.end} onChange={e=>put('end',e.target.value)} required/></label><label>دلیل تغییر<textarea aria-label="دلیل تغییر" value={form.reason} onChange={e=>put('reason',e.target.value)} minLength={3} required/></label></>:<><strong>{modal.item.blogger?.name} · {modal.item.campaign?.title}</strong><label>دلیل لغو<textarea aria-label="دلیل لغو" value={form.reason} onChange={e=>put('reason',e.target.value)} minLength={3} required/></label></>}
    {feedback&&<p role="alert" className="rd-error">{feedback}</p>}<button className="rd-cta" type="submit" disabled={working}>{working?'در حال ثبت…':modal.kind==='cancel'?'ثبت لغو':modal.kind==='move'?'ثبت تغییر':'ثبت اختصاص'}</button>
   </form></Dialog>}
 </section>;
}
export default function RoadmapDesk({sample=true,api,rows,fullRows,urgentCount,queue,total,filterSettled,tabs,kind,setKind,text,setText,priority,setPriority,page,setPage,picked,setPicked,busy,onBulk,bulkResult,open,setOpen,detail,closeDetail}){
 const {n,ago}=useWords();
 const [stats,setStats]=useState({appointments:0,free:0});
 const change=(fn,value)=>{setPicked([]);setOpen(null);fn(value);};
 const selected=rows.filter(r=>picked.includes(keyOf(r))).map(keyOf);
 const urgent=sample?fullRows.filter(r=>r.priority==='urgent').length:Number(urgentCount||0);
 const flip=(k)=>setPicked(selected.includes(k)?selected.filter(x=>x!==k):[...selected,k]);
 const ready=filterSettled&&!queue.busy&&!queue.error&&!busy;
 return <div className="roadmap-desk" dir="rtl"><p className="rd-concept">{sample?'نسخه آزمایشی · داده‌های نمونه':'دیتابیس اصلی · فقط پرونده‌های مجاز'}</p>
  <div className="rd-metrics">
   {[[total,'پرونده منتظر'],[urgent,'اولویت فوری'],[stats.appointments,'قرار کسب‌وکار در هفته'],[stats.free,'جای خالی منتخب']].map(([value,label],i)=><div className={'rd-stat '+(i===1?'urgent':'')} key={label}><b>{n(value)}</b><span>{label}</span></div>)}
  </div>
  <section className="rd-panel" aria-label="صف تصمیم"><div className="rd-heading"><div><h2>صف تصمیم</h2><p>پرونده‌های فوری در بالا؛ هر انتخاب یک پرونده مشخص است.</p></div><button type="button" className="rd-plain" onClick={()=>{change(setKind,'');setPriority('');setText('');setPage(0);}}>نمایش همه {n(total)} پرونده</button></div>
   <div className="rd-filters">{tabs.map(([id,label])=><button key={id} type="button" aria-pressed={kind===id} className={'rd-pill '+(kind===id?'sel':'')} onClick={()=>change(setKind,id)}>{id==='campaign'?'آفر':id==='review'?'گزارش':label}</button>)}
    <button type="button" aria-pressed={priority==='urgent'} className={'rd-pill '+(priority==='urgent'?'sel':'')} onClick={()=>change(setPriority,priority==='urgent'?'':'urgent')}>اولویت فوری</button>
    <input className="rd-search" type="search" aria-label="جستجوی پرونده" placeholder="جستجوی نام، شهر و دسته…" value={text} onChange={e=>change(setText,e.target.value)}/>
   </div>
   {queue.error&&<p className="rd-error" role="alert">{queue.error}</p>}{queue.busy&&<p role="status">در حال دریافت پرونده‌ها…</p>}
   {!queue.busy&&!rows.length&&<p>چیزی در این دسته منتظر نیست.</p>}
   <div className="rd-table" aria-label="فهرست پرونده‌ها"><div className="rd-table-head"><span>پرونده</span><span className="rd-hide-mobile">نوع</span><span>اولویت</span><span>مدت انتظار</span><span className="rd-hide-mobile">جزئیات</span></div>
    {rows.map(r=><div key={keyOf(r)} className="rd-row" data-case={keyOf(r)}><div className="rd-entity"><input type="checkbox" aria-label={'انتخاب '+r.title} checked={selected.includes(keyOf(r))} disabled={!ready} onChange={()=>flip(keyOf(r))}/><span className="rd-initial" aria-hidden>{String(r.title||'؟')[0]}</span><button type="button" className="rd-name" disabled={!ready} onClick={()=>setOpen(keyOf(r))}>{r.title}</button></div><span className="rd-hide-mobile">{kindFa[r.kind]||r.kind}</span><span><span className={'rd-badge '+(r.priority==='urgent'?'hot':'normal')}>{r.priority==='urgent'?'فوری':'عادی'}</span></span><span>{ago(r.created_at)}</span><button type="button" className="rd-link rd-hide-mobile" disabled={!ready} onClick={()=>setOpen(keyOf(r))}>بررسی ←</button></div>)}
   </div>
   <div className="rd-queuebar"><span>{n(selected.length)} پرونده انتخاب شده · نتیجه هر مورد جداگانه بررسی می‌شود.</span><div><button type="button" className="rd-plain" disabled={!ready||!rows.length} onClick={()=>setPicked(selected.length===rows.length?[]:rows.map(keyOf))}>{selected.length===rows.length&&rows.length?'هیچ‌کدام':'انتخاب این صفحه'}</button><button type="button" className="rd-cta" disabled={!ready||!selected.length} onClick={onBulk}>تأیید موارد انتخابی</button></div></div>
   {bulkResult&&<div className="rd-results" aria-live="polite">{bulkResult.error?<p className="rd-error">{bulkResult.error}</p>:<><strong>{n(bulkResult.approved)} تأیید شد · {n(bulkResult.failed)} تأیید نشد</strong>{bulkResult.results.map(r=><p key={r.kind+':'+r.id} className={r.ok?'rd-success':'rd-error'}>{r.title}: {r.ok?'تأیید شد':r.error}</p>)}</>}</div>}
   {(page>0||queue.data?.has_more)&&<div className="rd-pages"><button type="button" disabled={!page||!ready} onClick={()=>setPage(page-1)}>قبلی</button><span>صفحه {n(page+1)}</span><button type="button" disabled={!queue.data?.has_more||!ready} onClick={()=>setPage(page+1)}>بعدی</button></div>}
  </section>
  <Agenda api={api} onStats={setStats}/>
  <p className="rd-note">بدون کارت QR جدید، رتبه‌بندی یا گزارش بازدهی تبلیغات. پرونده‌های واقعی فقط در نشست مجاز مدیر نمایش داده می‌شوند.</p>
  {open&&detail&&<Dialog title="پرونده باز" close={closeDetail}>{detail}</Dialog>}
 </div>;
}

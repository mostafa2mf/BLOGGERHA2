import { Icon, Link, useApp } from '../lib/app.jsx';
import { useWords } from '../lib/kit.jsx';
import { activeBlogger, personalOpportunities } from './matching.js';
import { KIND } from './words.js';
import '../styles/matching-panels.css';
const words={requested:['در انتظار بررسی','Awaiting review'],booked:['رزرو شده','Booked'],attended:['حضور ثبت شده','Attendance recorded'],completed:['همکاری تکمیل شد','Collaboration completed']};
const pick=(lang,fa,en)=>lang==='en'?en:fa;
const owned=(me,snapshot)=>activeBlogger(me)&&snapshot?.owner===me.id;
export function OwnActivity({me,snapshot}){
 const {lang,t}=useApp(); const {n}=useWords(),counts=snapshot?.activity;
 if(!owned(me,snapshot)||!counts||Object.keys(words).some(k=>!Number.isSafeInteger(counts[k])||counts[k]<0))return null;
 return <section className="ivory-match-surface own-activity" aria-label={t('قرارهای من')}>
   <h2>{t('قرارهای من')}</h2><p className="ivory-panel-sub">{pick(lang,'آمار فعالیت در داده‌های بارگیری‌شده','Activity in the records currently loaded')}</p>
   <div className="own-activity-grid">{Object.entries(words).map(([k,[fa,en]])=><div key={k} className="own-stat"><strong>{n(counts[k])}</strong><span>{pick(lang,fa,en)}</span></div>)}</div>
   {counts.unknown>0&&<p className="ivory-panel-small">{pick(lang,'وضعیت بعضی قرارها هنوز مشخص نیست.','Some visit statuses are not yet known.')}</p>}
   <p className="ivory-panel-note">{pick(lang,'این اعداد رتبه، امتیاز یا بازدهی تبلیغات نیستند.','These counts are not a rank, score or advertising return.')}</p>
 </section>;
}
export function OwnOpportunities({me,snapshot,city,kept=[],onKeep,onOpen,onExplore}){
 const {lang,t}=useApp();
 if(!owned(me,snapshot))return null;
 const offers=personalOpportunities(me,snapshot.offers,city);
 return <section className="ivory-match-surface own-opportunities" aria-label={t('برای تو')}>
  <h2>{t('برای تو')}</h2><p className="ivory-panel-sub">{pick(lang,'فرصت‌های مناسب و دارای ظرفیت در شهر پروفایل','Suitable opportunities with availability in your profile city')}</p>
  {offers.slice(0,6).map(o=><div key={o.key} className="own-offer-row">
   <button type="button" className="own-offer-open" onClick={()=>onOpen(o)} aria-label={t('دیدن')+' '+o.title}><span className="match-icon" aria-hidden="true"><Icon name={KIND[o.category]||'gift'} size={20}/></span><span><strong dir="auto">{t(o.title)}</strong><small>{t(o.city)} • {t(o.category)} • {pick(lang,'دارای ظرفیت','Availability reported')}</small></span></button>
   <button type="button" className="match-keep" aria-pressed={kept.includes(o.key)} onClick={()=>onKeep(o.key)} aria-label={t('ذخیره')+' '+o.title}><Icon name="heart" size={19}/></button>
  </div>)}
  {!offers.length&&<p className="ivory-panel-small">{pick(lang,'فعلاً آفر متناسب و دارای ظرفیت پیدا نشد.','No suitable available offers right now.')}</p>}
  <Link to="/blogger/explore" className="cta match-explore-link" onNavigate={onExplore}>{t('همه آفرها')}</Link>
  <p className="ivory-panel-note">{pick(lang,'صلاحیت نهایی هنگام باز کردن آفر بررسی می‌شود.','Final eligibility is checked when you open the offer.')}</p>
 </section>;
}

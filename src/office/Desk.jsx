import { useEffect, useRef, useState } from 'react';
import { Icon, Link, Split, useApp, useBack, useWide } from '../lib/app.jsx';
import { Shell, Wells } from './Glass.jsx';
import { Chips, Facts, Pages, Reason, Row, Search, Shots, State, useCalmText, useLoad, useWords } from './kit.jsx';
import { Card, Dots, Meters, Ring, Sparks, Tile, Trend } from './charts.jsx';
import { act as nativeAct, look as nativeLook, run, useBoss } from './server.js';
import { liveAdminRoadmap } from './admin-adapter.mjs';
// The production RPC checks active ADMIN and MFA on every operation.
const liveRoadmap = liveAdminRoadmap({act:nativeAct,run},true);
import RoadmapDesk from './RoadmapDesk.jsx';
import { Hero, Lately } from './HomeBoard.jsx';
import { planFor } from './member-link.js';

const KIND = { user: 'عضویت', campaign: 'کمپین', review: 'ریویو', profile: 'تغییر پروفایل' };
const TABS = [['', 'همه'], ...Object.entries(KIND)];
const YES = { user: 'ACTIVE', campaign: 'ACTIVE', review: 'APPROVED', profile: 'APPROVED' };
const QUICK = {
  fix: ['یک بخش ناقص است', 'اطلاعات با مدرک نمی‌خواند', 'تصویر مناسب نیست'],
  no: ['شرایط لازم را ندارد', 'اطلاعات نادرست است', 'تکراری است'],
};
const FIELD = { instagram: 'صفحه اینستاگرام', city: 'شهر', category: 'دسته', brand: 'نام مجموعه', address: 'نشانی' };
const tehran = (add = 0) => new Date(Date.now() + 3.5 * 3600000 + add * 86400000).toISOString().slice(0, 10);

/** What can be checked without judgement. The person decides about the rest. */
function checksOf(cur) {
  const c = cur.current;
  const d = c.details || {};
  if (cur.kind === 'user')
    return [
      c.role === 'BLOGGER' && [Number(d.followers) >= 100000, Number(d.followers) >= 100000 ? 'فالوور دست‌کم ۱۰۰ هزار است' : 'فالوور کمتر از ۱۰۰ هزار است'],
      [!!(d.city && d.category), d.city && d.category ? 'شهر و دسته‌بندی کامل است' : 'شهر یا دسته خالی است'],
      c.role === 'BUSINESS'
        ? [!!d.address, d.address ? 'نشانی ثبت شده' : 'نشانی ثبت نشده']
        : [!!d.instagram, d.instagram ? 'لینک اینستاگرام درست است' : 'لینک اینستاگرام ندارد'],
    ].filter(Boolean);
  if (cur.kind === 'campaign')
    return [
      [!!c.requirements, c.requirements ? 'شرایط انتشار محتوا نوشته شده' : 'شرایط انتشار محتوا نوشته نشده'],
      [new Date(c.starts_at) > new Date(), new Date(c.starts_at) > new Date() ? 'زمانش نرسیده است' : 'زمانش گذشته است'],
      [!!c.address, 'نشانی و ظرفیت کامل است'],
      [c.images?.length > 0, c.images?.length ? 'تصویر دارد' : 'تصویر ندارد'],
    ];
  if (cur.kind === 'review')
    return [
      [c.images?.length === 4, 'هر چهار عکس رسیده است'],
      [!!c.body, c.body ? 'متن ریویو کامل است' : 'متن ریویو خالی است'],
    ];
  return [[c.status === 'ACTIVE', 'حساب فعال است']];
}

/** The numbers above the queue. Staff without access to statistics see only the queue. */
function Board({ x, desk, kinds, visits, charts }) {
  const { t, n } = useWords();
  const seats = visits.reduce((sum, v) => sum + v.capacity, 0);
  const taken = visits.reduce((sum, v) => sum + v.reserved, 0);
  const share = x && x.current.invitations ? x.current.completed / x.current.invitations : 0;
  const count = (s) => x.statuses.find((q) => q.status === s)?.count || 0;
  if (charts)
    return (
      <div className="board">
        {x && (
          <Card icon="bars" title="روند ۳۰ روز" wide>
            <Trend
              series={x.series}
              keys={[
                ['invitations', 'درخواست همکاری'],
                ['completed', 'همکاری تمام‌شده'],
              ]}
            />
          </Card>
        )}
        {x && (
          <Card icon="tick" title="نتیجه همکاری‌ها">
            <Ring
              middle={n(x.current.invitations)}
              label="درخواست"
              parts={[
                { name: 'حاضر شد', n: count('ATTENDED') },
                { name: 'قطعی', n: count('CONFIRMED') },
                { name: 'در انتظار', n: count('REQUESTED') + count('WAITLIST') + count('APPROVED') + count('RECONFIRM') },
                { name: 'لغو یا رد', n: count('CANCELLED') + count('REJECTED') },
              ]}
            />
          </Card>
        )}
        <Card icon="flag" title="صف بر اساس نوع">
          <Meters rows={kinds} />
        </Card>
      </div>
    );
  return (
    <div className="board tiles-only">
      <Tile tone="pearl" icon="desk" name="منتظر تصمیم" value={n(kinds.reduce((sum, k) => sum + k.n, 0))}>
        {x && <Sparks values={x.series.slice(-8).map((s) => s.registrations)} />}
      </Tile>
      {desk?.unanswered != null && <Tile icon="chat" name="پیام بی‌پاسخ" value={n(desk.unanswered)} note={t('همین حالا')} />}
      {x && (
        <Tile
          icon="user"
          name="عضو فعال"
          value={n(x.active_bloggers + x.active_businesses)}
          note={`${n(x.active_bloggers)} ${t('بلاگر')}`}
        />
      )}
      {x && (
        <Tile tone="gold" icon="tick" name="همکاری تمام‌شده" value={t(n(Math.round(share * 100)) + '٪')} note={t('از درخواست‌های ۳۰ روز')}>
          <Dots part={share} />
        </Tile>
      )}
      <Tile icon="date" name="صندلی پر این هفته" value={`${n(taken)} / ${n(seats)}`}>
        <span className="bar-line">
          <i style={{ width: (seats ? taken / seats : 0) * 100 + '%' }} />
        </span>
      </Tile>
    </div>
  );
}

export default function Desk({ me }) {
  const { t, n, time, ago, comma } = useWords();
  const { say } = useApp();
  // New roadmap actions exist solely in the explicit sample office; real auth never calls them.
  const sample = useBoss().sample === true;
  const actual = !sample && me.role === 'ADMIN' && me.status === 'ACTIVE';
  const preview = (sample || actual) && me.role === 'ADMIN' && me.status === 'ACTIVE';
  const {act,look}=actual?liveRoadmap:{act:nativeAct,look:nativeLook};
  const lock=useRef(false);
  const [priority,setPriority]=useState('');
  const [bulkResult,setBulkResult]=useState(null);
  const keyOf=(r)=>preview?r.kind+':'+r.id:r.id;
  const [kind, setKind] = useState('');
  const [text, setText] = useState('');
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(null);
  const [mode, setMode] = useState(null);
  const [field, setField] = useState('instagram');
  const [picked, setPicked] = useState(null);
  const [busy, setBusy] = useState(false);
  // a new turn closes the finished case on phones
  const [turn, setTurn] = useState(0);
  const search = useCalmText(text);
  const queueKey=JSON.stringify([kind,search,page,preview?priority:'']);
  const queue=useLoad(async ()=>{
    const result=await look('approvals',{kind,search,page,...(preview?{priority}:{})});
    return preview&&!result.error&&result.data?{...result,data:{...result.data,filterKey:queueKey}}:result;
  },queueKey);
  const filterSettled=!preview||(text.trim()===search&&queue.data?.filterKey===queueKey);
  const joins = useLoad(() => run('join_desk_v1'), 'once');
  const wide = useWide(960);
  const may = me.role === 'ADMIN' || me.permissions?.includes('analytics');
  const all = useLoad(async () => (may ? look('analytics', { days: 30 }) : { data: null }), 'once');
  const week = useLoad(() => look('calendar', { from: tehran(), to: tehran(7) }), 'once');
  const rows = queue.data?.rows || [];
  // the whole queue, whatever filter is on
  const full = useLoad(() => look('approvals'), 'once');
  const kinds = Object.entries(KIND).map(([id, name]) => ({ name, n: actual ? Number(full.data?.kind_totals?.[id]||0) : (full.data?.rows || []).filter((r) => r.kind === id).length }));
  const cur=rows.find((r)=>keyOf(r)===open)||rows[0];
  useEffect(()=>{setPage(0);if(preview){setPicked(null);setOpen(null);}},[kind,search,priority,preview]);
  useEffect(()=>setMode(null),[cur&&keyOf(cur)]);
  // beside the queue there is always an open case: the first one, until another is chosen
  const beside=useWide(1100);
  const firstKey=rows[0]?keyOf(rows[0]):null;
  const known=rows.some(r=>keyOf(r)===open);
  useEffect(()=>{if(preview&&beside&&!queue.busy&&!known&&open!==firstKey)setOpen(firstKey);},[preview,beside,queue.busy,known,firstKey,open]);
  useBack(!!mode, () => setMode(null));
  useBack(!!picked, () => setPicked(null));

  const refresh = () => {
    setTurn(turn + 1);
    setMode(null);
    setOpen(null);
    queue.again();
    joins.again();
    full.again();
  };
  const decide = async (status, reason, words) => {
    if(preview&&(lock.current||!cur||keyOf(cur)!==open))return;
    if(preview)lock.current=true;
    setBusy(true);
    let error;
    try{({error}=await act('decision',{kind:cur.kind,id:cur.id,status,reason}));}
    catch{error='این کار انجام نشد.';}
    finally{if(preview)lock.current=false;setBusy(false);}
    say(error || words);
    if (!error) refresh();
  };
  const askFix = async (reason) => {
    if (cur.kind !== 'user') return decide('CHANGES', reason, 'برای اصلاح برگشت.');
    const { error } = await run('member_experience', { op: 'request_fix', args: { id: cur.id, field, reason } });
    say(error || 'برای اصلاح برگشت.');
    return error ? undefined : refresh();
  };
  const many = async () => {
    if(preview){
      if(lock.current||queue.busy||queue.error||!filterSettled||!picked?.length)return;
      const items=rows.filter(r=>picked.includes(keyOf(r))).map(({kind,id,revision})=>({kind,id,...(actual?{revision}:{})}));
      if(!items.length)return;
      lock.current=true;setBusy(true);
      try{
        const result=await act('decision_bulk_v1',{items});
        if(result.error||!Array.isArray(result.data?.results)){setBulkResult({error:result.error||'نتیجه تأیید معتبر نیست.'});say(result.error||'نتیجه تأیید معتبر نیست.');}
        else{
          const names=new Map(rows.map(r=>[keyOf(r),r.title]));
          setBulkResult({...result.data,results:result.data.results.map(r=>({...r,title:names.get(r.kind+':'+r.id)||'پرونده'}))});
          setPicked(null);refresh();
        }
      }catch{setBulkResult({error:'این کار انجام نشد.'});}
      finally{lock.current=false;setBusy(false);}
      return;
    }
    setBusy(true);
    let done = 0;
    let fault = '';
    for (const r of rows.filter((x) => picked.includes(x.id))) {
      const { error } = await act('decision', { kind: r.kind, id: r.id, status: YES[r.kind] });
      if (error) fault = error;
      else done += 1;
    }
    setBusy(false);
    setPicked(null);
    say(fault ? `${t(fault)} (${n(done)})` : 'همه تأیید شدند.');
    refresh();
  };
  const flip = (id) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  const c = cur?.current || {};
  const d = c.details || {};
  const p = cur?.proposed;
  const pd = p?.details || {};
  const total = actual ? Number(full.data?.total||0) : kinds.reduce((sum, k) => sum + k.n, 0);
  const checks = cur ? checksOf(cur) : [];
  const good = checks.filter(([ok]) => ok).length;

  const charts = <Board charts x={all.data} kinds={kinds} visits={[]} />;

  const detail = cur && (
          <section aria-label={t('پرونده باز')} className="glass folder" aria-busy={busy}>
            <p className="kind">
              {t(KIND[cur.kind])}
              {comma}
              {ago(cur.created_at)}
            </p>
            <h2 dir="auto">{cur.title}</h2>
            {(cur.kind === 'user' || cur.kind === 'profile') && (
              <Wells
                rows={p ? [] : [
                  ['نام', c.name],
                  ['نام مجموعه', d.brand],
                  ['اینستاگرام', /instagram\.com\/([\w.]+)/.exec(d.instagram||'')?.[1] && '@'+/instagram\.com\/([\w.]+)/.exec(d.instagram)[1]],
                  ['فالوور اظهارشده', d.followers && n(d.followers)],
                  ['شهر', d.city],
                  ['دسته', d.category],
                  ['موبایل', d.phone],
                  ['ایمیل', c.email, true],
                  ['نشانی', d.address, true],
                ]}
              />
            )}
            {cur.kind === 'profile' && (
              <Facts
                rows={[
                  ['نام', p ? p.name : c.name, p ? c.name : undefined],
                  ['نام مجموعه', p ? pd.brand : d.brand, p ? d.brand : undefined],
                  ['ایمیل', c.email],
                  ['موبایل', <bdi key="m">{p ? pd.phone : d.phone}</bdi>],
                  ['شهر', p ? pd.city : d.city, p ? d.city : undefined],
                  ['دسته', p ? pd.category : d.category, p ? d.category : undefined],
                  ['فالوور', (p ? pd : d).followers && n((p ? pd : d).followers), p ? n(d.followers) : undefined],
                  ['نشانی', p ? pd.address : d.address, p ? d.address : undefined],
                ]}
              />
            )}
            {/^https:\/\/(www\.)?instagram\.com\//.test((p ? pd : d).instagram || '') && (
              <a className="ghost out" href={(p ? pd : d).instagram} target="_blank" rel="noreferrer">
                {t('دیدن صفحه اینستاگرام')}
              </a>
            )}
            {cur.kind === 'campaign' && (
              <Facts
                rows={[
                  ['هدیه', c.offer],
                  ['محتوای خواسته‌شده', c.requirements],
                  ['شروع', time(c.starts_at)],
                  ['پایان', time(c.ends_at)],
                  ['شهر', c.city],
                  ['نشانی', c.address],
                  ['ظرفیت', n(c.capacity)],
                  ['حداقل فالوور', n(c.min_followers)],
                  ['توضیح', c.description],
                ]}
              />
            )}
            {cur.kind === 'review' && (
              <Facts
                rows={[
                  ['امتیاز', n(c.rating)],
                  ['متن', c.body],
                ]}
              />
            )}
            <Shots paths={p ? p.images : c.images} />
            <div className="proof">
              <h3>
                {t('بررسی خودکار')}
                <strong>
                  {n(good)} / {n(checks.length)}
                </strong>
              </h3>
              <ul>
                {checks.map(([ok, words]) => (
                  <li key={words} className={ok ? 'ok' : 'no'}>
                    <Icon name={ok ? 'tick' : 'warn'} size={18} />
                    {t(words)}
                  </li>
                ))}
              </ul>
            </div>
            {!mode && (
              <div className="acts">
                <button type="button" className="cta" disabled={busy} onClick={() => decide(YES[cur.kind], '', 'تأیید شد.')}>
                  {t('تأیید')}
                </button>
                {cur.kind !== 'profile' && (
                  <button type="button" className="ghost" disabled={busy} onClick={() => setMode('fix')}>
                    {t('درخواست اصلاح')}
                  </button>
                )}
                <button type="button" className="ghost no" disabled={busy} onClick={() => setMode('no')}>
                  {t('رد')}
                </button>
              </div>
            )}
            {mode === 'fix' && (
              <Reason
                title="چه چیزی اصلاح شود؟"
                quick={QUICK.fix}
                action="برگرداندن برای اصلاح"
                onSend={askFix}
                onClose={() => setMode(null)}
              >
                {cur.kind === 'user' && (
                  <Chips
                    label="بخش"
                    options={Object.entries(FIELD).filter(([id]) => c.role === 'BUSINESS' || !['brand', 'address'].includes(id))}
                    value={field}
                    onPick={setField}
                  />
                )}
              </Reason>
            )}
            {mode === 'no' && (
              <Reason
                title="دلیل رد چیست؟"
                quick={QUICK.no}
                danger
                action="رد کردن"
                onSend={(r) => decide('REJECTED', r, 'رد شد.')}
                onClose={() => setMode(null)}
              />
            )}
          </section>
        );
  const urgent=sample?(full.data?.rows||[]).filter(r=>r.priority==='urgent').length:Number(full.data?.urgent_count||0);
  const toQueue=()=>document.getElementById('queue')?.scrollIntoView({behavior:'smooth',block:'start'});
  const choose=(fn,value)=>{setPicked(null);setOpen(null);setKind('');setText('');fn(value);toQueue();};
  if(preview)return (
    <Shell id="Admin" title={t('تصمیم‌ها و برنامه‌ریزی')} sub={t('امروز چه چیزی به تصمیم تو نیاز دارد؟')} action={
      <Link to="/admin/collaborations" className="cta" onNavigate={()=>planFor({})}><Icon name="plus"/>{t('ایجاد قرار جدید')}</Link>}>
      <Hero total={total} users={kinds[0].n} urgent={urgent} unanswered={joins.data?.unanswered} week={week.data?.rows||[]} x={all.data} onQueue={()=>choose(setPriority,'')} onUrgent={()=>choose(setPriority,'urgent')} />
      <RoadmapDesk rows={rows} queue={queue} filterSettled={filterSettled}
        tabs={TABS} kind={kind} setKind={setKind} text={text} setText={setText} priority={priority} setPriority={setPriority}
        page={page} setPage={(next)=>{setPicked(null);setOpen(null);setPage(next);}}
        picked={picked||[]} setPicked={setPicked} busy={busy} onBulk={many} bulkResult={bulkResult}
        open={open} setOpen={setOpen} detail={detail} closeDetail={()=>{setOpen(null);setMode(null);}} />
      {all.data && charts}
      <Lately />
    </Shell>
  );
  return (
    <Shell
      id="Admin"
      sub={t('میز مدیر')}
      title={full.data ? (total ? `${n(total)} ${t('تصمیم منتظر توست')}` : t('صف خالی است')) : t('میز تصمیم')}
    >
      <Board x={all.data} desk={joins.data} kinds={kinds} visits={week.data?.rows || []} />
      {wide && charts}
      <div className="tools-row">
        <Search label="جستجوی عضو یا کمپین" value={text} onChange={setText} />
        <Chips label="نوع پرونده" options={TABS} value={kind} onPick={setKind} />
      </div>
      <Split key={turn} back="همه پرونده‌ها">
        <section aria-label={t('صف تصمیم')} className="card">
          {rows.length > 1 && (
            <div className="many">
              <button type="button" className="ghost" onClick={() => setPicked(picked ? null : [])}>
                {t(picked ? 'پایان انتخاب' : 'انتخاب چندتایی')}
              </button>
              {picked && (
                <button
                  type="button"
                  className="ghost"
                  onClick={() => setPicked(picked.length === rows.length ? [] : rows.map((r) => r.id))}
                >
                  {t(picked.length === rows.length ? 'هیچ‌کدام' : 'همه')}
                </button>
              )}
            </div>
          )}
          {rows.map((r) => (
            <Row
              key={r.id}
              on={r === cur}
              box={picked ? picked.includes(r.id) : undefined}
              onOpen={() => (picked ? flip(r.id) : setOpen(r.id))}
              name={r.title}
              line={t(KIND[r.kind]) + (r.kind === 'user' ? comma + t(r.current.role === 'BUSINESS' ? 'کسب‌وکار' : 'بلاگر') : '')}
              tag={ago(r.created_at)}
              late={Date.now() - new Date(r.created_at) > 86400000}
            />
          ))}
          {picked?.length > 0 && (
            <div className="bulk glass">
              <button type="button" className="cta" disabled={busy} onClick={many}>
                {t('تأیید')} {n(picked.length)} {t('پرونده')}
              </button>
            </div>
          )}
          <State from={queue} empty={!rows.length && 'چیزی در این دسته منتظر نیست.'} />
          <Pages page={page} more={queue.data?.has_more} onGo={setPage} />
        </section>
        {detail}
      </Split>
      {!wide && <div className="later">{charts}</div>}
      <section className="week card">
        <h2>{t('قرارهای هفت روز آینده')}</h2>
        <State from={week} empty={!week.data?.rows?.length && 'قراری در این هفته ثبت نشده.'} />
        {week.data?.rows?.map((w) => (
          <div key={w.id}>
            <span>
              <strong dir="auto">{w.title}</strong>
              <small dir="auto">
                {w.business_name}
                {comma}
                {w.city}
              </small>
            </span>
            <span>
              {time(w.starts_at)}
              <small>
                {n(w.reserved)} {t('از')} {n(w.capacity)}
              </small>
            </span>
          </div>
        ))}
      </section>
    </Shell>
  );
}

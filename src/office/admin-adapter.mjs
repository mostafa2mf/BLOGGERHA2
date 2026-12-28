// Use with the signed-in gate {run,act}, never with the sample world.
const ERR='اتصال واقعی این بخش تأیید نشده است.';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const revision=/^[a-f0-9]{32}$/;
const kinds=new Set(['user','campaign','review','profile']);
const okay=r=>r&& !r.error && r.data && !r.data.error;
const fail=()=>({error:ERR});
const id=x=>typeof x==='string'&&UUID.test(x);
export function liveAdminRoadmap(gate,enabled=false){
 if(!enabled||typeof gate?.run!=='function'||typeof gate?.act!=='function')return {look:async()=>fail(),act:async()=>fail()};
 const rpc=(op,args)=>gate.run('admin_roadmap_v1',{op,args});
 const pages=async(fetch,max=100)=>{
   let all=[],p=0,seen=new Set();
   while(p<max){
     const r=await fetch(p);
     if(!okay(r)||!Array.isArray(r.data.rows)||typeof r.data.has_more!=='boolean')return fail();
     for(const row of r.data.rows){if(!id(row.id)||seen.has(row.id))return fail();seen.add(row.id);all.push(row);}
     if(!r.data.has_more)return {data:{rows:all,has_more:false,total:all.length}};
     if(!r.data.rows.length)return fail();p++;
   }return fail();
 };
 return {
  async look(mode,params={}){
   if(mode==='approvals'){
    const r=await rpc('queue',params);
    if(!okay(r)||!Array.isArray(r.data.rows)||!Number.isInteger(r.data.total)||typeof r.data.has_more!=='boolean'||r.data.rows.some(row=>!id(row.id)||!kinds.has(row.kind)||!revision.test(row.revision)))return fail();
    return r;
   }
   if(mode==='calendar')return pages(page=>rpc('calendar',{...params,page}));
   if(mode==='members')return pages(page=>gate.act('adm_query',{...params,mode,page}));
   return gate.act('adm_query',{...params,mode});
  },
  async act(action,payload={}){
   switch(action){
    case 'decision_bulk_v1':{
      const items=payload.items;
      if(!Array.isArray(items)||items.length<1||items.length>20||items.some(x=>!id(x.id)||!kinds.has(x.kind)||!revision.test(x.revision))||new Set(items.map(x=>x.kind+':'+x.id)).size!==items.length)return fail();
      const r=await rpc('bulk',{items:items.map(({id,kind,revision})=>({id,kind,revision}))});
      if(!okay(r)||!Array.isArray(r.data.results)||r.data.results.length!==items.length)return fail();
      const wanted=new Set(items.map(x=>x.kind+':'+x.id));const actual=new Set();
      for(const a of r.data.results){const k=a.kind+':'+a.id;if(!wanted.has(k)||actual.has(k)||typeof a.ok!=='boolean')return fail();actual.add(k);}
      if(r.data.approved!==r.data.results.filter(a=>a.ok).length||r.data.failed!==r.data.results.filter(a=>!a.ok).length)return fail();
      return r;
    }
    case 'schedule_assign_v1':{
      if(!id(payload.campaign_id)||!id(payload.blogger_id))return fail();
      const r=await gate.act('adm_invite',{id:payload.campaign_id,blogger_id:payload.blogger_id});
      return okay(r)&&r.data.ok===true&&id(r.data.invite_id)?r:fail();
    }
    case 'schedule_change_v1':{
      const r=await rpc('schedule_change',payload);return okay(r)&&r.data.ok===true&&id(r.data.change_id)?r:fail();
    }
    case 'invite_update':{
      if(!id(payload.id)||payload.status!=='CANCELLED'||String(payload.reason??'').trim().length<3)return fail();
      const r=await gate.act(action,payload);return okay(r)&&r.data.ok===true?r:fail();
    }
    default:return gate.act(action,payload);
   }
  }
 };
}
// Reuse only a campaign already verified as returned from signed-in owner's private list.
// A new campaign goes through existing campaign_save, with new dates/images entered explicitly.
export function copyBusinessOffer(source,ownId){
 if(!id(ownId)||source?.business_id!==ownId||!id(source.id)||source.status==='DELETED')return null;
 const fields=['title','description','category','campaign_type','city','address','capacity','min_followers','offer','requirements','is_free'];
 return {...Object.fromEntries(fields.map(k=>[k,source[k]])),images:[],starts_at:'',ends_at:''};
}

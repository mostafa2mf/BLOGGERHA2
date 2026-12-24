-- Voice messages, staff can open a chat first, and nothing a member writes reaches the other side.
-- Adds only. No table, row or file is removed.

-- 1. Voice files live in their own private bucket.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('bloggerha-voice','bloggerha-voice',false,3145728,array['audio/mp4','audio/webm','audio/ogg'])
on conflict(id) do nothing;
alter table public.messages add column if not exists voice text;
alter table public.messages add column if not exists voice_seconds smallint;
alter table public.messages drop constraint if exists messages_voice_check;
alter table public.messages add constraint messages_voice_check check((voice is null and voice_seconds is null) or (voice is not null and voice_seconds between 1 and 125));

-- a message needs a text, a photo or a voice
alter table public.messages drop constraint if exists messages_check;
alter table public.messages add constraint messages_check check(length(trim(body))>0 or image is not null or voice is not null);

create or replace function private.voice_visible(path text) returns boolean language sql stable security definer set search_path to '' as $$
 select private.assured() and exists(select 1 from public.profiles p where p.id=auth.uid() and p.status='ACTIVE' and (
  split_part(path,'/',1)=p.id::text or private.allowed('messages')
  or exists(select 1 from public.messages m join public.conversations c on c.id=m.conversation_id where m.voice=path and c.user_id=p.id)));
$$;
create or replace function private.voice_addable(path text) returns boolean language sql stable security definer set search_path to '' as $$
 select private.assured() and path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(m4a|webm|ogg)$' and split_part(path,'/',1)=auth.uid()::text
 and exists(select 1 from public.profiles p where p.id=auth.uid() and p.status='ACTIVE' and (p.role in ('BLOGGER','BUSINESS') or private.allowed('messages')))
 and (select count(*) from storage.objects o where o.bucket_id='bloggerha-voice' and o.name like auth.uid()::text||'/%' and o.created_at>now()-interval '1 day')<200;
$$;
revoke all on function private.voice_visible(text),private.voice_addable(text) from public;
grant execute on function private.voice_visible(text),private.voice_addable(text) to authenticated;
drop policy if exists bh_voice_read on storage.objects;
create policy bh_voice_read on storage.objects for select to authenticated using(bucket_id='bloggerha-voice' and private.voice_visible(name));
drop policy if exists bh_voice_add on storage.objects;
create policy bh_voice_add on storage.objects for insert to authenticated with check(bucket_id='bloggerha-voice' and private.voice_addable(name));

-- 2. chat_send accepts a voice of the sender's own. Only these three places of the function change.
do $mig$
declare src text;was text;
begin
 src:=pg_get_functiondef('private.bloggerha_core(text,jsonb)'::regprocedure);
 if position('voice' in src)=0 then
 was:=src;src:=replace(src,$a$=0 and nullif($2->>'image','') is null then raise exception 'پیام خالی است'$a$,$a$=0 and nullif($2->>'image','') is null and nullif($2->>'voice','') is null then raise exception 'پیام خالی است'$a$);
 if src=was then raise exception 'chat_send changed: empty check';end if;
 was:=src;src:=replace(src,$a$ if me.role='VISITOR' and me.name='بازدیدکننده'$a$,$a$ if nullif($2->>'voice','') is not null and (split_part($2->>'voice','/',1)<>me.id::text or coalesce(($2->>'seconds')::numeric,0) not between 1 and 125 or not exists(select 1 from storage.objects o where o.bucket_id='bloggerha-voice' and o.name=$2->>'voice')) then raise exception 'ویس نامعتبر';end if;
 if me.role='VISITOR' and me.name='بازدیدکننده'$a$);
 if src=was then raise exception 'chat_send changed: checks';end if;
 was:=src;src:=replace(src,$a$insert into public.messages(conversation_id,sender_id,body,image) values(cv.id,me.id,coalesce($2->>'body',''),nullif($2->>'image',''));$a$,$a$insert into public.messages(conversation_id,sender_id,body,image,voice,voice_seconds) values(cv.id,me.id,coalesce($2->>'body',''),nullif($2->>'image',''),nullif($2->>'voice',''),case when nullif($2->>'voice','') is not null then round(($2->>'seconds')::numeric)::smallint end);$a$);
 if src=was then raise exception 'chat_send changed: insert';end if;
 -- a business no longer gets a blogger's page address: everything goes through the office
 was:=src;src:=replace(src,$a$jsonb_build_object('instagram',b.details->>'instagram','followers',b.details->>'followers','category',b.details->>'category')$a$,$a$jsonb_build_object('followers',b.details->>'followers','category',b.details->>'category')$a$);
 if src=was then raise exception 'data changed: blogger details';end if;
 execute src;
 end if;
end $mig$;

-- 3. The office can write first.
create or replace function public.chat_start_v1(member uuid) returns uuid language plpgsql security definer set search_path to '' as $$
declare r text;cid uuid;
begin
 if not private.assured() or not private.allowed('messages') then raise exception 'دسترسی ندارید' using errcode='42501';end if;
 select role into r from public.profiles where id=member and role in ('BLOGGER','BUSINESS') and status='ACTIVE';
 if r is null then raise exception 'فقط با عضو فعال می‌توان گفتگو کرد';end if;
 insert into public.conversations(user_id,kind) values(member,r) on conflict(user_id) do update set status='OPEN' returning id into cid;
 return cid;
end;$$;
revoke all on function public.chat_start_v1(uuid) from public,anon;
grant execute on function public.chat_start_v1(uuid) to authenticated;

-- 4. Free text written by one member is never shown to the other: reasons, notes and case files reach only the writer and the office.
create or replace function private.other_side(actor uuid) returns boolean language sql stable security definer set search_path to '' as $$
 select actor is distinct from auth.uid() and exists(select 1 from public.profiles where id=actor and role in ('BLOGGER','BUSINESS'));
$$;
create or replace function private.own_view(v jsonb) returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare last_actor uuid;
begin
 if v is null or v->>'id' is null then return v;end if;
 select e.actor_id into last_actor from public.collaboration_events e where e.invite_id=(v->>'id')::uuid and e.event in ('INVITE_CANCELLED','INVITE_REJECTED') order by e.created_at desc,e.id desc limit 1;
 if last_actor is not null and private.other_side(last_actor) then v:=v||'{"cancellation_reason":""}';end if;
 if auth.uid()::text is distinct from v->>'blogger_id' then
  v:=v||jsonb_build_object('deliveries',coalesce((select jsonb_agg(d||'{"note":""}') from jsonb_array_elements(coalesce(v->'deliveries','[]')) d),'[]'));
 end if;
 if v ? 'events' then
  v:=v||jsonb_build_object('events',coalesce((select jsonb_agg(case when e.actor_id is not null and private.other_side(e.actor_id) then x||'{"reason":"","actor_name":null}' else x end order by n) from jsonb_array_elements(v->'events') with ordinality t(x,n) left join public.collaboration_events e on e.id=(x->>'id')::uuid),'[]'));
 end if;
 if v ? 'cases' then
  -- the other side's file is not listed at all; in one's own file only one's own words and the office's
  v:=v||jsonb_build_object('cases',coalesce((select jsonb_agg(jsonb_set(x,'{data,entries}',coalesce((select jsonb_agg(en) from jsonb_array_elements(x->'data'->'entries') en where not private.other_side((en->>'actor_id')::uuid)),'[]'))) from jsonb_array_elements(v->'cases') x where not private.other_side((x->>'owner_id')::uuid)),'[]'));
 end if;
 return v;
end;$$;
revoke all on function private.other_side(uuid),private.own_view(jsonb) from public;
do $mig$
declare src text;was text;
begin
 src:=pg_get_functiondef('public.bloggerha(text,jsonb)'::regprocedure);
 if position('own_view' in src)=0 then
 was:=src;src:=replace(src,$a$  if action in ('operation_settings','security_resolve','chat_assign'$a$,$a$  if me.role in ('BLOGGER','BUSINESS') then
   if action='collaboration_detail' then result:=private.own_view(result);
   elsif action='collaborations' then result:=jsonb_set(result,'{rows}',coalesce((select jsonb_agg(private.own_view(x) order by n) from jsonb_array_elements(result->'rows') with ordinality t(x,n)),'[]'));
   elsif action='data' then result:=jsonb_set(result,'{invites}',coalesce((select jsonb_agg(private.own_view(x) order by n) from jsonb_array_elements(coalesce(result->'invites','[]')) with ordinality t(x,n)),'[]'));end if;
   -- a member answers only in a file of their own
   if action in ('case_reply') and exists(select 1 from public.operation_records where id=(payload->>'id')::uuid and private.other_side(owner_id)) then raise exception 'دسترسی ندارید' using errcode='P0001';end if;
  end if;
  if action in ('operation_settings','security_resolve','chat_assign'$a$);
 if src=was then raise exception 'main door changed';end if;
 execute src;
 end if;
end $mig$;

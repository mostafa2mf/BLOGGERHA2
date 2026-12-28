import { useContext, useEffect, useRef, useState } from 'react';
import { Icon, Office, Sheet, Split, useApp } from '../lib/app.jsx';
import { Kpi, Kpis, Shell } from './Glass.jsx';
import { Chips, Face, Pages, Row, Search, State, useCalmText, useLoad, useWords } from './kit.jsx';
import { act, everyone, look, run, write } from './server.js';
import { openMember } from './member-link.js';
import Talk from '../parts/Talk.jsx';

const WHO = { BLOGGER: 'بلاگر', BUSINESS: 'کسب‌وکار', VISITOR: 'بازدیدکننده' };
const QUICK = [
  'سلام، پیامت رسید. بررسی می‌کنیم و خبر می‌دهیم.',
  'مشکل برطرف شد. لطفاً یک بار دیگر امتحان کن.',
  'برای بررسی، لطفاً یک عکس از صفحه بفرست.',
];

let wanted = null;
/** The talk to show first when the inbox opens. */
export const openTalk = (id) => (wanted = id);

export default function Chats({ me }) {
  const { t, n, time, ago, comma } = useWords();
  const { say, go: move } = useApp();
  const [status, setStatus] = useState('OPEN');
  const [text, setText] = useState('');
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(wanted);
  const { sample } = useContext(Office);
  const [memo, setMemo] = useState('');
  const [busy, setBusy] = useState(false);
  const search = useCalmText(text);
  const list = useLoad(() => look('support', { status, search, page }), [status, search, page].join());
  const [side_, setSide] = useState('');
  const [starting, setStarting] = useState(false);
  const every = list.data?.rows || [];
  const rows = every.filter((r) => !side_ || (side_ === 'WAIT' ? r.needs_reply_since : r.kind === side_));
  const cur = rows.find((r) => r.id === open) || rows[0];
  const id = cur?.id;
  const talk = useLoad(async () => (id ? act('chat_get', { id }) : { data: null }), id || '');
  const side = useLoad(async () => (id ? look('support', { id }) : { data: null }), id || '');
  useEffect(() => {
    openTalk(null);
  }, []);
  useEffect(() => setPage(0), [status, search]);
  useEffect(() => {
    setMemo('');
    // keep this talk open when the list changes its order
    if (id) setOpen(id);
  }, [id]);
  const messages = id && talk.data?.messages?.every((m) => m.conversation_id === id) ? talk.data.messages : [];
  const unread = messages.filter((m) => !m.read_at && m.sender_id === cur?.user_id).map((m) => m.id).join('|');
  const reading = useRef(new Set());
  // the letters already reported as read, so the same ones are not reported again and again
  const told = useRef('');
  useEffect(() => {
    let gone = false;
    const read = async () => {
      if (!id || !unread || document.hidden || reading.current.has(id) || told.current === unread) return;
      reading.current.add(id);
      try {
        const { error } = await act('chat_read', { id });
        if (!error) told.current = unread;
        if (!gone && !error) { talk.again(); list.again(); }
      } catch { /* retry when visible */ }
      finally { reading.current.delete(id); }
    };
    read();
    document.addEventListener('visibilitychange', read);
    return () => { gone = true; document.removeEventListener('visibilitychange', read); };
  }, [id, unread, talk.again, list.again, talk.data]);
  // the open talk is live, and new talks join the list by themselves
  const { again } = talk;
  const { again: listAgain } = list;
  useEffect(() => {
    let turn = 0;
    let looking = false;
    let gone = false;
    const refresh = async () => {
      if (gone || document.hidden || looking) return;
      looking = true;
      try {
        await Promise.all([again(), ...( (++turn % 3 === 0) ? [listAgain()] : [])]);
      } catch { /* next foreground poll may recover */ }
      finally { looking = false; }
    };
    const timer = setInterval(refresh, 4000);
    window.addEventListener('online', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => { gone = true; clearInterval(timer); window.removeEventListener('online', refresh); document.removeEventListener('visibilitychange', refresh); };
  }, [again, listAgain]);

  const go = async (action, payload, words, after) => {
    setBusy(true);
    const { error } = await act(action, { id, ...payload });
    setBusy(false);
    if (error || words) say(error || words);
    if (!error) after?.();
  };
  const staff = side.data?.staff || [];
  const late = every.filter((r) => r.needs_reply_since);
  const oldest = late.map((r) => r.needs_reply_since).sort()[0];
  const { badges, sections } = useContext(Office);
  const waiting = Math.max(late.length, status === 'OPEN' && !search ? badges.Inbox || 0 : 0);

  return (
    <Shell
      id="Inbox"
      sub={t('متن، عکس و ویس؛ هر عضو فقط با مدیر حرف می‌زند')}
      title={t('پیام‌ها و پشتیبانی')}
      action={
        sections.includes('Members') && (
          <button type="button" className="cta" onClick={() => setStarting(true)}>
            <Icon name="plus" />
            {t('گفتگوی جدید')}
          </button>
        )
      }
    >
      <Kpis>
        <Kpi main icon="chat" label="پیام‌های تازه" value={waiting ? `${n(waiting)} ${t('بی‌پاسخ')}` : t('همه پاسخ گرفته‌اند')} note={t('صندوق جدا برای هر عضو')} on={side_ === 'WAIT'} onPick={() => setSide(side_ === 'WAIT' ? '' : 'WAIT')} />
        <Kpi icon="users" label={status === 'ARCHIVED' ? 'گفتگوهای بسته' : status ? 'گفتگوهای باز' : 'همه گفتگوها'} value={`${n(every.length)}${list.data?.has_more ? '+' : ''} ${t('گفتگو')}`} note={t('با بلاگرها و کسب‌وکارها')} />
        <Kpi icon="clock" label="قدیمی‌ترین انتظار" value={oldest ? ago(oldest) : t('هیچ‌کس')} note={t('اولویت پاسخ')} />
      </Kpis>
      {starting && (
        <NewTalk
          onClose={() => setStarting(false)}
          onPick={async (member) => {
            const { data, error } = await run('chat_start_v1', { member });
            if (error) return say(error);
            setStarting(false);
            setStatus('OPEN');
            setSide('');
            setText('');
            setOpen(data);
            return list.again();
          }}
        />
      )}
      <div className="tools-row">
        <Search label="جستجوی نام" value={text} onChange={setText} />
        <Chips
          label="وضعیت"
          options={[
            ['OPEN', 'باز'],
            ['ARCHIVED', 'بسته'],
            ['', 'همه'],
          ]}
          value={status}
          onPick={setStatus}
        />
        <Chips
          label="از طرف"
          options={[
            ['', 'هر دو'],
            ['BLOGGER', 'بلاگر'],
            ['BUSINESS', 'کسب‌وکار'],
            ['WAIT', 'بی‌پاسخ'],
          ]}
          value={side_}
          onPick={setSide}
        />
      </div>
      <Split back="همه گفتگوها">
        <section aria-label={t('گفتگوها')} className="card">
          {rows.map((r) => (
            <Row
              key={r.id}
              on={r === cur}
              onOpen={() => setOpen(r.id)}
              name={r.name}
              line={t(WHO[r.kind])}
              tag={r.needs_reply_since ? ago(r.needs_reply_since) : t(r.status === 'ARCHIVED' ? 'بسته' : 'پاسخ داده شد')}
              late={!!r.needs_reply_since}
            />
          ))}
          <State from={list} empty={!rows.length && 'گفتگویی اینجا نیست.'} />
          <Pages page={page} more={list.data?.has_more} onGo={setPage} />
        </section>
        {cur && (
          <section aria-label={t('گفتگوی باز')} className="talk card">
            <div className="talk-head">
              <h2 dir="auto">{cur.name}</h2>
              {(me.role === 'ADMIN' || me.permissions?.includes('management')) && cur.kind !== 'VISITOR' && (
                <button
                  type="button"
                  className="fix"
                  onClick={() => {
                    openMember({ id: cur.user_id, name: cur.name });
                    move('/admin/management');
                  }}
                >
                  {t('پرونده عضو')}
                </button>
              )}
              <label>
                <span className="only-heard">{t('مسئول پاسخ')}</span>
                <select
                  value={cur.assigned_to || ''}
                  disabled={busy}
                  onChange={(e) => go('adm_assign', { staff_id: e.target.value }, 'مسئول پاسخ عوض شد.', list.again)}
                >
                  <option value="">{t('بدون مسئول')}</option>
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id === me.id ? t('خودم') : s.name}
                    </option>
                  ))}
                </select>
              </label>
              {cur.status === 'OPEN' && (
                <button
                  type="button"
                  className="ghost"
                  disabled={busy}
                  onClick={() => go('chat_archive', {}, 'گفتگو بسته شد.', list.again)}
                >
                  {t('بستن گفتگو')}
                </button>
              )}
            </div>
            <Talk
              key={id}
              tall
              label="پاسخ"
              me={sample ? 'sample' : me.id}
              messages={messages}
              mine={(m) => m.sender_id !== cur.user_id}
              topics={QUICK.map((q) => [q, q])}
              onSend={async (m) => {
                const { error } = await write({ ...m, id });
                if (error) return error;
                await talk.again();
                list.again();
                return '';
              }}
            >
              <State from={talk} empty={!talk.busy && !messages.length && 'هنوز پیامی نیست.'} />
            </Talk>
            <Memos
              notes={side.data?.notes}
              value={memo}
              onChange={setMemo}
              busy={busy}
              onSave={() =>
                go('adm_note', { subject_kind: 'chat', body: memo.trim() }, 'یادداشت ذخیره شد.', () => {
                  setMemo('');
                  side.again();
                })
              }
            />
          </section>
        )}
      </Split>
    </Shell>
  );
}

/** Picks an active member to write to. */
function NewTalk({ onClose, onPick }) {
  const { t } = useApp();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const all = useLoad(everyone, 'new-talk');
  const word = text.trim().toLowerCase();
  const rows = (all.data?.rows || []).filter((r) => r.status === 'ACTIVE' && (!word || [r.name, r.details?.brand, r.email, r.details?.phone].some((x) => String(x || '').toLowerCase().includes(word))));
  return (
    <Sheet label={t('گفتگوی جدید')} onClose={onClose}>
      <h2>{t('گفتگوی جدید')}</h2>
      <Search label="جستجوی نام" value={text} onChange={setText} />
      <div className="og-hits">
        {rows.slice(0, 40).map((r) => (
          <button
            key={r.id}
            type="button"
            className="case"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await onPick(r.id);
              setBusy(false);
            }}
          >
            <Face name={r.details?.brand || r.name} path={r.images?.[0]} />
            <span>
              <strong dir="auto">{r.details?.brand || r.name}</strong>
              <small>{t(WHO[r.role])}</small>
            </span>
            <Icon name="go" size={18} />
          </button>
        ))}
      </div>
      <State from={all} empty={!rows.length && 'کسی با این مشخصات پیدا نشد.'} />
    </Sheet>
  );
}

/** Notes that only staff can read. */
export function Memos({ notes = [], value, onChange, onSave, busy }) {
  const { t, time, comma } = useWords();
  return (
    <details className="memos" open={notes.length > 0 || undefined}>
      <summary>{t('یادداشت داخلی، فقط مدیران می‌بینند')}</summary>
      {notes.map((m) => (
        <p key={m.id} dir="auto">
          {m.body}
          <small>
            {m.actor_name}
            {comma}
            {time(m.created_at)}
          </small>
        </p>
      ))}
      <textarea
        rows={2}
        maxLength={2000}
        dir="auto"
        aria-label={t('یادداشت داخلی')}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button type="button" className="ghost" disabled={busy || value.trim().length < 3} onClick={onSave}>
        {t('ذخیره یادداشت')}
      </button>
    </details>
  );
}

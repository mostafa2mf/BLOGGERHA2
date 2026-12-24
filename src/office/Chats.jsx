import { useEffect, useRef, useState } from 'react';
import { Shell, Split, useApp } from '../lib/app.jsx';
import { Chips, Pages, Row, Search, Shots, State, useCalmText, useLoad, useWords } from './kit.jsx';
import { act, look } from './server.js';

const WHO = { BLOGGER: 'بلاگر', BUSINESS: 'کسب‌وکار', VISITOR: 'بازدیدکننده' };
const QUICK = [
  'سلام، پیامت رسید. بررسی می‌کنیم و خبر می‌دهیم.',
  'مشکل برطرف شد. لطفاً یک بار دیگر امتحان کن.',
  'برای بررسی، لطفاً یک عکس از صفحه بفرست.',
];

export default function Chats({ me }) {
  const { t, n, time, ago, comma } = useWords();
  const { say } = useApp();
  const [status, setStatus] = useState('OPEN');
  const [text, setText] = useState('');
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(null);
  const [draft, setDraft] = useState('');
  const [memo, setMemo] = useState('');
  const [busy, setBusy] = useState(false);
  const search = useCalmText(text);
  const list = useLoad(() => look('support', { status, search, page }), [status, search, page].join());
  const rows = list.data?.rows || [];
  const cur = rows.find((r) => r.id === open) || rows[0];
  const id = cur?.id;
  const talk = useLoad(async () => (id ? act('chat_get', { id }) : { data: null }), id || '');
  const side = useLoad(async () => (id ? look('support', { id }) : { data: null }), id || '');
  const log = useRef(null);
  useEffect(() => setPage(0), [status, search]);
  useEffect(() => {
    setDraft('');
    setMemo('');
    if (id) act('chat_read', { id });
  }, [id]);
  const messages = id && talk.data?.messages?.every((m) => m.conversation_id === id) ? talk.data.messages : [];
  useEffect(() => {
    log.current?.scrollTo(0, log.current.scrollHeight);
  }, [messages.length, id]);
  // new messages arrive while the talk is open
  const { again } = talk;
  useEffect(() => {
    const timer = setInterval(() => !document.hidden && again(), 15000);
    return () => clearInterval(timer);
  }, [again]);

  const go = async (action, payload, words, after) => {
    setBusy(true);
    const { error } = await act(action, { id, ...payload });
    setBusy(false);
    if (error || words) say(error || words);
    if (!error) after?.();
  };
  const staff = side.data?.staff || [];
  const waiting = rows.filter((r) => r.needs_reply_since).length;

  return (
    <Shell id="Inbox" sub={t('پیام‌های پشتیبانی')} title={waiting ? `${n(waiting)} ${t('نفر منتظر پاسخ')}` : t('همه پاسخ گرفته‌اند')}>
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
            <div className="log office-log" role="log" aria-label={t('پیام‌ها')} tabIndex={0} ref={log}>
              {messages.map((m) => (
                <div key={m.id} className={m.sender_id === cur.user_id ? undefined : 'me'}>
                  {m.image && <Shots paths={[m.image]} />}
                  {m.body && <p dir="auto">{m.body}</p>}
                  <small>
                    {m.sender_name}
                    {comma}
                    {time(m.created_at)}
                  </small>
                </div>
              ))}
            </div>
            <State from={talk} empty={!talk.busy && !messages.length && 'هنوز پیامی نیست.'} />
            <div className="chips">
              {QUICK.map((q) => (
                <button key={q} type="button" onClick={() => setDraft(t(q))}>
                  {t(q)}
                </button>
              ))}
            </div>
            <form
              className="write"
              onSubmit={(e) => {
                e.preventDefault();
                go('chat_send', { body: draft.trim() }, '', () => {
                  setDraft('');
                  talk.again();
                  list.again();
                });
              }}
            >
              <textarea
                rows={1}
                maxLength={4000}
                dir="auto"
                aria-label={t('پاسخ')}
                placeholder={t('پاسخت را بنویس')}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button type="submit" className="cta" disabled={busy || !draft.trim()}>
                {t('ارسال')}
              </button>
            </form>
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

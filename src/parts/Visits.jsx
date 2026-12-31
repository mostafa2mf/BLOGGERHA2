import { useContext, useEffect, useRef, useState } from 'react';
import { Icon, Office, Split, useApp, useBack } from '../lib/app.jsx';
import { Chips, Facts, Pages, Reason, Row, Search, Shots, State, useCalmText, useLoad, useWords } from '../lib/kit.jsx';
import { smaller } from '../lib/media.js';
import { CASE, STATUS, WORK } from '../lib/say.js';
import { payload } from '../lib/pass.js';
import { Cover } from '../member/pieces.jsx';
import AddToCalendar from './Calendar.jsx';
import Pass from './Pass.jsx';

export { CASE, STATUS, WORK };

const RESULT = { PENDING: 'در حال بررسی', APPROVED: 'تأیید شد', REJECTED: 'رد شد', CHANGES: 'نیاز به اصلاح' };
const EVENT = {
  INVITE_REQUESTED: 'درخواست فرستاده شد',
  INVITE_WAITLIST: 'به فهرست انتظار رفت',
  INVITE_APPROVED: 'درخواست پذیرفته شد',
  INVITE_RECONFIRM: 'شرایط برنامه عوض شد',
  INVITE_CONFIRMED: 'حضور قطعی شد',
  INVITE_REJECTED: 'درخواست رد شد',
  INVITE_CANCELLED: 'همکاری لغو شد',
  INVITE_ATTENDED: 'حضور ثبت شد',
  REVIEW_PENDING: 'ریویو رسید',
  REVIEW_APPROVED: 'ریویو تأیید شد',
  REVIEW_REJECTED: 'ریویو رد شد',
  REVIEW_CHANGES: 'برای ریویو اصلاح خواسته شد',
  DELIVERY_PENDING: 'لینک انتشار رسید',
  DELIVERY_APPROVED: 'لینک انتشار تأیید شد',
  DELIVERY_REJECTED: 'لینک انتشار رد شد',
  DELIVERY_CHANGES: 'برای لینک انتشار اصلاح خواسته شد',
  CASE_UPDATED: 'پرونده به‌روز شد',
  CASE_RESOLVED: 'پرونده بسته شد',
};
const done = (v) => ['PENDING', 'APPROVED'].includes(v.review?.status);
/** A blogger's way through a visit: each step holds what waits there. */
const STEPS = [
  ['ask', 'clock', 'منتظر مدیر', (v) => ['REQUESTED', 'WAITLIST'].includes(v.status)],
  ['yes', 'tick', 'تأیید کن', (v) => ['APPROVED', 'RECONFIRM'].includes(v.status)],
  ['go', 'pin', 'برو', (v) => v.status === 'CONFIRMED'],
  ['send', 'cam', 'عکس بفرست', (v) => v.status === 'ATTENDED' && !done(v)],
  ['end', 'hist', 'گذشته', (v) => (v.status === 'ATTENDED' && done(v)) || ['REJECTED', 'CANCELLED'].includes(v.status)],
];
const FILTERS = {
  ADMIN: [
    ['REQUESTED', 'درخواست‌ها'],
    ['TODAY', 'امروز'],
    ['DELIVERIES', 'لینک‌های رسیده'],
    ['OVERDUE', 'دیرکرد'],
    ['ALL', 'همه'],
  ],
  MEMBER: [
    ['OPEN', 'باز'],
    ['CONFIRMED', 'قطعی'],
    ['ATTENDED', 'حضور ثبت شد'],
    ['ALL', 'همه'],
  ],
};
/** What the member promised to publish, one entry for each piece. */
const pieces = (v) =>
  Object.keys(WORK).flatMap((kind) =>
    Array.from({ length: v.content_plan?.[kind] || 0 }, (_, i) => ({
      kind,
      n: i + 1,
      sent: v.deliveries?.find((d) => d.kind === kind && d.item_number === i + 1),
    })),
  );
/** Requirements without the machine-readable lines the server reads. */
export const plain = (text) => (text || '').split('\n\nجزئیات برنامه:')[0];

/** Collaborations for the staff office, a blogger or a business. Each sees only the actions the server lets them take. */
export default function Visits({ role, first, extra }) {
  return role === 'BLOGGER' ? <Mine /> : <All role={role} first={first} extra={extra} />;
}

function Mine() {
  const { t, n, time } = useWords();
  const { act } = useContext(Office);
  const [step, setStep] = useState('');
  const [open, setOpen] = useState(null);
  const [page, setPage] = useState(0);
  const list = useLoad(() => act('collaborations', { filter: 'ALL', page }), page);
  const all = list.data?.rows || [];
  // the first step that waits for the blogger opens by itself
  const now = step || ['yes', 'send', 'go', 'ask', 'end'].find((k) => all.some(STEPS.find((s) => s[0] === k)[3])) || 'ask';
  const rows = all.filter(STEPS.find((s) => s[0] === now)[3]);
  const cur = rows.find((r) => r.id === open) || rows[0];
  return (
    <>
      <div className="steps-bar" role="group" aria-label={t('مرحله')}>
        {STEPS.map(([k, icon, name, is]) => {
          const count = all.filter(is).length;
          return (
            <button key={k} type="button" data-on={k === now} aria-label={`${t(name)} ${n(count)}`} onClick={() => setStep(k)}>
              <Icon name={icon} size={26} />
              <span>{t(name)}</span>
              {count > 0 && k !== 'end' && <b className="badge">{n(count)}</b>}
            </button>
          );
        })}
      </div>
      <Split key={now} back="همه قرارها">
        <section aria-label={t('قرارها')} className="visit-list">
          {rows.map((r) => (
            <button key={r.id} type="button" className="case visit-row" aria-pressed={r === cur} onClick={() => setOpen(r.id)}>
              <span className="face">
                <Cover path={r.campaign.images?.[0]} />
              </span>
              <span>
                <strong dir="auto">{t(r.campaign.title)}</strong>
                <small>{time(r.campaign.starts_at)}</small>
                <em>{t(r.completed ? 'کامل شد' : STATUS[r.status])}</em>
              </span>
            </button>
          ))}
          <State from={list} empty={!rows.length && 'در این مرحله چیزی نیست.'} />
          <Pages page={page} more={list.data && (page + 1) * 20 < list.data.total} onGo={setPage} />
        </section>
        {cur && <Visit key={cur.id} id={cur.id} role="BLOGGER" seed={cur} onChange={list.again} />}
      </Split>
    </>
  );
}

function All({ role, first, extra }) {
  const { t, n, time, comma } = useWords();
  const { act } = useContext(Office);
  const admin = role === 'ADMIN';
  const options = FILTERS[admin ? 'ADMIN' : 'MEMBER'];
  const [filter, setFilter] = useState(options[0][0]);
  const [text, setText] = useState('');
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(first || null);
  const search = useCalmText(text);
  const list = useLoad(() => act('collaborations', { filter, search, page }), [filter, search, page].join());
  const rows = list.data?.rows || [];
  const cur = rows.find((r) => r.id === open) || rows[0];
  useEffect(() => setPage(0), [filter, search]);
  return (
    <>
      <div className="tools-row">
        <Search label="جستجوی بلاگر یا آفر" value={text} onChange={setText} />
        <Chips label="وضعیت" options={options} value={filter} onPick={setFilter} />
      </div>
      {extra}
      <Split back="همه همکاری‌ها">
        <section aria-label={t('همکاری‌ها')} className="card">
          {rows.map((r) => (
            <Row
              key={r.id}
              on={r === cur}
              onOpen={() => setOpen(r.id)}
              name={t(r.blogger.name)}
              line={t(r.campaign.title) + comma + time(r.campaign.starts_at)}
              tag={t(r.completed ? 'کامل شد' : STATUS[r.status])}
            />
          ))}
          <State from={list} empty={!rows.length && 'همکاری‌ای در این دسته نیست.'} />
          <Pages page={page} more={list.data && (page + 1) * 20 < list.data.total} onGo={setPage} />
          {list.data?.total > 0 && (
            <p className="muted">
              {n(list.data.total)} {t('همکاری')}
            </p>
          )}
        </section>
        {cur && <Visit key={cur.id} id={cur.id} role={role} seed={cur} onChange={list.again} />}
      </Split>
    </>
  );
}

/** The five stops of a visit, for the office: what is done, and when. */
function Journey({ v }) {
  const { t, day } = useWords();
  const at = (...names) => v.events?.find((e) => names.includes(e.event))?.created_at;
  const steps = [
    ['دعوت یا درخواست', v.created_at || at('INVITE_REQUESTED', 'INVITE_APPROVED') || true],
    ['تأیید بلاگر', at('INVITE_CONFIRMED') || ['CONFIRMED', 'ATTENDED'].includes(v.status)],
    ['حضور در محل', at('INVITE_ATTENDED') || v.status === 'ATTENDED'],
    ['گزارش و عکس', at('REVIEW_PENDING') || !!v.review],
    ['تأیید و آرشیو', at('REVIEW_APPROVED') || v.review?.status === 'APPROVED'],
  ];
  const over = ['CANCELLED', 'REJECTED'].includes(v.status);
  return (
    <>
      <h3 className="part">{t('مسیر همکاری')}</h3>
      <ol className="journey">
        {steps.map(([name, when]) => (
          <li key={name} data-is={when ? 'done' : over ? 'over' : 'wait'}>
            <i aria-hidden="true" />
            <span>{t(name)}</span>
            <small>{when ? (when === true ? t('انجام شد') : day(when)) : t(over ? 'متوقف شد' : 'در انتظار')}</small>
          </li>
        ))}
      </ol>
    </>
  );
}

export function Visit({ id, role, seed, onChange }) {
  const { t, n, time, comma } = useWords();
  const { say } = useApp();
  const { act } = useContext(Office);
  const file = useLoad(() => act('collaboration_detail', { id }), id);
  const v = file.data || seed;
  const [mode, setMode] = useState(null);
  const [busy, setBusy] = useState(false);
  const [pass, setPass] = useState(false);
  useBack(!!mode, () => setMode(null));
  const c = v.campaign;
  const go = async (action, payload, words) => {
    setBusy(true);
    try {
      const { error } = await act(action, payload);
      say(error || words);
      if (error) return error;
      setMode(null);
      file.again();
      onChange();
      return '';
    } catch {
      const error = 'این کار انجام نشد. دوباره امتحان کن.';
      say(error);
      return error;
    } finally { setBusy(false); }
  };
  const move = (status, words, reason) => go('invite_update', { id, status, reason }, words);
  const admin = role === 'ADMIN';
  const mine = role === 'BLOGGER';
  const begun = new Date(c.starts_at) <= new Date();
  const live = ['REQUESTED', 'WAITLIST', 'APPROVED', 'RECONFIRM', 'CONFIRMED'].includes(v.status);
  const work = pieces(v);
  const cases = v.cases || [];
  const canReport = ['APPROVED', 'RECONFIRM', 'CONFIRMED', 'ATTENDED'].includes(v.status) && !cases.some((x) => x.status === 'OPEN');
  return (
    <section aria-label={t('همکاری باز')} className="glass folder" aria-busy={busy}>
      <p className="kind">
        {t(v.completed ? 'کامل شد' : STATUS[v.status])}
        {comma}
        {time(c.starts_at)}
      </p>
      <h2 dir="auto">{t(mine ? c.title : v.blogger.name)}</h2>
      <Facts
        rows={[
          ['آفر', mine ? undefined : c.title],
          ['زمان', `${time(c.starts_at)} - ${time(c.ends_at)}`],
          ['نشانی', `${c.city}${comma}${c.address}`],
          ['هدیه', c.offer],
          ['شرایط', plain(c.requirements)],
          ['محتوا', work.length ? Object.keys(WORK).filter((k) => v.content_plan?.[k]).map((k) => `${n(v.content_plan[k])} ${t(WORK[k])}`).join(comma) : undefined],
          ['مهلت تأیید', ['APPROVED', 'RECONFIRM'].includes(v.status) ? time(v.confirm_by) : undefined],
          ['مهلت محتوا', v.status === 'ATTENDED' ? time(v.due_at) : undefined],
          ['دلیل', v.cancellation_reason],
        ]}
      />
      {admin && <Journey v={v} />}
      {!mode && (
        <div className="acts">
          {admin && v.status === 'REQUESTED' && (
            <>
              <button type="button" className="cta" disabled={busy} onClick={() => move('APPROVED', 'درخواست پذیرفته شد.')}>
                {t('پذیرش')}
              </button>
              <button type="button" className="ghost no" onClick={() => setMode('REJECTED')}>
                {t('رد')}
              </button>
            </>
          )}
          {admin && v.status === 'WAITLIST' && !v.waitlist_approved && (
            <button
              type="button"
              className="cta"
              disabled={busy}
              onClick={() => go('waitlist_review', { id, status: 'APPROVED' }, 'اگر جایی خالی شود، به او می‌رسد.')}
            >
              {t('تأیید برای جای خالی')}
            </button>
          )}
          {mine && ['APPROVED', 'RECONFIRM'].includes(v.status) && (
            <button type="button" className="cta" disabled={busy} onClick={() => move('CONFIRMED', 'حضورت تأیید شد.')}>
              {t('بله، می‌آیم')}
            </button>
          )}
          {mine && v.status === 'CONFIRMED' && (
            <>
              <button type="button" className="cta" onClick={() => setPass(true)}>
                <Icon name="qr" />
                {t('کارت ورود')}
              </button>
              <AddToCalendar title={c.title} where={`${c.city}، ${c.address}`} start={c.starts_at} />
            </>
          )}
          {!mine && v.status === 'CONFIRMED' && (
            <button type="button" className="cta" disabled={busy || !begun} onClick={() => move('ATTENDED', 'حضور ثبت شد.')}>
              {t(begun ? 'ثبت حضور' : 'ثبت حضور بعد از شروع')}
            </button>
          )}
          {live && !(admin && v.status === 'REQUESTED') && (
            <button type="button" className="ghost no" onClick={() => setMode('CANCELLED')}>
              {t(mine ? 'انصراف' : 'لغو همکاری')}
            </button>
          )}
          {!admin && canReport && (
            <button type="button" className="ghost" onClick={() => setMode('case')}>
              {t('گزارش مشکل به مدیر')}
            </button>
          )}
        </div>
      )}
      {pass && <Pass id={id} title={c.title} when={time(c.starts_at)} where={`${c.city}${comma}${c.address}`} text={payload(id)} onClose={() => setPass(false)} />}
      {(mode === 'CANCELLED' || mode === 'REJECTED') && (
        <Reason
          title={mode === 'REJECTED' ? 'دلیل رد چیست؟' : 'دلیل لغو چیست؟'}
          quick={mine ? ['برنامه‌ام عوض شد', 'در آن شهر نیستم', 'بیمار شدم'] : ['ظرفیت پر شد', 'برنامه تغییر کرد', 'با شرایط جور نیست']}
          danger
          action={mode === 'REJECTED' ? 'رد کردن' : 'لغو کردن'}
          onSend={(r) => move(mode, mode === 'REJECTED' ? 'رد شد.' : 'لغو شد.', r)}
          onClose={() => setMode(null)}
        />
      )}
      {mode === 'case' && <Report role={role} begun={begun} onClose={() => setMode(null)} onSend={(x) => go('case_open', { invite_id: id, ...x }, 'گزارشت به مدیر رسید.')} />}

      {v.status === 'ATTENDED' && work.length > 0 && (
        <div className="mini">
          <h3>{t('محتوای منتشرشده')}</h3>
          {work.map((w) => (
            <Piece key={w.kind + w.n + (w.sent?.updated_at || '')} w={w} role={role} busy={busy} go={go} id={id} />
          ))}
        </div>
      )}
      {v.status === 'ATTENDED' && (mine || v.review) && <Review v={v} mine={mine} go={go} />}
      {cases.map((x) => (
        <Case key={x.id} x={x} admin={admin} go={go} busy={busy} />
      ))}
      {v.events?.length > 0 && (
        <details className="memos">
          <summary>{t('روند این همکاری')}</summary>
          {v.events.map((e) => (
            <p key={e.id} dir="auto">
              {t(EVENT[e.event] || e.event)}
              <small>
                {time(e.created_at)}
                {e.reason && !e.event.startsWith('DELIVERY') ? comma + e.reason : ''}
              </small>
            </p>
          ))}
        </details>
      )}
      <State from={file} />
    </section>
  );
}

function Piece({ w, role, id, go, busy }) {
  const { t, n } = useWords();
  const [url, setUrl] = useState('');
  const [no, setNo] = useState(false);
  const s = w.sent;
  const open = role === 'BLOGGER' && (!s || ['REJECTED', 'CHANGES'].includes(s.status));
  // "instagram.com/…" and a full address are the same link; only https is sent
  const link = 'https://' + url.trim().replace(/^https?:\/\//i, '');
  const good = /^https:\/\/([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}([/?#]\S*)?$/i.test(link);
  return (
    <div className="piece">
      <p className="line">
        <span>
          {t(WORK[w.kind])} {n(w.n)}
          {s?.url && (
            <a className="inline" href={s.url} target="_blank" rel="noreferrer">
              <Icon name="chain" size={18} /> {t('دیدن')}
            </a>
          )}
        </span>
        <em className={s?.status === 'APPROVED' ? 'done' : 'muted'}>{t(s ? RESULT[s.status] : 'هنوز نرسیده')}</em>
      </p>
      {s?.reason && s.status !== 'APPROVED' && <p className="bad" dir="auto">{s.reason}</p>}
      {open && (
        <form
          className="write"
          onSubmit={(e) => {
            e.preventDefault();
            go('delivery_submit', { invite_id: id, kind: w.kind, item_number: w.n, url: link, note: '' }, 'لینک رسید.');
          }}
        >
          <textarea
            rows={1}
            dir="ltr"
            aria-label={`${t('لینک')} ${t(WORK[w.kind])} ${n(w.n)}`}
            placeholder="instagram.com/…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <button type="submit" className="cta" disabled={!good || busy}>
            {t('فرستادن')}
          </button>
        </form>
      )}
      {role === 'ADMIN' && s?.status === 'PENDING' && !no && (
        <div className="acts">
          <button
            type="button"
            className="cta"
            disabled={busy}
            onClick={() => go('delivery_decide', { invite_id: id, delivery_id: s.id, status: 'APPROVED' }, 'تأیید شد.')}
          >
            {t('تأیید')}
          </button>
          <button type="button" className="ghost" onClick={() => setNo(true)}>
            {t('درخواست اصلاح')}
          </button>
        </div>
      )}
      {no && (
        <Reason
          title="چه چیزی اصلاح شود؟"
          quick={['لینک باز نمی‌شود', 'نام مجموعه تگ نشده', 'محتوا با قرار جور نیست']}
          action="برگرداندن برای اصلاح"
          onSend={(reason) => go('delivery_decide', { invite_id: id, delivery_id: s.id, status: 'CHANGES', reason }, 'برای اصلاح برگشت.')}
          onClose={() => setNo(false)}
        />
      )}
    </div>
  );
}

/** Four photos and a few words after the visit. */
function Review({ v, mine, go }) {
  const { t, n } = useWords();
  const { say } = useApp();
  const { keep } = useContext(Office);
  const r = v.review;
  const open = mine && (!r || ['REJECTED', 'CHANGES'].includes(r.status));
  const [body, setBody] = useState(r?.body || '');
  const [rating, setRating] = useState(r?.rating || 5);
  const [shots, setShots] = useState([]);
  const [busy, setBusy] = useState(false);
  const file = useRef(null);
  const locked = useRef(false);
  const add = async (e) => {
    const files = [...e.target.files].slice(0, 4 - shots.length);
    e.target.value = '';
    if (locked.current || !open || !files.length) return;
    locked.current = true;
    setBusy(true);
    try { for (const f of files) {
      try {
        const blob = await smaller(f);
        const { data, error } = await keep(blob, 'review');
        if (error) say(error);
        else if (typeof data === 'string' && data.trim())
          setShots((all) => all.length >= 4 || all.some((x) => x.path === data) ? all : [...all, { path: data, url: URL.createObjectURL(blob) }]);
        else say('این عکس باز نشد. یک عکس دیگر انتخاب کن.');
      } catch {
        say('این عکس باز نشد. یک عکس دیگر انتخاب کن.');
      }
    } } finally { locked.current = false; setBusy(false); }
  };
  return (
    <div className="mini">
      <h3>{t('ریویو')}</h3>
      {r && (
        <p className="line">
          <span dir="auto">{r.body || t('بدون متن')}</span>
          <em className={r.status === 'APPROVED' ? 'done' : 'muted'}>{t(RESULT[r.status])}</em>
        </p>
      )}
      {r?.reason && r.status !== 'APPROVED' && <p className="bad" dir="auto">{r.reason}</p>}
      {r?.images?.length > 0 && !open && <Shots paths={r.images} subdued={mine && r.status === 'APPROVED'} />}
      {open && (
        <form
          className="why-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!open || locked.current || shots.length !== 4 || new Set(shots.map((s) => s.path)).size !== 4) return;
            locked.current = true;
            setBusy(true);
            try {
              await go('review_submit', { invite_id: v.id, images: shots.map((s) => s.path), body: body.trim(), rating }, 'ریویو رسید.');
            } catch { say('ریویو فرستاده نشد. دوباره بزن.'); }
            finally { locked.current = false; setBusy(false); }
          }}
        >
          <p className="muted">{t('چهار عکس از همان جایی که رفتی بگذار. تا نرسد، در شمار دو قرار می‌ماند.')}</p>
          <div className="shots">
            {shots.map((s, i) => (
              <button key={s.path} type="button" aria-label={`${t('برداشتن عکس')} ${n(i + 1)}`} onClick={() => setShots(shots.filter((x) => x !== s))}>
                <img src={s.url} alt="" />
              </button>
            ))}
            {shots.length < 4 && (
              <button type="button" className="add-shot" aria-label={t('افزودن عکس')} disabled={busy} onClick={() => file.current.click()}>
                <Icon name="cam" />
                {n(shots.length)} / {n(4)}
              </button>
            )}
          </div>
          <input ref={file} type="file" accept="image/*" multiple hidden onChange={add} />
          <Chips label="امتیاز" options={[5, 4, 3, 2, 1].map((x) => [x, n(x)])} value={rating} onPick={setRating} />
          <textarea rows={3} maxLength={2000} dir="auto" aria-label={t('متن ریویو')} placeholder={t('از تجربه‌ات بنویس')} value={body} onChange={(e) => setBody(e.target.value)} />
          <button type="submit" className="cta" disabled={busy || shots.length !== 4}>
            {t('فرستادن ریویو')}
          </button>
        </form>
      )}
    </div>
  );
}

function Report({ role, begun, onSend, onClose }) {
  const { t } = useApp();
  const kinds = Object.entries(CASE).filter(([k]) => (k !== 'NO_SHOW' || (role === 'BUSINESS' && begun)) && (k !== 'VENUE_ISSUE' || role === 'BLOGGER'));
  const [kind, setKind] = useState(kinds[0][0]);
  return (
    <Reason title="چه مشکلی پیش آمد؟" quick={[]} action="فرستادن به مدیر" onSend={(body) => onSend({ kind, body })} onClose={onClose}>
      <p className="muted">{t('این گزارش را فقط مدیر می‌بیند.')}</p>
      <Chips label="موضوع" options={kinds} value={kind} onPick={setKind} />
    </Reason>
  );
}

/** A problem under review. Members read their own words and the office's, never the other side's. */
export function Case({ x, admin, go, busy }) {
  const { t, time, comma } = useWords();
  const [text, setText] = useState('');
  const open = x.status === 'OPEN';
  return (
    <div className="mini case-file">
      <h3>
        {t('پرونده')}: {t(CASE[x.data.type] || x.data.type)}
      </h3>
      {x.data.entries?.map((e) => (
        <p key={e.at + e.actor_id}>
          <span dir="auto">
            {e.body}
            <small>
              {e.name}
              {comma}
              {time(e.at)}
            </small>
          </span>
        </p>
      ))}
      {x.data.resolution && (
        <p>
          <span dir="auto" className="done">
            {x.data.resolution}
          </span>
        </p>
      )}
      {open && (
        <form className="why-form" onSubmit={(e) => e.preventDefault()}>
          <textarea rows={2} maxLength={2000} dir="auto" aria-label={t('توضیح')} placeholder={t(admin ? 'پاسخ یا نتیجه بررسی' : 'توضیح بیشتر برای مدیر')} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="acts">
            {admin && (
              <button type="button" className="cta" disabled={busy || text.trim().length < 3} onClick={() => go('case_resolve', { id: x.id, resolution: text.trim() }, 'پرونده بسته شد.')}>
                {t('ثبت نتیجه و بستن')}
              </button>
            )}
            <button type="button" className={admin ? 'ghost' : 'cta'} disabled={busy || text.trim().length < 3} onClick={() => go('case_reply', { id: x.id, body: text.trim() }, 'پاسخ ثبت شد.').then((bad) => !bad && setText(''))}>
              {t('فرستادن پاسخ')}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

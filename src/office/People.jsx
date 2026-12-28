import { useEffect, useState } from 'react';
import { Icon, Shell, Split, useApp, useBack } from '../lib/app.jsx';
import Export from '../parts/Export.jsx';
import { Switch } from '../parts/Profile.jsx';
import { Memos, openTalk } from './Chats.jsx';
import { Chips, Face, Facts, Pages, Reason, Row, Search, Shots, State, useCalmText, useLoad, useWords } from './kit.jsx';
import AddMember from './AddMember.jsx';
import { openMember, wantedMember } from './member-link.js';
import { act, look, run } from './server.js';

const GROUP = [
  ['', 'همه'],
  ['BLOGGER', 'بلاگر'],
  ['BUSINESS', 'کسب‌وکار'],
  ['STAFF', 'کارکنان'],
];
export const STATUS = { ACTIVE: 'فعال', PENDING: 'منتظر تأیید', REJECTED: 'برگشته یا رد شده', BLOCKED: 'غیرفعال', DELETED: 'حذف‌شده' };
const RIGHTS = { approvals: 'تأییدها', messages: 'پیام‌ها', management: 'مدیریت اعضا', analytics: 'آمار' };
const INVITE = {
  REQUESTED: 'درخواست داده',
  WAITLIST: 'صف انتظار',
  APPROVED: 'پذیرفته شده',
  RECONFIRM: 'منتظر تأیید دوباره',
  CONFIRMED: 'قطعی',
  ATTENDED: 'حاضر شد',
  CANCELLED: 'لغو شد',
  REJECTED: 'رد شد',
};
export { INVITE };

export default function People({ me }) {
  const { t, n, day, comma } = useWords();
  const { say, go: move } = useApp();
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [text, setText] = useState(() => wantedMember()?.name || '');
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(() => wantedMember()?.id || null);
  const [mode, setMode] = useState(null);
  const [memo, setMemo] = useState('');
  const [busy, setBusy] = useState(false);
  const search = useCalmText(text);
  const team = role === 'STAFF';
  const list = useLoad(async () => {
    if (!team) return look('members', { role, status, search, page });
    const { data, error } = await act('data', { search });
    return error ? { error } : { data: { rows: data.users.filter((u) => ['ADMIN', 'STAFF'].includes(u.role)) } };
  }, [role, status, search, page].join());
  const rows = list.data?.rows || [];
  const cur = rows.find((r) => r.id === open) || rows[0];
  const id = cur?.id;
  const member = cur && !['ADMIN', 'STAFF'].includes(cur.role);
  const file = useLoad(async () => (member ? look('member', { id }) : { data: null }), id || '');
  useEffect(() => setPage(0), [role, status, search]);
  useEffect(() => {
    openMember(null);
  }, []);
  useEffect(() => {
    setMode(null);
    setMemo('');
  }, [id]);
  useBack(!!mode, () => setMode(null));

  const go = async (action, payload, words) => {
    setBusy(true);
    const { error } = await act(action, { id, ...payload });
    setBusy(false);
    say(error || words);
    if (error) return;
    setMode(null);
    setMemo('');
    list.again();
    file.again();
  };
  const decide = (next, reason, words) => go('decision', { kind: 'user', status: next, reason }, words);
  const d = cur?.details || {};
  const insta = /^https:\/\/(?:www\.)?instagram\.com\/([\w.]+)\/?$/.exec(d.instagram || '')?.[1];
  const boss = me.role === 'ADMIN';
  const [adding, setAdding] = useState(false);

  return (
    <Shell id="Members" sub={t('اعضا و کارکنان')} title={t('اعضا و کارکنان')}>
      {boss && (
        <button type="button" className="cta add-one" onClick={() => setAdding(true)}>
          <Icon name="plus" />
          {t('افزودن بلاگر یا کسب‌وکار')}
        </button>
      )}
      {adding && <AddMember onClose={() => setAdding(false)} onDone={list.again} />}
      <div className="tools-row">
        <Search label="جستجوی نام یا ایمیل" value={text} onChange={setText} />
        <Chips label="گروه" options={GROUP} value={role} onPick={setRole} />
        {!team && (
          <label className="pick-one">
            <span className="only-heard">{t('وضعیت')}</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">{t('همه وضعیت‌ها')}</option>
              {['ACTIVE', 'PENDING', 'REJECTED', 'BLOCKED'].map((s) => (
                <option key={s} value={s}>
                  {t(STATUS[s])}
                </option>
              ))}
            </select>
          </label>
        )}
      {rows.length > 0 && (
        <Export
          name="members"
          sheets={[
            {
              name: 'اعضا',
              rows: [
                ['نام', 'گروه', 'شهر', 'وضعیت', 'فالوور'],
                ...rows.map((r) => [
                  r.name,
                  t(GROUP.find((g) => g[0] === r.role)?.[1] || 'مدیر اصلی'),
                  r.details?.city || '',
                  t(STATUS[r.status]),
                  Number(r.details?.followers) || 0,
                ]),
              ],
            },
          ]}
        />
      )}
      </div>
      <Split back="همه اعضا">
        <section aria-label={t('فهرست اعضا')} className="card">
          {rows.map((r) => (
            <Row
              key={r.id}
              on={r === cur}
              onOpen={() => setOpen(r.id)}
              name={r.name}
              path={r.images?.[0]}
              line={[
                t(r.role === 'ADMIN' ? 'مدیر اصلی' : r.role === 'STAFF' ? 'کارمند' : r.role === 'BUSINESS' ? 'کسب‌وکار' : 'بلاگر'),
                r.details?.city,
                r.details?.followers && n(r.details.followers) + ' ' + t('فالوور'),
              ]
                .filter(Boolean)
                .join(comma)}
              tag={r.status === 'ACTIVE' ? '' : t(STATUS[r.status])}
              late={r.status !== 'ACTIVE'}
            />
          ))}
          <State from={list} empty={!rows.length && 'کسی با این مشخصات پیدا نشد.'} />
          <Pages page={page} more={list.data?.has_more} onGo={setPage} />
        </section>
        {cur && (
          <section aria-label={t('پرونده عضو')} className="glass folder" aria-busy={busy}>
            <div className="who-head">
              <Face name={cur.name} path={cur.images?.[0]} />
              <h2 dir="auto">{cur.name}</h2>
            </div>
            <Facts
              rows={[
                ['وضعیت', t(STATUS[cur.status])],
                ['دلیل', cur.reason],
                ['ایمیل', cur.email],
                ['موبایل', d.phone && <a href={'tel:' + d.phone}>{d.phone}</a>],
                ['اینستاگرام', insta && <a href={d.instagram} target="_blank" rel="noreferrer">@{insta}</a>],
                ['نام مجموعه', d.brand],
                ['شهر', d.city],
                ['دسته', d.category],
                ['فالوور', d.followers && n(d.followers)],
                ['نشانی', d.address],
                ['عضویت از', day(cur.created_at)],
              ]}
            />
            {cur.role === 'STAFF' && (
              <div className="rights">
                <h3>{t('دسترسی‌ها')}</h3>
                {Object.entries(RIGHTS).map(([key, name]) => {
                  const on = cur.permissions?.includes(key);
                  const next = on ? cur.permissions.filter((x) => x !== key) : [...(cur.permissions || []), key];
                  return (
                    <Switch
                      key={key}
                      on={!!on}
                      onFlip={() => boss && !busy && go('staff_update', { status: cur.status, permissions: next }, 'دسترسی عوض شد.')}
                    >
                      {t(name)}
                    </Switch>
                  );
                })}
                {!boss && <p>{t('دسترسی‌ها را فقط مدیر اصلی عوض می‌کند.')}</p>}
              </div>
            )}
            {member && <Shots paths={cur.images} />}
            {member && file.data?.collaborations?.length > 0 && (
              <div className="mini">
                <h3>{t('همکاری‌ها')}</h3>
                {file.data.collaborations.map((x) => (
                  <p key={x.id}>
                    <span dir="auto">{x.campaign?.title || x.title}</span>
                    <small>{t(INVITE[x.status] || x.status)}</small>
                  </p>
                ))}
              </div>
            )}
            {!mode && (
              <div className="acts">
                {member && cur.status === 'ACTIVE' && (boss || me.permissions?.includes('messages')) && (
                  <button
                    type="button"
                    className="cta"
                    disabled={busy}
                    onClick={async () => {
                      const { data, error } = await run('chat_start_v1', { member: id });
                      if (error) return say(error);
                      openTalk(data);
                      return move('/admin/messages');
                    }}
                  >
                    {t('پیام به عضو')}
                  </button>
                )}
                {member && cur.status === 'ACTIVE' && (
                  <button type="button" className="ghost no" onClick={() => setMode('BLOCKED')}>
                    {t('غیرفعال کردن')}
                  </button>
                )}
                {member && ['BLOCKED', 'REJECTED', 'PENDING'].includes(cur.status) && (
                  <button type="button" className="cta" disabled={busy} onClick={() => decide('ACTIVE', '', 'حساب فعال شد.')}>
                    {t(cur.status === 'BLOCKED' ? 'فعال کردن دوباره' : 'فعال کردن')}
                  </button>
                )}
                {member && boss && (
                  <button type="button" className="ghost no" onClick={() => setMode('DELETED')}>
                    {t('حذف')}
                  </button>
                )}
                {cur.role === 'STAFF' && boss && (
                  <button
                    type="button"
                    className="ghost no"
                    disabled={busy}
                    onClick={() =>
                      go(
                        'staff_update',
                        { status: cur.status === 'BLOCKED' ? 'ACTIVE' : 'BLOCKED', permissions: cur.permissions || [] },
                        cur.status === 'BLOCKED' ? 'حساب فعال شد.' : 'غیرفعال شد.',
                      )
                    }
                  >
                    {t(cur.status === 'BLOCKED' ? 'فعال کردن دوباره' : 'غیرفعال کردن')}
                  </button>
                )}
              </div>
            )}
            {mode && (
              <Reason
                title={mode === 'BLOCKED' ? 'دلیل غیرفعال کردن چیست؟' : 'دلیل حذف چیست؟ تا بازیابی، در سطل می‌ماند.'}
                quick={
                  mode === 'BLOCKED'
                    ? ['بی‌احترامی به طرف مقابل', 'حاضر نشدن بدون خبر', 'اطلاعات نادرست']
                    : ['درخواست خود عضو', 'حساب تکراری']
                }
                danger
                action={mode === 'BLOCKED' ? 'غیرفعال کردن' : 'حذف'}
                onSend={(r) => decide(mode, r, mode === 'BLOCKED' ? 'غیرفعال شد.' : 'حذف شد.')}
                onClose={() => setMode(null)}
              />
            )}
            {member && (
              <Memos
                notes={file.data?.rows}
                value={memo}
                onChange={setMemo}
                busy={busy}
                onSave={() => go('adm_note', { subject_kind: 'member', body: memo.trim() }, 'یادداشت ذخیره شد.')}
              />
            )}
          </section>
        )}
      </Split>
    </Shell>
  );
}

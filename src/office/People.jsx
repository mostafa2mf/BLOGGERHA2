import { useEffect, useState } from 'react';
import { Icon, Sheet, Split, useApp, useBack } from '../lib/app.jsx';
import { Kpi, Kpis, Pill, Shell, Wells } from './Glass.jsx';
import Export from '../parts/Export.jsx';
import { Switch } from '../parts/Profile.jsx';
import { Memos, openTalk } from './Chats.jsx';
import { Face, Reason, Search, Shots, State, useLoad, useWords } from './kit.jsx';
import AddMember from './AddMember.jsx';
import { openMember, planFor, wantedMember } from './member-link.js';
import { act, everyone, look, memberCare, run, sendReset } from './server.js';

const GROUP = [
  ['BLOGGER', 'بلاگرها'],
  ['BUSINESS', 'کسب‌وکارها'],
  ['STAFF', 'کارکنان'],
  ['', 'همه'],
];
const WHO = { ADMIN: 'مدیر اصلی', STAFF: 'کارمند', BUSINESS: 'کسب‌وکار', BLOGGER: 'بلاگر' };
const SORT = { new: 'تازه‌ترین', name: 'نام', fans: 'فالوور' };
/** The Instagram name inside a profile link. */
export const pageOf = (r) => /^https:\/\/(?:www\.)?instagram\.com\/([\w.]+)\/?$/.exec(r?.details?.instagram || '')?.[1];
const plain = (x) =>
  String(x || '')
    .toLowerCase()
    .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک');
const abroad = (phone) => String(phone).replace(/\D/g, '').replace(/^0(?=9)/, '98');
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
  const [want] = useState(wantedMember);
  const [role, setRole] = useState(want?.id ? '' : want?.role || 'BLOGGER');
  const [status, setStatus] = useState('');
  const [city, setCity] = useState('');
  const [sort, setSort] = useState('new');
  const [text, setText] = useState('');
  const [open, setOpen] = useState(want?.id || null);
  const [mode, setMode] = useState(null);
  // the member being switched off from the list
  const [off, setOff] = useState(null);
  const [memo, setMemo] = useState('');
  const [busy, setBusy] = useState(false);
  const team = role === 'STAFF';
  const all = useLoad(everyone, 'all');
  const crew = useLoad(async () => {
    if (!team) return { data: null };
    const { data, error } = await act('data', { search: '' });
    return error ? { error } : { data: data.users.filter((u) => ['ADMIN', 'STAFF'].includes(u.role)) };
  }, String(team));
  const list = team ? crew : all;
  const members = all.data?.rows || [];
  const count = (id) => (id === 'STAFF' ? '' : members.filter((r) => !id || r.role === id).length);
  const cities = [...new Set(members.filter((r) => !role || r.role === role).map((r) => r.details?.city))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'fa'));
  const needle = plain(text.trim());
  const rows = (team ? crew.data || [] : members)
    .filter((r) => team || !role || r.role === role)
    .filter((r) => team || !status || r.status === status)
    .filter((r) => team || !city || r.details?.city === city)
    .filter((r) => !needle || [r.name, r.email, pageOf(r), r.details?.brand, r.details?.phone, r.details?.city, r.details?.category].some((x) => plain(x).includes(needle)))
    .sort((a, b) =>
      sort === 'name'
        ? a.name.localeCompare(b.name, 'fa')
        : sort === 'fans'
          ? (Number(b.details?.followers) || 0) - (Number(a.details?.followers) || 0)
          : new Date(b.created_at) - new Date(a.created_at),
    );
  const cur = rows.find((r) => r.id === open) || rows[0];
  const id = cur?.id;
  const member = cur && !['ADMIN', 'STAFF'].includes(cur.role);
  const file = useLoad(async () => (member ? look('member', { id }) : { data: null }), id || '');
  useEffect(() => {
    openMember(null);
  }, []);
  useEffect(() => {
    setMode(null);
    setMemo('');
  }, [id]);
  useBack(mode === 'DELETED', () => setMode(null));

  const go = async (action, payload, words) => {
    setBusy(true);
    const { error } = await act(action, { id, ...payload });
    setBusy(false);
    say(error || words);
    if (error) return;
    setMode(null);
    setOff(null);
    setMemo('');
    list.again();
    file.again();
  };
  const decide = (next, reason, words) => go('decision', { kind: 'user', status: next, reason }, words);
  const d = cur?.details || {};
  const insta = pageOf(cur);
  const named = (r) => (r.role === 'BUSINESS' && r.details?.brand) || r.name;
  // on: at once. off: a reason first, because the member reads it.
  const flip = (r) => (r.status === 'ACTIVE' ? setOff(r) : go('decision', { id: r.id, kind: 'user', status: 'ACTIVE', reason: '' }, 'حساب فعال شد.'));
  const copy = (words) =>
    navigator.clipboard?.writeText(words).then(
      () => say('کپی شد.'),
      () => say('کپی نشد.'),
    );
  const talkTo = async () => {
    const { data, error } = await run('chat_start_v1', { member: id });
    if (error) return say(error);
    openTalk(data);
    return move('/admin/messages');
  };
  const line = (what, shown = what) =>
    what && (
      <span className="copy-line">
        {shown}
        <button type="button" className="round" aria-label={t('کپی')} onClick={() => copy(what)}>
          <Icon name="copy" size={18} />
        </button>
      </span>
    );
  const boss = me.role === 'ADMIN';
  const care = useLoad(async () => (boss ? memberCare({ op: 'state' }) : { data: null }), 'care');
  const [made, setMade] = useState('');
  const active = (r_) => members.filter((r) => r.role === r_ && r.status === 'ACTIVE').length;
  const pending = members.filter((r) => r.status === 'PENDING').length;
  const [adding, setAdding] = useState(!!want?.add);

  return (
    <Shell
      id="Members"
      sub={t('دفترچه بلاگرها و کسب‌وکارها با پرونده کامل')}
      title={t('مدیریت اعضا')}
      action={
        boss && (
          <button type="button" className="cta" onClick={() => setAdding(true)}>
            <Icon name="plus" />
            {t('افزودن عضو')}
          </button>
        )
      }
    >
      <Kpis>
        <Kpi main icon="users" label="بلاگرهای فعال" value={all.data ? `${n(active('BLOGGER'))} ${t('عضو')}` : '…'} note={t('دیدن فهرست')} on={role === 'BLOGGER' && !status} onPick={() => (setRole('BLOGGER'), setStatus(''), setOpen(null))} />
        <Kpi icon="shop" label="کسب‌وکارهای فعال" value={all.data ? `${n(active('BUSINESS'))} ${t('عضو')}` : '…'} note={t('دیدن فهرست')} on={role === 'BUSINESS' && !status} onPick={() => (setRole('BUSINESS'), setStatus(''), setOpen(null))} />
        <Kpi icon="grid" label="درخواست عضویت" value={all.data ? `${n(pending)} ${t('پرونده')}` : '…'} note={t('در انتظار تأیید')} on={status === 'PENDING'} onPick={() => (setRole(''), setStatus('PENDING'), setOpen(null))} />
      </Kpis>
      {adding && <AddMember onClose={() => setAdding(false)} onDone={all.again} />}
      <div className="who-tabs" role="group" aria-label={t('گروه')}>
        {GROUP.map(([g, name]) => (
          <button key={g} type="button" aria-pressed={g === role} onClick={() => (setRole(g), setCity(''), setOpen(null))}>
            {t(name)}
            {count(g) !== '' && all.data && <b>{n(count(g))}</b>}
          </button>
        ))}
      </div>
      <div className="tools-row">
        <Search label="نام، پیج، موبایل یا ایمیل" value={text} onChange={setText} />
        {!team && cities.length > 1 && (
          <label className="pick-one">
            <span className="only-heard">{t('شهر')}</span>
            <select value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="">{t('همه شهرها')}</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {t(c)}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="pick-one">
          <span className="only-heard">{t('ترتیب')}</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORT)
              .filter(([k]) => k !== 'fans' || role === 'BLOGGER')
              .map(([k, name]) => (
                <option key={k} value={k}>
                  {t('ترتیب')}: {t(name)}
                </option>
              ))}
          </select>
        </label>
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
                ['نام', 'نام مجموعه', 'گروه', 'پیج', 'موبایل', 'ایمیل', 'شهر', 'دسته', 'نشانی', 'وضعیت', 'فالوور'],
                ...rows.map((r) => [
                  r.name,
                  r.details?.brand || '',
                  t(WHO[r.role]),
                  pageOf(r) || '',
                  r.details?.phone || '',
                  r.email || '',
                  r.details?.city || '',
                  r.details?.category || '',
                  r.details?.address || '',
                  t(STATUS[r.status]),
                  Number(r.details?.followers) || 0,
                ]),
              ],
            },
          ]}
        />
      )}
      </div>
      <Split back="همه اعضا" start={!!want?.id}>
        <section aria-label={t('فهرست اعضا')} className="card">
          <div className="people">
            {rows.map((r) => (
              <div key={r.id} className="person" data-off={r.status === 'BLOCKED' || undefined}>
                <button type="button" className="case" aria-pressed={r === cur} onClick={() => setOpen(r.id)}>
                  <Face name={named(r)} path={r.images?.[0]} />
                  <span>
                    <strong dir="auto">{named(r)}</strong>
                    {pageOf(r) && <span className="page-name"><bdi>@{pageOf(r)}</bdi></span>}
                    <small>
                      {[
                        (!role || team) && t(WHO[r.role]),
                        r.role === 'BUSINESS' && r.details?.brand && r.details.brand !== r.name && r.name,
                        r.details?.followers && n(r.details.followers) + ' ' + t('فالوور'),
                        r.details?.city && t(r.details.city),
                      ]
                        .filter(Boolean)
                        .join(comma)}
                    </small>
                  </span>
                  <span className="col">{t(WHO[r.role])}</span>
                  <span className="col">{r.details?.city ? t(r.details.city) : ''}</span>
                  <Pill tone={r.status === 'ACTIVE' ? 'green' : r.status === 'PENDING' ? 'gold' : 'red'}>{t(r.status === 'PENDING' ? 'در انتظار' : r.status === 'REJECTED' ? 'رد شده' : STATUS[r.status])}</Pill>
                </button>
                {['BLOGGER', 'BUSINESS'].includes(r.role) && ['ACTIVE', 'BLOCKED'].includes(r.status) && (
                  <button type="button" role="switch" className="mini-switch" aria-checked={r.status === 'ACTIVE'} aria-label={t('فعال بودن') + ' ' + named(r)} disabled={busy} onClick={() => flip(r)}>
                    <i aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <State from={list} empty={!rows.length && 'کسی با این مشخصات پیدا نشد.'} />
          {!team && all.data?.more && <p className="state">{t('فقط ۵۰۰ عضو تازه‌تر اینجا دیده می‌شوند.')}</p>}
        </section>
        {cur && (
          <section aria-label={t('پرونده عضو')} className="glass folder" aria-busy={busy}>
            <div className="who-hero">
              <Face name={named(cur)} path={cur.images?.[0]} />
              <h2 dir="auto">{named(cur)}</h2>
              {insta && (
                <a href={d.instagram} target="_blank" rel="noreferrer">
                  <bdi>@{insta}</bdi>
                </a>
              )}
              <p>
                <em data-is={cur.status}>{t(STATUS[cur.status])}</em>
                <em>{t(WHO[cur.role])}</em>
              </p>
              {member && (
                <div className="who-quick">
                  {d.phone && (
                    <a href={'tel:' + d.phone}>
                      <Icon name="phone" />
                      {t('تماس')}
                    </a>
                  )}
                  {d.phone && (
                    <a href={'https://wa.me/' + abroad(d.phone)} target="_blank" rel="noreferrer">
                      <Icon name="share" />
                      {t('واتساپ')}
                    </a>
                  )}
                  {cur.email && (
                    <a href={'mailto:' + cur.email}>
                      <Icon name="mail" />
                      {t('ایمیل')}
                    </a>
                  )}
                  {cur.status === 'ACTIVE' && cur.role === 'BLOGGER' && boss && (
                    <button
                      type="button"
                      onClick={() => {
                        planFor({ blogger: id });
                        move('/admin/collaborations');
                      }}
                    >
                      <Icon name="send" />
                      {t('دعوت')}
                    </button>
                  )}
                  {cur.status === 'ACTIVE' && (boss || me.permissions?.includes('messages')) && (
                    <button type="button" disabled={busy} onClick={talkTo}>
                      <Icon name="chat" />
                      {t('پیام')}
                    </button>
                  )}
                </div>
              )}
            </div>
            {member && ['ACTIVE', 'BLOCKED'].includes(cur.status) && (
              <Switch on={cur.status === 'ACTIVE'} onFlip={() => !busy && flip(cur)}>
                {t('حساب فعال است و می‌تواند وارد شود')}
              </Switch>
            )}
            <h3 className="part">{t('مشخصات')}</h3>
            <Wells
              rows={[
                ['نام', cur.name, true],
                ['نام مجموعه', d.brand],
                ['موبایل', line(d.phone), true],
                ['ایمیل', line(cur.email), true],
                ['نشانی', line(d.address), true],
                ['شهر', d.city],
                ['دسته', d.category],
                ['فالوور', d.followers && n(d.followers)],
                ['سایت', d.website],
                ['توضیح', d.description, true],
                ['دلیل', cur.reason, true],
                ['عضویت از', day(cur.created_at)],
              ]}
            />
            {member && boss && (
              <div className="key-box">
                <h3 className="part">{t('ورود و رمز')}</h3>
                <p>{t('رمز عضو قفل‌شده ذخیره می‌شود و هیچ‌کس نمی‌تواند آن را ببیند. اگر یادش رفته، لینک ساخت رمز تازه را برایش بفرست.')}</p>
                {care.data && (
                  <button type="button" className="ghost full" disabled={busy} onClick={() => setMode('KEY')}>
                    <Icon name="key" size={20} />
                    {t('ساختن رمز موقت')}
                  </button>
                )}
                <button type="button" className="ghost full" disabled={busy} onClick={() => setMode('RESET')}>
                  <Icon name="mail" size={20} />
                  {t('فرستادن لینک رمز تازه')}
                </button>
              </div>
            )}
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
            {mode !== 'DELETED' && (
              <div className="acts">
                {member && ['REJECTED', 'PENDING'].includes(cur.status) && (
                  <button type="button" className="cta" disabled={busy} onClick={() => decide('ACTIVE', '', 'حساب فعال شد.')}>
                    {t('فعال کردن')}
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
            {mode === 'DELETED' && (
              <Reason
                title="دلیل حذف چیست؟ تا بازیابی، در سطل می‌ماند."
                quick={['درخواست خود عضو', 'حساب تکراری']}
                danger
                action="حذف"
                onSend={(r) => decide('DELETED', r, 'حذف شد.')}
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
      {off && (
        <Sheet label={t('غیرفعال کردن')} onClose={() => setOff(null)}>
          <h2 dir="auto">
            {t('غیرفعال کردن')} {named(off)}
          </h2>
          <Reason
            title="دلیل غیرفعال کردن چیست؟"
            quick={['بی‌احترامی به طرف مقابل', 'حاضر نشدن بدون خبر', 'اطلاعات نادرست']}
            danger
            action="غیرفعال کردن"
            onSend={(r) => go('decision', { id: off.id, kind: 'user', status: 'BLOCKED', reason: r }, 'غیرفعال شد.')}
            onClose={() => setOff(null)}
          />
        </Sheet>
      )}
      {mode === 'KEY' && cur && (
        <Sheet
          label={t('ساختن رمز موقت')}
          onClose={() => {
            setMode(null);
            setMade('');
          }}
        >
          <h2>{t(made ? 'رمز تازه آماده است' : 'رمز این عضو عوض شود؟')}</h2>
          <p>
            {named(cur)}
            {comma}
            <bdi>{cur.email}</bdi>
          </p>
          {made ? (
            <>
              <p className="og-key" dir="ltr">
                {made}
              </p>
              <p>{t('این رمز فقط همین یک بار دیده می‌شود. به خودش بده تا وارد شود و در پروفایل عوضش کند.')}</p>
              <button type="button" className="cta" onClick={() => copy(`${cur.email}\n${made}`)}>
                <Icon name="copy" size={20} />
                {t('کپی ایمیل و رمز')}
              </button>
            </>
          ) : (
            <>
              <p>{t('رمز فعلی‌اش از کار می‌افتد و یک رمز تازه ساخته می‌شود. به عضو خبر داده می‌شود و در تاریخچه می‌ماند.')}</p>
              <div className="acts">
                <button
                  type="button"
                  className="cta"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    const { data, error } = await memberCare({ op: 'key', id });
                    setBusy(false);
                    if (error || !data?.password) return say(error || 'رمز عوض نشد. دوباره بزن.');
                    return setMade(data.password);
                  }}
                >
                  {t(busy ? 'کمی صبر کن' : 'ساختن رمز')}
                </button>
                <button type="button" className="ghost" onClick={() => setMode(null)}>
                  {t('برگشت')}
                </button>
              </div>
            </>
          )}
        </Sheet>
      )}
      {mode === 'RESET' && cur && (
        <Sheet label={t('فرستادن لینک رمز تازه')} onClose={() => setMode(null)}>
          <h2>{t('لینک رمز تازه فرستاده شود؟')}</h2>
          <p>{t('یک ایمیل با لینک یک‌بارمصرف می‌رود و خودش رمز تازه می‌سازد. رمز فعلی‌اش تا آن موقع کار می‌کند.')}</p>
          <p>
            <bdi>{cur.email}</bdi>
          </p>
          <div className="acts">
            <button
              type="button"
              className="cta"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                const problem = await sendReset(cur.email);
                setBusy(false);
                say(problem || 'لینک فرستاده شد.');
                if (!problem) setMode(null);
              }}
            >
              {t('فرستادن')}
            </button>
            <button type="button" className="ghost" onClick={() => setMode(null)}>
              {t('برگشت')}
            </button>
          </div>
        </Sheet>
      )}
    </Shell>
  );
}

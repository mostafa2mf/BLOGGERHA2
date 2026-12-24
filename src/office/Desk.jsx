import { useEffect, useState } from 'react';
import { Shell, Split, useApp, useBack } from '../lib/app.jsx';
import { Chips, Facts, Pages, Reason, Row, Search, Shots, State, useCalmText, useLoad, useWords } from './kit.jsx';
import { act, look, run } from './server.js';

const KIND = { user: 'عضویت', campaign: 'کمپین', review: 'ریویو', profile: 'تغییر پروفایل' };
const TABS = [['', 'همه'], ...Object.entries(KIND)];
const YES = { user: 'ACTIVE', campaign: 'ACTIVE', review: 'APPROVED', profile: 'APPROVED' };
const QUICK = {
  fix: ['یک بخش ناقص است', 'اطلاعات با مدرک نمی‌خواند', 'تصویر مناسب نیست'],
  no: ['شرایط لازم را ندارد', 'اطلاعات نادرست است', 'تکراری است'],
};
const FIELD = { instagram: 'صفحه اینستاگرام', city: 'شهر', category: 'دسته', brand: 'نام مجموعه', address: 'نشانی' };
const tehran = (add = 0) => new Date(Date.now() + 3.5 * 3600000 + add * 86400000).toISOString().slice(0, 10);

export default function Desk() {
  const { t, n, time, ago, comma } = useWords();
  const { say } = useApp();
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
  const queue = useLoad(() => look('approvals', { kind, search, page }), [kind, search, page].join());
  const joins = useLoad(() => run('join_desk_v1'), 'once');
  const week = useLoad(() => look('calendar', { from: tehran(), to: tehran(7) }), 'once');
  const rows = queue.data?.rows || [];
  const cur = rows.find((r) => r.id === open) || rows[0];
  const verified = joins.data?.rows?.find((r) => r.id === cur?.id)?.verified;
  useEffect(() => setPage(0), [kind, search]);
  useEffect(() => setMode(null), [cur?.id]);
  useBack(!!mode, () => setMode(null));
  useBack(!!picked, () => setPicked(null));

  const refresh = () => {
    setTurn(turn + 1);
    setMode(null);
    setOpen(null);
    queue.again();
    joins.again();
  };
  const decide = async (status, reason, words) => {
    setBusy(true);
    const { error } = await act('decision', { kind: cur.kind, id: cur.id, status, reason });
    setBusy(false);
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
  const total = joins.data?.pending;

  return (
    <Shell
      id="Admin"
      sub={t('میز مدیر')}
      title={total ? `${n(total)} ${t('عضو منتظر تأیید')}` : t(rows.length ? 'پرونده‌های منتظر' : 'صف خالی است')}
    >
      <div className="tools-row">
        <Search label="جستجوی عضو یا کمپین" value={text} onChange={setText} />
        <Chips label="نوع پرونده" options={TABS} value={kind} onPick={setKind} />
      </div>
      <Split key={turn} back="همه پرونده‌ها">
        <section aria-label={t('صف تصمیم')}>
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
        {cur && (
          <section aria-label={t('پرونده باز')} className="glass folder" aria-busy={busy}>
            <p className="kind">
              {t(KIND[cur.kind])}
              {comma}
              {ago(cur.created_at)}
            </p>
            <h2 dir="auto">{cur.title}</h2>
            {cur.kind === 'user' && verified !== undefined && (
              <p className={verified ? 'sign ok' : 'sign no'}>{t(verified ? 'ایمیل تأیید شده است' : 'ایمیل هنوز تأیید نشده')}</p>
            )}
            {(cur.kind === 'user' || cur.kind === 'profile') && (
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
        )}
      </Split>
      <section className="week">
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

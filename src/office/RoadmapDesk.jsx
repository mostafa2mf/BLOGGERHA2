import { Icon, Sheet, useApp, useWide } from '../lib/app.jsx';
import { Chips, Face, Search, useWords } from '../lib/kit.jsx';
import { Panel, Pill } from './Glass.jsx';

const keyOf = (r) => r.kind + ':' + r.id;
const KIND = { user: 'عضویت', campaign: 'آفر', review: 'گزارش', profile: 'تغییر پروفایل' };

/** The queue beside the open case. On phones the case opens over the queue. */
export default function RoadmapDesk({ rows, queue, filterSettled, tabs, kind, setKind, text, setText, priority, setPriority, page, setPage, picked, setPicked, busy, onBulk, bulkResult, open, setOpen, detail, closeDetail }) {
  const { n, ago, comma } = useWords();
  const { t } = useApp();
  const wide = useWide(1100);
  const change = (fn, value) => {
    setPicked([]);
    setOpen(null);
    fn(value);
  };
  const selected = rows.filter((r) => picked.includes(keyOf(r))).map(keyOf);
  const flip = (k) => setPicked(selected.includes(k) ? selected.filter((x) => x !== k) : [...selected, k]);
  const ready = filterSettled && !queue.busy && !queue.error && !busy;
  const about = (r) => {
    const d = r.current?.details || {};
    const c = r.current || {};
    return [
      t(KIND[r.kind] || r.kind) + (r.kind === 'user' ? ' ' + t(c.role === 'BUSINESS' ? 'کسب‌وکار' : 'بلاگر') : ''),
      t(d.city || c.city),
      r.kind === 'user' && d.followers && n(d.followers) + ' ' + t('فالوور'),
      r.kind === 'campaign' && c.capacity && t('ظرفیت') + ' ' + n(c.capacity),
    ]
      .filter(Boolean)
      .join(comma);
  };
  const results = bulkResult?.results || [];
  return (
    <div className="og-two">
      <Panel
        id="queue"
        title={t('صف تصمیم مدیر')}
        tag={
          <button type="button" className="ghost" aria-pressed={priority === 'urgent'} onClick={() => change(setPriority, priority === 'urgent' ? '' : 'urgent')}>
            <Icon name="funnel" size={18} />
            {t(priority === 'urgent' ? 'نمایش همه' : 'فقط فوری‌ها')}
          </button>
        }
      >
        <Chips label="نوع پرونده" options={tabs.map(([id, label]) => [id, id === 'campaign' ? 'آفر' : id === 'review' ? 'گزارش' : id ? label : 'همه درخواست‌ها'])} value={kind} onPick={(v) => change(setKind, v)} />
        <Search label="جستجوی نام، شهر یا دسته" value={text} onChange={(v) => change(setText, v)} />
        {queue.error && (
          <p className="rd-error" role="alert">
            {t(queue.error)}
          </p>
        )}
        {queue.busy && !rows.length && <p role="status">{t('در حال باز شدن')}</p>}
        {!queue.busy && !queue.error && !rows.length && (
          <div className="og-empty">
            <i className="og-ico">
              <Icon name="tick" size={26} />
            </i>
            <strong>{t('صف خالی است')}</strong>
            <span>{t('چیزی در این دسته منتظر نیست.')}</span>
          </div>
        )}
        <div className="rd-list">
          {rows.map((r) => (
            <div key={keyOf(r)} className="rd-row" data-case={keyOf(r)} data-on={(wide && open === keyOf(r)) || undefined}>
              <label className="rd-tick">
                <input type="checkbox" aria-label={t('انتخاب') + ' ' + r.title} checked={selected.includes(keyOf(r))} disabled={!ready} onChange={() => flip(keyOf(r))} />
              </label>
              <button type="button" className="rd-name" disabled={!ready} onClick={() => setOpen(keyOf(r))}>
                <Face name={r.title} path={r.current?.images?.[0]} />
                <span>
                  <strong dir="auto">{r.title}</strong>
                  <small>{about(r)}</small>
                </span>
                <Pill tone={r.priority === 'urgent' ? 'red' : r.kind === 'user' ? 'gold' : 'blue'}>
                  {r.priority === 'urgent' ? t('فوری') + comma : ''}
                  {ago(r.created_at)}
                </Pill>
                <Icon name="go" size={18} />
              </button>
            </div>
          ))}
        </div>
        {rows.length > 0 && (
          <div className="rd-queuebar">
            <button type="button" className="ghost" disabled={!ready} onClick={() => setPicked(selected.length === rows.length ? [] : rows.map(keyOf))}>
              {t(selected.length === rows.length ? 'برداشتن انتخاب‌ها' : 'انتخاب همه')}
            </button>
            {selected.length > 0 && (
              <button type="button" className="cta" disabled={!ready} onClick={onBulk}>
                {t('تأیید انتخاب‌شده‌ها')} {n(selected.length)}
              </button>
            )}
          </div>
        )}
        {bulkResult && (
          <div aria-live="polite">
            {bulkResult.error ? (
              <p className="rd-error">{t(bulkResult.error)}</p>
            ) : (
              <>
                <strong>
                  {n(bulkResult.approved)} {t('تأیید شد')}
                  {bulkResult.failed > 0 && comma + n(bulkResult.failed) + ' ' + t('تأیید نشد')}
                </strong>
                {results
                  .filter((r) => !r.ok)
                  .map((r) => (
                    <p key={r.kind + ':' + r.id} className="rd-error">
                      {r.title}: {t(r.error)}
                    </p>
                  ))}
              </>
            )}
          </div>
        )}
        {(page > 0 || queue.data?.has_more) && (
          <div className="rd-pages">
            <button type="button" className="ghost" disabled={!page || !ready} onClick={() => setPage(page - 1)}>
              {t('قبلی')}
            </button>
            <span>{n(page + 1)}</span>
            <button type="button" className="ghost" disabled={!queue.data?.has_more || !ready} onClick={() => setPage(page + 1)}>
              {t('بعدی')}
            </button>
          </div>
        )}
      </Panel>
      {wide ? (
        <Panel title={t('جزئیات انتخاب‌شده')} className="og-file" tag={detail && open ? <Pill tone="gold">{t('در انتظار')}</Pill> : null}>
          {detail && open ? (
            detail
          ) : (
            <div className="og-empty">
              <i className="og-ico">
                <Icon name="desk" size={26} />
              </i>
              <span>{t('پرونده‌ای برای بررسی نیست.')}</span>
            </div>
          )}
        </Panel>
      ) : (
        open &&
        detail && (
          <Sheet label={t('پرونده')} onClose={closeDetail}>
            <h2>{t('پرونده')}</h2>
            {detail}
          </Sheet>
        )
      )}
    </div>
  );
}

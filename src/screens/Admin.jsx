import { Icon, Link, Shell, Split, useScreen } from '../lib/app.jsx';
import * as model from './Admin.logic.js';

function Desk({ v, t, field }) {
  return (
    <>
      <div style={{ display: 'flex' }}>
        <label style={{ flex: '0 1 280px', minWidth: '200px' }}>
          <span style={{ display: 'block', fontSize: '14px', color: 'var(--muted)' }}>{t('جستجوی عضو یا کمپین')}</span>
          <input
            id="find"
            type="search"
            value={field(v.find)}
            onChange={v.onFind}
            style={{
              width: '100%',
              height: '46px',
              boxSizing: 'border-box',
              border: '1px solid var(--edge)',
              borderRadius: '14px',
              background: 'var(--field)',
              color: 'var(--text)',
              fontFamily: 'inherit',
              fontSize: '16px',
              padding: '0 14px',
            }}
          />
        </label>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '22px' }}>
        {v.tabs.map((opt, index) => (
          <button
            key={opt.id ?? index}
            onClick={opt.pick}
            aria-pressed={opt.on}
            style={{
              height: '44px',
              padding: '0 18px',
              border: '0',
              borderRadius: '22px',
              background: opt.bg,
              color: opt.fg,
              fontSize: '14px',
              fontWeight: '600',
            }}
            type="button"
          >
            {t(opt.name)}
          </button>
        ))}
      </div>
      <Split back="همه پرونده‌ها">
        <section aria-label={t('صف تصمیم')} style={{ flex: '1 1 340px', minWidth: '0' }}>
          <div className="many">
            <button type="button" className="ghost" onClick={v.flip}>
              {t(v.multi ? 'پایان انتخاب' : 'انتخاب چندتایی')}
            </button>
            {v.multi && (
              <button type="button" className="ghost" onClick={v.pickAll}>
                {t(v.allOn ? 'هیچ‌کدام' : 'همه')}
              </button>
            )}
          </div>
          {v.list.map((q, index) => (
            <button
              key={q.id ?? index}
              onClick={v.multi ? q.pick : q.open}
              {...(v.multi ? { role: 'checkbox', 'aria-checked': q.picked } : { 'aria-pressed': q.on })}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '13px 16px',
                border: '0',
                borderRadius: '16px',
                background: q.bg,
                color: q.fg,
                textAlign: 'start',
                lineHeight: '1.7',
              }}
              type="button"
            >
              {v.multi && <span className="tick-box">{q.picked && <Icon name="tick" size={18} />}</span>}
              <span style={{ flex: '1', minWidth: '0' }}>
                <span style={{ display: 'block', fontSize: '17px', fontWeight: '700' }}>{t(q.name)}</span>
                <span style={{ display: 'block', fontSize: '14px', color: q.sub }}>{t(q.kind)}</span>
              </span>
              <span style={{ fontSize: '14px', fontWeight: '600', color: q.waitColor }}>{t(q.wait)}</span>
            </button>
          ))}
          {v.multi && v.count > 0 && (
            <div className="bulk glass">
              <button type="button" className="cta" disabled={!v.whole} onClick={v.okAll}>
                {t(v.okText)}
              </button>
              <button type="button" className="ghost" onClick={v.fixAll}>
                {t(v.fixText)}
              </button>
              {v.lacking && <p>{t(v.lacking)}</p>}
            </div>
          )}
          {v.empty && <p style={{ margin: '20px 16px', color: 'var(--muted)' }}>{t('چیزی در این دسته منتظر نیست.')}</p>}
          {v.last && (
            <div
              role="status"
              style={{
                marginTop: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                background: 'var(--chip)',
                borderRadius: '14px',
                padding: '6px 16px',
              }}
            >
              <span style={{ flex: '1', fontSize: '14px' }}>{t(v.lastText)}</span>
              <button
                onClick={v.undo}
                style={{
                  height: '44px',
                  border: '0',
                  background: 'transparent',
                  color: 'var(--gold)',
                  fontSize: '14px',
                  fontWeight: '700',
                }}
                type="button"
              >
                {t('برگردان')}
              </button>
            </div>
          )}
        </section>
        <section aria-label={t('پرونده باز')} style={{ flex: '999 1 420px', minWidth: '0' }}>
          {v.has && (
            <div
              className="glass"
              style={{
                borderRadius: '24px',
                padding: 'clamp(18px, 2.400vw, 32px)',
                minHeight: '500px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ display: 'flex', gap: '10px', color: 'var(--ink-2)' }}>
                <span style={{ flex: '1' }}>{t(v.cur.kind)}</span>
                <span>
                  {t(v.cur.wait)}
                  {t(' در صف')}
                </span>
              </div>
              <h2 style={{ margin: '4px 0 14px', fontSize: '32px', lineHeight: '1.4', fontWeight: '800' }}>{t(v.cur.name)}</h2>
              {v.cur.checks.map((k, index) => (
                <div
                  key={k.id ?? index}
                  style={{
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'center',
                    padding: '12px 0',
                    borderTop: '1px solid var(--paper-line)',
                    fontSize: '16px',
                  }}
                >
                  <span
                    style={{
                      flex: 'none',
                      width: '28px',
                      height: '28px',
                      borderRadius: '14px',
                      background: k.bg,
                      color: '#ffffff',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <svg
                      width="17"
                      height="17"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.800"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <use href={k.icon} />
                    </svg>
                  </span>
                  <span style={{ flex: '1', fontWeight: k.w }}>{t(k.text)}</span>
                </div>
              ))}
              <div style={{ flex: '1', minHeight: '18px' }} />
              {v.deciding && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  <button
                    onClick={v.approve}
                    style={{
                      order: v.okOrder,
                      flex: '1 1 150px',
                      height: '54px',
                      border: '1.500px solid var(--paper-edge)',
                      borderRadius: '14px',
                      background: v.okBg,
                      color: v.okFg,
                      fontSize: '16px',
                      fontWeight: '700',
                    }}
                    type="button"
                  >
                    {t('تأیید')}
                  </button>
                  <button
                    onClick={v.askFix}
                    style={{
                      order: v.fixOrder,
                      flex: '1 1 150px',
                      height: '54px',
                      border: '1.500px solid var(--paper-edge)',
                      borderRadius: '14px',
                      background: v.fixBg,
                      color: v.fixFg,
                      fontSize: '16px',
                      fontWeight: '700',
                    }}
                    type="button"
                  >
                    {t('درخواست اصلاح')}
                  </button>
                  <button
                    onClick={v.askReject}
                    style={{
                      order: '3',
                      flex: '0 1 90px',
                      height: '54px',
                      border: '1.500px solid var(--danger-2)',
                      borderRadius: '14px',
                      background: 'transparent',
                      color: 'var(--danger)',
                      fontSize: '15px',
                      fontWeight: '600',
                    }}
                    type="button"
                  >
                    {t('رد')}
                  </button>
                </div>
              )}
              {v.reasoning && (
                <>
                  <h3 style={{ margin: '0 0 8px', fontSize: '17px', fontWeight: '700' }}>{t(v.reasonTitle)}</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {v.reasons.map((r, index) => (
                      <button
                        key={r.id ?? index}
                        onClick={r.pick}
                        style={{
                          minHeight: '48px',
                          border: '0',
                          borderRadius: '12px',
                          background: 'var(--acc-soft)',
                          color: 'var(--ink)',
                          fontSize: '15px',
                          fontWeight: '600',
                          padding: '8px 16px',
                        }}
                        type="button"
                      >
                        {t(r.text)}
                      </button>
                    ))}
                    <button
                      onClick={v.back}
                      style={{
                        height: '48px',
                        border: '0',
                        background: 'transparent',
                        color: 'var(--ink-2)',
                        fontSize: '15px',
                        fontWeight: '600',
                      }}
                      type="button"
                    >
                      {t('برگشت')}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      </Split>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '36px', marginTop: '38px' }}>
        <section style={{ flex: '1 1 340px', minWidth: '0' }}>
          <h2 style={{ margin: '0 0 6px', fontSize: '20px', lineHeight: '1.5', fontWeight: '800' }}>{t('سه نفر منتظر پاسخ پشتیبانی')}</h2>
          <Link to="/admin/messages" style={{ display: 'inline-block', padding: '10px 0', fontWeight: '600' }}>
            {t('باز کردن پیام‌ها')}
          </Link>
          <div style={{ display: 'flex', gap: '12px', padding: '10px 0', borderTop: '1px solid var(--line)' }}>
            <span style={{ flex: '1', minWidth: '0' }}>
              <strong>{t('ترانه سپهری')}</strong>
              {t(' لینک تأیید ایمیل باز نمی‌شود')}
            </span>
            <span style={{ color: 'var(--warn)', fontSize: '14px' }}>{t('۳ ساعت')}</span>
          </div>
          <div style={{ display: 'flex', gap: '12px', padding: '10px 0', borderTop: '1px solid var(--line)' }}>
            <span style={{ flex: '1', minWidth: '0' }}>
              <strong>{t('رستوران نارون')}</strong>
              {t(' تغییر ساعت کمپین')}
            </span>
            <span style={{ color: 'var(--muted)', fontSize: '14px' }}>{t('۴۰ دقیقه')}</span>
          </div>
          <div style={{ display: 'flex', gap: '12px', padding: '10px 0', borderTop: '1px solid var(--line)' }}>
            <span style={{ flex: '1', minWidth: '0' }}>
              <strong>{t('کیان مهرجو')}</strong>
              {t(' اعتراض به امتیاز')}
            </span>
            <span style={{ color: 'var(--muted)', fontSize: '14px' }}>{t('۱۲ دقیقه')}</span>
          </div>
        </section>
        <section style={{ flex: '999 1 420px', minWidth: '0' }}>
          <h2 style={{ margin: '0 0 12px', fontSize: '20px', lineHeight: '1.5', fontWeight: '800' }}>{t('قرارهای هفت روز آینده')}</h2>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '8px', textAlign: 'center', fontSize: '14px' }}
          >
            {v.days.map((d, index) => (
              <div key={d.id ?? index}>
                <div style={{ height: '84px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: '4px' }}>
                  <span style={{ color: 'var(--text)', fontWeight: '700' }}>{t(d.n)}</span>
                  <div style={{ height: d.h, borderRadius: '8px', background: d.bg }} />
                </div>
                <div style={{ marginTop: '6px', color: 'var(--text-2)' }}>{t(d.day)}</div>
                <div style={{ color: 'var(--muted)' }}>{t(d.date)}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

export default function Admin() {
  const p = useScreen(model);
  return (
    <Shell id="Admin" sub={p.t('میز مدیر، چهارشنبه ۲ دی')} title={p.t(p.v.title)}>
      <Desk {...p} />
    </Shell>
  );
}

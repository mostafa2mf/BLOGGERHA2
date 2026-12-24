import { Shell, Split, useScreen } from '../lib/app.jsx';
import Export from '../parts/Export.jsx';
import * as model from './Members.logic.js';

export default function Members() {
  const { v, t, field } = useScreen(model);
  return (
    <Shell id="Members" sub={t('اعضا و کارکنان')} title={t('اعضا و کارکنان')}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 20px', alignItems: 'flex-end', marginBottom: '20px' }}>
        <label style={{ display: 'block', flex: '1 1 260px' }}>
          <span style={{ display: 'block', fontSize: '14px', color: 'var(--muted)', marginBottom: '4px' }}>{t('جستجوی نام یا شهر')}</span>
          <input
            id="find"
            type="search"
            value={field(v.find)}
            onChange={v.onFind}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              minHeight: '48px',
              border: '1px solid var(--edge)',
              borderRadius: '14px',
              background: 'var(--field)',
              color: 'var(--text)',
              fontSize: '16px',
              lineHeight: '1.6',
              padding: '10px 14px',
            }}
          />
        </label>
        <div style={{ flex: '2 1 320px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {v.tabs.map((opt, index) => (
              <button
                key={opt.id ?? index}
                onClick={opt.pick}
                aria-pressed={opt.on}
                style={{
                  height: '44px',
                  padding: '0 16px',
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
        </div>
      </div>
      <Export name="members" sheets={v.sheets} />
      <Split back="همه اعضا">
        <section
          aria-label={t('فهرست اعضا')}
          style={{ flex: '1 1 330px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '4px' }}
        >
          {v.list.map((q, index) => (
            <button
              key={q.id ?? index}
              onClick={q.open}
              aria-pressed={q.on}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px',
                border: '0',
                borderRadius: '16px',
                background: q.bg,
                color: 'var(--text)',
                textAlign: 'start',
                lineHeight: '1.7',
              }}
              type="button"
            >
              <span style={{ flex: '1', minWidth: '0' }}>
                <span style={{ display: 'block', fontSize: '16px', fontWeight: '700' }}>{t(q.name)}</span>
                <span style={{ display: 'block', fontSize: '14px', color: 'var(--text-3)' }}>{t(q.line)}</span>
              </span>
              <span style={{ fontSize: '14px', fontWeight: '600', color: q.tagColor }}>{t(q.tag)}</span>
            </button>
          ))}
          {v.empty && <p style={{ margin: '14px 12px', color: 'var(--muted)' }}>{t('کسی با این نام پیدا نشد.')}</p>}
        </section>
        {v.has && (
          <section
            aria-label={t('پرونده عضو')}
            className="glass"
            style={{
              flex: '999 1 420px',
              minWidth: '0',
              borderRadius: '22px',
              padding: 'clamp(16px, 2vw, 28px)',
              boxSizing: 'border-box',
            }}
          >
            <h2 style={{ margin: '0', fontSize: '26px', lineHeight: '1.5', fontWeight: '800' }}>{t(v.cur.name)}</h2>
            <p style={{ margin: '0 0 12px', color: 'var(--ink-2)' }}>{t(v.cur.line)}</p>
            {v.facts.map((k, index) => (
              <div
                key={k.id ?? index}
                style={{ display: 'flex', gap: '12px', padding: '10px 0', borderTop: '1px solid var(--paper-line)' }}
              >
                <span style={{ flex: '1', color: 'var(--ink-2)' }}>{t(k.a)}</span>
                <strong>{t(k.b)}</strong>
              </div>
            ))}
            {v.isStaff && (
              <>
                <h3 style={{ margin: '14px 0 4px', fontSize: '18px', fontWeight: '700' }}>{t('دسترسی‌ها')}</h3>
                {v.rights.map((w, index) => (
                  <button
                    key={w.id ?? index}
                    role="switch"
                    aria-checked={w.on}
                    onClick={w.flip}
                    style={{
                      width: '100%',
                      minHeight: '54px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '8px 0',
                      border: '0',
                      borderTop: `1px solid ${w.line}`,
                      background: 'transparent',
                      color: 'inherit',
                      fontSize: '15px',
                      textAlign: 'start',
                    }}
                    type="button"
                  >
                    <span style={{ flex: '1' }}>{t(w.text)}</span>
                    <span
                      style={{
                        flex: 'none',
                        width: '50px',
                        height: '28px',
                        borderRadius: '14px',
                        background: w.bg,
                        display: 'flex',
                        justifyContent: w.side,
                        padding: '3px',
                        boxSizing: 'border-box',
                      }}
                    >
                      <span style={{ width: '22px', height: '22px', borderRadius: '11px', background: w.knob }} />
                    </span>
                  </button>
                ))}
                <p style={{ margin: '8px 0 0', fontSize: '14px', color: 'var(--ink-2)' }}>
                  {t('با خاموش کردن هر دسترسی، نشست‌های باز این نفر هم همان لحظه محدود می‌شود. تاریخچه و بازیابی فقط برای مدیر اصلی است.')}
                </p>
              </>
            )}
            <label style={{ display: 'block', marginTop: '16px' }}>
              <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink-2)', marginBottom: '4px' }}>
                {t('یادداشت داخلی، فقط مدیران می‌بینند')}
              </span>
              <textarea
                id="memo"
                rows="2"
                value={field(v.memo)}
                onChange={v.onMemo}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  minHeight: '48px',
                  border: '1.500px solid var(--paper-edge)',
                  borderRadius: '12px',
                  background: 'var(--paper-field)',
                  color: 'var(--ink)',
                  fontSize: '16px',
                  lineHeight: '1.6',
                  padding: '10px 14px',
                  resize: 'vertical',
                }}
              />
            </label>
            <div style={{ marginTop: '14px' }}>
              {v.canBlock && (
                <button
                  onClick={v.askBlock}
                  style={{
                    minHeight: '48px',
                    padding: '0 20px',
                    border: '1.500px solid var(--danger-2)',
                    borderRadius: '26px',
                    background: 'transparent',
                    color: 'var(--danger)',
                    fontSize: '15px',
                    fontWeight: '600',
                  }}
                  type="button"
                >
                  {t('مسدود کردن')}
                </button>
              )}
              {v.sure && (
                <>
                  <p style={{ margin: '0 0 10px', fontWeight: '700' }}>{t(v.warn)}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <button
                      onClick={v.block}
                      style={{
                        minHeight: '50px',
                        padding: '0 22px',
                        border: '0',
                        borderRadius: '26px',
                        background: 'var(--danger-2)',
                        color: '#ffffff',
                        fontSize: '15px',
                        fontWeight: '700',
                      }}
                      type="button"
                    >
                      {t('بله، مسدود کن')}
                    </button>
                    <button
                      onClick={v.cancel}
                      style={{
                        minHeight: '50px',
                        padding: '0 20px',
                        border: '1.500px solid var(--paper-edge)',
                        borderRadius: '26px',
                        background: 'transparent',
                        color: 'var(--ink)',
                        fontSize: '15px',
                        fontWeight: '600',
                      }}
                      type="button"
                    >
                      {t('نه')}
                    </button>
                  </div>
                </>
              )}
              {v.blocked && (
                <>
                  <p role="status" style={{ margin: '0 0 10px', fontWeight: '700', color: 'var(--danger)' }}>
                    {t('این حساب مسدود است.')}
                  </p>
                  <button
                    onClick={v.unblock}
                    style={{
                      minHeight: '50px',
                      padding: '0 20px',
                      border: '1.500px solid var(--paper-edge)',
                      borderRadius: '26px',
                      background: 'transparent',
                      color: 'var(--ink)',
                      fontSize: '15px',
                      fontWeight: '600',
                    }}
                    type="button"
                  >
                    {t('باز کردن حساب')}
                  </button>
                </>
              )}
            </div>
          </section>
        )}
      </Split>
    </Shell>
  );
}

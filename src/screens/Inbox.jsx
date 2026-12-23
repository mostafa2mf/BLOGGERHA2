import { Shell, Split, useScreen, Pic } from '../lib/app.jsx';
import * as model from './Inbox.logic.js';

export default function Inbox() {
  const { v, t, field } = useScreen(model);
  return (
    <Shell id="Inbox" sub={t('پیام‌های پشتیبانی')} title={t(v.title)}>
      <Split back="همه گفتگوها">
        <section
          aria-label={t('گفتگوها')}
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
        </section>
        <section aria-label={t('گفتگوی باز')} style={{ flex: '999 1 420px', minWidth: '0' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '10px',
              paddingBottom: '14px',
              borderBottom: '1px solid var(--line)',
            }}
          >
            <div style={{ flex: '1 1 170px' }}>
              <h2 style={{ margin: '0', fontSize: '20px', lineHeight: '1.5', fontWeight: '800' }}>{t(v.cur.name)}</h2>
              <div style={{ fontSize: '14px', color: 'var(--muted)' }}>{t(v.owner)}</div>
            </div>
            {v.free && (
              <button
                onClick={v.take}
                style={{
                  minHeight: '46px',
                  padding: '0 18px',
                  border: '1px solid var(--edge)',
                  borderRadius: '26px',
                  background: 'transparent',
                  color: 'var(--text)',
                  fontSize: '15px',
                  fontWeight: '600',
                }}
                type="button"
              >
                {t('به من بسپار')}
              </button>
            )}
            <button
              onClick={v.close}
              style={{
                minHeight: '46px',
                padding: '0 18px',
                border: '1px solid var(--edge)',
                borderRadius: '26px',
                background: 'transparent',
                color: 'var(--text)',
                fontSize: '15px',
                fontWeight: '600',
              }}
              type="button"
            >
              {t(v.closeText)}
            </button>
          </div>
          <div
            role="log"
            aria-label={t('پیام‌ها')}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              minHeight: '260px',
              justifyContent: 'flex-end',
              paddingTop: '16px',
            }}
          >
            {v.msgs.map((m, index) => (
              <div key={m.id ?? index} style={{ display: 'flex', justifyContent: m.side }}>
                <div
                  style={{
                    maxWidth: '82%',
                    background: m.bg,
                    color: m.fg,
                    borderRadius: '18px',
                    padding: '10px 14px',
                    whiteSpace: 'pre-line',
                  }}
                >
                  {m.pic && (
                    <Pic
                      src={m.src}
                      alt={t('عکس پیوست')}
                      style={{
                        width: '200px',
                        maxWidth: '100%',
                        height: '130px',
                        objectFit: 'cover',
                        borderRadius: '10px',
                        display: 'block',
                      }}
                    />
                  )}
                  {t(m.text)}
                  <div style={{ fontSize: '13px', color: m.tc }}>{t(m.time)}</div>
                </div>
              </div>
            ))}
          </div>
          {v.isOpen && (
            <>
              <div style={{ marginTop: '16px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {v.quick.map((opt, index) => (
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
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', marginTop: '16px' }}>
                <button
                  onClick={v.attach}
                  aria-label={t('پیوست عکس')}
                  style={{
                    flex: 'none',
                    width: '50px',
                    height: '50px',
                    border: '1px solid var(--edge)',
                    borderRadius: '14px',
                    background: 'transparent',
                    color: 'var(--text)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                  type="button"
                >
                  <svg
                    width="24"
                    height="24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <use href="#cam" />
                  </svg>
                </button>
                <label style={{ flex: '1', minWidth: '0' }}>
                  <span style={{ display: 'block', fontSize: '14px', color: 'var(--muted)', marginBottom: '4px' }}>{t('پیام')}</span>
                  <textarea
                    id="draft"
                    rows="1"
                    value={field(v.draft)}
                    onChange={v.onDraft}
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
                      height: '50px',
                      minHeight: '50px',
                      display: 'block',
                      resize: 'vertical',
                    }}
                  />
                </label>
                <button
                  onClick={v.send}
                  disabled={v.noDraft}
                  style={{
                    flex: 'none',
                    height: '50px',
                    padding: '0 18px',
                    border: '0',
                    borderRadius: '26px',
                    background: v.sendBg,
                    color: v.sendFg,
                    fontSize: '15px',
                    fontWeight: '700',
                  }}
                  type="button"
                >
                  {t('ارسال')}
                </button>
              </div>
            </>
          )}
        </section>
      </Split>
    </Shell>
  );
}

import { Shell, useScreen, useSignOut } from '../lib/app.jsx';
import * as model from './History.logic.js';

export default function History() {
  const { v, t } = useScreen(model);
  const signOut = useSignOut();
  return (
    <Shell id="History" sub={t('فقط مدیر اصلی')} title={t('تاریخچه و بازیابی')}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '28px 36px', alignItems: 'flex-start' }}>
        <section style={{ flex: '999 1 420px', minWidth: '0' }}>
          <div style={{ marginBottom: '12px' }}>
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
          {v.log.map((g, index) => (
            <div key={g.id ?? index} style={{ display: 'flex', gap: '14px', padding: '12px 0', borderTop: '1px solid var(--line)' }}>
              <span style={{ flex: '1', minWidth: '0' }}>
                <strong>{t(g.what)}</strong>
                <span style={{ display: 'block', fontSize: '14px', color: 'var(--muted)' }}>{t(g.who)}</span>
              </span>
              <span style={{ fontSize: '14px', color: 'var(--muted)' }}>{t(g.time)}</span>
            </div>
          ))}
        </section>
        <div style={{ flex: '1 1 340px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '28px' }}>
          <section
            className="glass"
            style={{
              borderRadius: '22px',
              padding: 'clamp(16px, 2vw, 28px)',
              boxSizing: 'border-box',
            }}
          >
            <h2 style={{ margin: '0', fontSize: '20px', lineHeight: '1.5', fontWeight: '800' }}>{t('سطل بازیابی')}</h2>
            <p style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--ink-2)' }}>
              {t('بازگرداندن، دعوت‌های لغوشده را دوباره فعال نمی‌کند.')}
            </p>
            {v.trash.map((g, index) => (
              <div
                key={g.id ?? index}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 0', borderTop: '1px solid var(--paper-line)' }}
              >
                <span style={{ flex: '1', minWidth: '0' }}>
                  <strong>{t(g.name)}</strong>
                  <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink-2)' }}>{t(g.line)}</span>
                </span>
                <button
                  onClick={g.flip}
                  style={{
                    minHeight: '46px',
                    padding: '0 16px',
                    border: '1.500px solid var(--acc)',
                    borderRadius: '26px',
                    background: g.bg,
                    color: g.fg,
                    fontSize: '14px',
                    fontWeight: '700',
                  }}
                  type="button"
                >
                  {t(g.label)}
                </button>
              </div>
            ))}
          </section>
          <section>
            <h2 style={{ margin: '0', fontSize: '20px', lineHeight: '1.5', fontWeight: '800' }}>{t('امنیت مدیر')}</h2>
            {v.safe.map((w, index) => (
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
            <button type="button" className="ghost" style={{ marginTop: '12px' }} onClick={signOut}>
              {t('خروج از حساب')}
            </button>
          </section>
        </div>
      </div>
    </Shell>
  );
}

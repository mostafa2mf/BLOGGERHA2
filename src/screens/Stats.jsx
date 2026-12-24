import { Shell, art, useScreen } from '../lib/app.jsx';
import Export from '../parts/Export.jsx';
import * as model from './Stats.logic.js';

export default function Stats() {
  const { v, t } = useScreen(model);
  return (
    <Shell id="Stats" sub={t('آمار پلتفرم')} title={t(v.title)}>
      <div style={{ marginBottom: '26px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {v.range.map((opt, index) => (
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
      <Export name="stats" sheets={v.sheets} />
      <section>
        <h2 style={{ margin: '0', fontSize: '20px', lineHeight: '1.5', fontWeight: '800' }}>{t('از درخواست تا ریویو')}</h2>
        <p style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--muted)' }}>{t(v.loss)}</p>
        {v.funnel.map((b, index) => (
          <div
            key={b.id ?? index}
            title={t(b.tip)}
            style={{ display: 'grid', gridTemplateColumns: '116px minmax(0, 1fr)', gap: '12px', alignItems: 'center', padding: '7px 0' }}
          >
            <span>{t(b.text)}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ height: '18px', width: b.w, background: 'var(--gold-2)', borderRadius: '3px' }} />
              <strong>{t(b.n)}</strong>
            </span>
          </div>
        ))}
      </section>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '28px 36px', alignItems: 'flex-start', marginTop: '34px' }}>
        <section style={{ flex: '1 1 380px', minWidth: '0' }}>
          <h2 style={{ margin: '0', fontSize: '20px', lineHeight: '1.5', fontWeight: '800' }}>{t('عضو تازه')}</h2>
          <p style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--muted)' }}>{t(v.joinSum)}</p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${v.joinCols}, minmax(0, 1fr))`,
              gap: '6px',
              textAlign: 'center',
              fontSize: '14px',
            }}
          >
            {v.joins.map((d, index) => (
              <div key={d.id ?? index} title={t(d.tip)}>
                <div style={{ height: '150px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: '4px' }}>
                  <strong>{t(d.n)}</strong>
                  <div
                    style={{
                      height: d.h,
                      width: '100%',
                      maxWidth: '44px',
                      margin: '0 auto',
                      borderRadius: '4px 4px 0 0',
                      background: 'var(--gold-2)',
                    }}
                  />
                </div>
                <div style={{ marginTop: '6px', color: 'var(--text-2)' }}>{t(d.day)}</div>
              </div>
            ))}
          </div>
        </section>
        <section style={{ flex: '1 1 380px', minWidth: '0' }}>
          <h2 style={{ margin: '0', fontSize: '20px', lineHeight: '1.5', fontWeight: '800' }}>{t('سرعت تیم')}</h2>
          <p style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--muted)' }}>{t('میانه زمان در همین بازه')}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
            <div style={{ flex: '1 1 140px', minWidth: '0' }}>
              <div style={{ fontSize: '38px', lineHeight: '1.3', fontWeight: '800' }}>{t(v.fast)}</div>
              <div style={{ fontSize: '14px', color: 'var(--muted)' }}>{t('تا تصمیم درباره پرونده')}</div>
              <div style={{ fontSize: '14px', color: 'var(--sage)' }}>{t(v.fastWas)}</div>
            </div>
            <div style={{ flex: '1 1 140px', minWidth: '0' }}>
              <div style={{ fontSize: '38px', lineHeight: '1.3', fontWeight: '800' }}>{t(v.reply)}</div>
              <div style={{ fontSize: '14px', color: 'var(--muted)' }}>{t('تا اولین پاسخ پشتیبانی')}</div>
              <div style={{ fontSize: '14px', color: 'var(--sage)' }}>{t(v.replyWas)}</div>
            </div>
            <div style={{ flex: '1 1 140px', minWidth: '0' }}>
              <div style={{ fontSize: '38px', lineHeight: '1.3', fontWeight: '800' }}>{t(v.back)}</div>
              <div style={{ fontSize: '14px', color: 'var(--muted)' }}>{t('پرونده برگشتی برای اصلاح')}</div>
              <div style={{ fontSize: '14px', color: 'var(--sage)' }}>{t(v.backWas)}</div>
            </div>
          </div>
        </section>
      </div>
    </Shell>
  );
}

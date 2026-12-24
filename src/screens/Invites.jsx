import { Shell, Split, useScreen, Pic } from '../lib/app.jsx';
import AddToCalendar from '../parts/Calendar.jsx';
import { VISIT, usePass } from './visit.jsx';
import * as model from './Invites.logic.js';

export default function Invites() {
  const { v, t, field } = useScreen(model);
  const pass = usePass();
  return (
    <Shell id="Invites" sub={t('دعوت‌ها و همکاری‌ها')} title={t(v.title)}>
      <Split back="همه دعوت‌ها">
        <section
          aria-label={t('فهرست همکاری‌ها')}
          style={{ flex: '1 1 320px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '4px' }}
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
              <Pic src={q.img} alt="" style={{ flex: 'none', width: '60px', height: '60px', objectFit: 'cover', borderRadius: '12px' }} />
              <span style={{ flex: '1', minWidth: '0' }}>
                <span style={{ display: 'block', fontSize: '16px', fontWeight: '700' }}>{t(q.name)}</span>
                <span style={{ display: 'block', fontSize: '14px', color: 'var(--text-3)' }}>{t(q.line)}</span>
              </span>
              <span style={{ fontSize: '14px', fontWeight: '600', color: q.tagColor }}>{t(q.tag)}</span>
            </button>
          ))}
        </section>
        <section
          aria-label={t('جزئیات همکاری')}
          className="glass"
          style={{
            flex: '999 1 440px',
            minWidth: '0',
            borderRadius: '22px',
            padding: 'clamp(16px, 2vw, 28px)',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px' }}>
            <Pic
              src={v.cur.img}
              alt=""
              style={{ flex: '1 1 220px', minWidth: '0', width: '100%', height: '180px', objectFit: 'cover', borderRadius: '12px' }}
            />
            <div style={{ flex: '1 1 230px', minWidth: '0' }}>
              <h2 style={{ margin: '0', fontSize: '24px', lineHeight: '1.5', fontWeight: '800' }}>{t(v.cur.name)}</h2>
              <p style={{ margin: '0', color: 'var(--ink-2)' }}>{t(v.cur.when)}</p>
              <p style={{ margin: '0', color: 'var(--ink-2)' }}>{t(v.cur.where)}</p>
              <p style={{ margin: '8px 0 0' }}>{t(v.cur.deal)}</p>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '6px', margin: '20px 0' }}>
            {v.steps.map((p, index) => (
              <div key={p.id ?? index}>
                <div style={{ height: '8px', borderRadius: '4px', background: p.bg }} />
                <div style={{ marginTop: '6px', fontSize: '13px', fontWeight: p.w, color: p.c }}>{t(p.text)}</div>
              </div>
            ))}
          </div>
          {v.isConfirm && (
            <>
              <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: '700' }}>{t('ساعت از ۱۷ به ۱۸:۳۰ تغییر کرده')}</h3>
              <p style={{ margin: '0 0 14px', color: 'var(--ink-2)' }}>{t('اگر نمی‌رسی همین حالا بگو تا جایت به بلاگر دیگری برسد.')}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <button
                  onClick={v.yes}
                  style={{
                    minHeight: '50px',
                    padding: '0 24px',
                    border: '1.500px solid var(--acc)',
                    borderRadius: '26px',
                    background: 'var(--acc)',
                    color: 'var(--acc-ink)',
                    fontSize: '16px',
                    fontWeight: '700',
                    flex: '2 1 150px',
                  }}
                  type="button"
                >
                  {t('بله، می‌آیم')}
                </button>
                <button
                  onClick={v.no}
                  style={{
                    minHeight: '50px',
                    padding: '0 20px',
                    border: '1.500px solid var(--paper-edge)',
                    borderRadius: '26px',
                    background: 'transparent',
                    color: 'var(--ink)',
                    fontSize: '15px',
                    fontWeight: '600',
                    flex: '1 1 110px',
                  }}
                  type="button"
                >
                  {t('نمی‌رسم')}
                </button>
              </div>
            </>
          )}
          {v.isReady && (
            <>
              <p role="status" style={{ margin: '0', fontSize: '16px', fontWeight: '700', color: 'var(--ok-ink)' }}>
                {t('حضورت تأیید شد.')}
              </p>
              <p style={{ margin: '4px 0 14px', color: 'var(--ink-2)' }}>
                {t('روز قرار، مجموعه حضورت را ثبت می‌کند و بعد ارسال ریویو باز می‌شود.')}
              </p>
              <div className="ways" style={{ marginBottom: '10px' }}>
                {pass.button}
                <AddToCalendar {...VISIT} />
              </div>
              <button
                onClick={v.back}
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
                {t('تغییر پاسخ')}
              </button>
            </>
          )}
          {v.isGone && (
            <>
              <p role="status" style={{ margin: '0', fontSize: '16px', fontWeight: '700', color: 'var(--danger)' }}>
                {t('این همکاری لغو شد.')}
              </p>
              <p style={{ margin: '4px 0 14px', color: 'var(--ink-2)' }}>{t('جای تو آزاد شد و به مجموعه خبر دادیم.')}</p>
              <button
                onClick={v.back}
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
                {t('برگرداندن')}
              </button>
            </>
          )}
          {v.isSent && (
            <>
              <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: '700' }}>{t('منتظر پاسخ مجموعه')}</h3>
              <p style={{ margin: '0 0 14px', color: 'var(--ink-2)' }}>{t('تا وقتی پذیرفته نشده، می‌توانی درخواستت را پس بگیری.')}</p>
              <button
                onClick={v.no}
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
                {t('پس گرفتن درخواست')}
              </button>
            </>
          )}
          {v.isReview && (
            <>
              <h3 style={{ margin: '0', fontSize: '18px', fontWeight: '700' }}>{t(v.photoTitle)}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '8px', margin: '10px 0 14px' }}>
                {v.photos.map((f, index) => (
                  <button
                    key={f.id ?? index}
                    onClick={f.flip}
                    aria-label={t(f.aria)}
                    style={{
                      height: '88px',
                      border: f.line,
                      borderRadius: '12px',
                      background: f.bg,
                      color: 'var(--ink-2)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                    type="button"
                  >
                    <svg
                      width="26"
                      height="26"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      aria-hidden="true"
                      opacity={f.icon}
                    >
                      <use href="#cam" />
                    </svg>
                  </button>
                ))}
              </div>
              <label style={{ display: 'block' }}>
                <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink-2)', marginBottom: '4px' }}>
                  {t('تجربه‌ات را بنویس')}
                </span>
                <textarea
                  id="note"
                  rows="3"
                  value={field(v.note)}
                  onChange={v.onNote}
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
              <label style={{ display: 'block', marginTop: '10px' }}>
                <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink-2)', marginBottom: '4px' }}>{t('لینک پست')}</span>
                <input
                  id="link"
                  type="url"
                  dir="ltr"
                  value={field(v.link)}
                  onChange={v.onLink}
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
                  }}
                />
              </label>
              <p style={{ margin: '10px 0', fontSize: '14px', color: 'var(--ink-2)' }}>{t(v.missing)}</p>
              <button
                onClick={v.send}
                disabled={v.notReady}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  border: '0',
                  borderRadius: '14px',
                  background: v.sendBg,
                  color: v.sendFg,
                  fontSize: '16px',
                  fontWeight: '700',
                }}
                type="button"
              >
                {t('ارسال ریویو')}
              </button>
            </>
          )}
          {v.isPending && (
            <>
              <p role="status" style={{ margin: '0', fontSize: '16px', fontWeight: '700', color: 'var(--ok-ink)' }}>
                {t('ریویو رسید و در صف بررسی مدیر است.')}
              </p>
              <p style={{ margin: '4px 0 14px', color: 'var(--ink-2)' }}>{t('اگر اصلاحی لازم باشد، همین‌جا دلیلش را می‌بینی.')}</p>
              <button
                onClick={v.back}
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
                {t('پس گرفتن و ویرایش')}
              </button>
            </>
          )}
          {v.isDone && (
            <>
              <p style={{ margin: '0', fontSize: '16px', fontWeight: '700', color: 'var(--ok-ink)' }}>
                {t('ریویو تأیید شد و همکاری کامل است.')}
              </p>
              <p style={{ margin: '4px 0 0', color: 'var(--ink-2)' }}>{t('مجموعه به تو امتیاز ۵ از ۵ داد.')}</p>
            </>
          )}
        </section>
      </Split>
      {pass.sheet}
    </Shell>
  );
}

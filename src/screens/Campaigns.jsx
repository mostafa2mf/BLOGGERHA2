import { useState } from 'react';
import { Icon, Link, Shell, Split, useApp, useScreen, Pic } from '../lib/app.jsx';
import Scan from '../parts/Scan.jsx';
import * as model from './Campaigns.logic.js';

export default function Campaigns() {
  const { v, t } = useScreen(model);
  const { go } = useApp();
  const [door, setDoor] = useState(false);
  const scan = (
    <button type="button" className="cta quiet wide-cta" onClick={() => setDoor(true)}>
      <Icon name="qr" />
      {t('اسکن کارت ورود')}
    </button>
  );
  return (
    <Shell id="Campaigns" sub={t('همه کمپین‌ها')} title={t(v.title)}>
      <Split back="همه کمپین‌ها">
        <section
          aria-label={t('فهرست کمپین‌ها')}
          style={{ flex: '1 1 340px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '4px' }}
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
          <Link
            to="/business/campaigns/new"
            style={{
              minHeight: '50px',
              padding: '0 24px',
              border: '0',
              borderRadius: '26px',
              background: 'var(--acc)',
              color: 'var(--acc-ink)',
              fontSize: '16px',
              fontWeight: '700',
              display: 'grid',
              placeItems: 'center',
              marginTop: '14px',
            }}
          >
            {t('ساخت کمپین')}
          </Link>
        </section>
        <section
          aria-label={t('جزئیات کمپین')}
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
          <p style={{ margin: '0 0 16px', color: 'var(--ink-2)' }}>{t(v.cur.line)}</p>
          {v.isCheck && (
            <>
              <h3 style={{ margin: '0 0 6px', fontSize: '18px', fontWeight: '700' }}>{t('چه کسانی آمدند؟')}</h3>
              {scan}
              {v.guests.map((g, index) => (
                <div
                  key={g.id ?? index}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 0',
                    borderTop: '1px solid var(--paper-line)',
                  }}
                >
                  <span style={{ flex: '1 1 110px', fontWeight: '700' }}>{t(g.name)}</span>
                  <button
                    onClick={g.came}
                    aria-pressed={g.isIn}
                    style={{
                      height: '44px',
                      padding: '0 18px',
                      border: '1.500px solid var(--paper-edge)',
                      borderRadius: '22px',
                      background: g.inBg,
                      color: g.inFg,
                      fontSize: '14px',
                      fontWeight: '700',
                    }}
                    type="button"
                  >
                    {t('آمد')}
                  </button>
                  <button
                    onClick={g.missed}
                    aria-pressed={g.isOut}
                    style={{
                      height: '44px',
                      padding: '0 16px',
                      border: '1.500px solid var(--paper-edge)',
                      borderRadius: '22px',
                      background: g.outBg,
                      color: g.outFg,
                      fontSize: '14px',
                      fontWeight: '700',
                    }}
                    type="button"
                  >
                    {t('نیامد')}
                  </button>
                </div>
              ))}
              <button
                onClick={v.finish}
                disabled={v.notAll}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  marginTop: '12px',
                  border: '0',
                  borderRadius: '14px',
                  background: v.finBg,
                  color: v.finFg,
                  fontSize: '16px',
                  fontWeight: '700',
                }}
                type="button"
              >
                {t(v.finText)}
              </button>
            </>
          )}
          {v.isChecked && (
            <>
              <p role="status" style={{ margin: '0', fontSize: '16px', fontWeight: '700', color: 'var(--ok-ink)' }}>
                {t(v.checkedText)}
              </p>
              <p style={{ margin: '4px 0 14px', color: 'var(--ink-2)' }}>{t('ارسال ریویو برای کسانی که آمدند باز شد.')}</p>
              <button
                onClick={v.reopen}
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
                {t('اصلاح حضور')}
              </button>
            </>
          )}
          {v.isReady && (
            <>
              <h3 style={{ margin: '0 0 6px', fontSize: '18px', fontWeight: '700' }}>{t('مهمان‌های فردا')}</h3>
              {scan}
              {v.coming.map((g, index) => (
                <div
                  key={g.id ?? index}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 0',
                    borderTop: '1px solid var(--paper-line)',
                  }}
                >
                  <span style={{ flex: '1 1 110px', fontWeight: '700' }}>{t(g.name)}</span>
                  <span style={{ fontSize: '14px', fontWeight: '700', color: g.c }}>{t(g.state)}</span>
                </div>
              ))}
              <p style={{ margin: '12px 0 0', color: 'var(--ink-2)' }}>
                {t('ثبت حضور فردا ساعت ۱۸:۳۰ باز می‌شود. در این پیش‌نمایش از همین حالا کار می‌کند.')}
              </p>
            </>
          )}
          {v.isOpen && (
            <>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span style={{ fontSize: '56px', lineHeight: '1.1', fontWeight: '800' }}>{t(v.taken)}</span>
                <span style={{ color: 'var(--ink-2)' }}>{t('از ۸ صندلی پر شده.')}</span>
              </div>
              <Link
                to="/business"
                style={{
                  minHeight: '50px',
                  padding: '0 24px',
                  border: '1.500px solid var(--acc)',
                  borderRadius: '26px',
                  background: 'var(--acc)',
                  color: 'var(--acc-ink)',
                  fontSize: '16px',
                  fontWeight: '700',
                  display: 'grid',
                  placeItems: 'center',
                  marginTop: '16px',
                }}
              >
                {t('انتخاب مهمان‌ها')}
              </Link>
            </>
          )}
          {v.isWait && <p style={{ margin: '0', fontWeight: '700' }}>{t('در صف تأیید مدیر است. نتیجه را همین‌جا می‌بینید.')}</p>}
          {v.isLive && (
            <p style={{ margin: '0', fontWeight: '700', color: 'var(--ok-ink)' }}>
              {t('مدیر تأیید کرد. بلاگرهای واجد شرایط حالا این کمپین را می‌بینند.')}
            </p>
          )}
          {v.isBack && (
            <p style={{ margin: '0', fontWeight: '700', color: 'var(--danger)' }}>
              {t('مدیر این کمپین را برگرداند. جزئیات را در پشتیبانی بپرسید.')}
            </p>
          )}
          {v.isFix && (
            <>
              <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: '700', color: 'var(--danger)' }}>
                {t('شرایط انتشار محتوا خالی است')}
              </h3>
              <p style={{ margin: '0 0 16px', color: 'var(--ink-2)' }}>
                {t('مدیر خواسته تعداد پست و استوری را بنویسید. بعد از اصلاح، کمپین دوباره به صف تأیید می‌رود.')}
              </p>
              <Link
                to="/business/campaigns/new"
                style={{
                  minHeight: '50px',
                  padding: '0 24px',
                  border: '1.500px solid var(--acc)',
                  borderRadius: '26px',
                  background: 'var(--acc)',
                  color: 'var(--acc-ink)',
                  fontSize: '16px',
                  fontWeight: '700',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {t('کامل کردن کمپین')}
              </Link>
            </>
          )}
          {v.isReport && (
            <>
              <h3 style={{ margin: '0 0 10px', fontSize: '18px', fontWeight: '700' }}>{t('از ۲۱ درخواست، ۷ ریویو گرفتید')}</h3>
              {v.funnel.map((b, index) => (
                <div
                  key={b.id ?? index}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '92px minmax(0, 1fr)',
                    gap: '10px',
                    alignItems: 'center',
                    padding: '6px 0',
                  }}
                >
                  <span>{t(b.text)}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ height: '20px', width: b.w, background: 'var(--gold-2)', borderRadius: '3px' }} />
                    <strong>{t(b.n)}</strong>
                  </span>
                </div>
              ))}
            </>
          )}
          {v.again && (
            <div className="again">
              <button
                type="button"
                className="cta quiet wide-cta"
                disabled={v.waiting}
                onClick={() => {
                  go('/business/campaigns/new');
                  v.copy();
                }}
              >
                {t('ساخت دوباره از روی این')}
              </button>
              {v.waiting && <p className="muted">{t('یک کمپین تازه پیش مدیر است. بعد از نتیجه آن، دوباره می‌سازید.')}</p>}
            </div>
          )}
        </section>
      </Split>
      {door && <Scan campaign={v.cur.id} guests={v.door} here={v.here} onGuest={v.letIn} onClose={() => setDoor(false)} />}
    </Shell>
  );
}

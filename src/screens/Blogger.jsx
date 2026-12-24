import { useState } from 'react';
import { Icon, Link, Shell, art, useApp, useSpace, Pic } from '../lib/app.jsx';
import { OFFERS } from '../data/offers.js';
import { OfferCard, OfferSheet, useOffers } from '../parts/Offer.jsx';
import AddToCalendar from '../parts/Calendar.jsx';
import Start from '../parts/Start.jsx';
import { VISIT, usePass } from './visit.jsx';
import { reviewSlots } from './Invites.logic.js';

export default function Blogger() {
  const { t, lang, say } = useApp();
  const [s, set] = useSpace('blogger', { stage: {}, photos: [true, true, false, false] });
  const { asked, kept, ask, keep, match } = useOffers();
  const [open, setOpen] = useState(null);
  const answer = s.stage[1];
  const reply = (x) => {
    const before = s.stage;
    set({ stage: { ...before, 1: x } });
    if (x) say(x === 'ready' ? 'حضورت تأیید شد.' : 'انصرافت ثبت شد.', () => set({ stage: before }));
  };
  const review = reviewSlots(s);
  const pass = usePass();
  const offers = OFFERS.filter((o) => !asked[o.id] && !o.opens)
    .sort((a, b) => match(b).score - match(a).score)
    .slice(0, 3);
  const title = answer === 'gone' ? 'فردا قراری نداری' : answer ? 'فردا عصر مهمان باغ انار هستی' : 'ساعت قرار فردا عوض شده';
  return (
    <Shell id="Blogger" sub={t('سلام نیلوفر، امروز چهارشنبه ۲ دی')} title={t(title)}>
      <Start role="blogger" />
      <div className="home">
        <section className={answer === 'gone' ? 'visit off' : 'visit'} aria-label={t('قرار بعدی')}>
          <Pic src={art.cafe} alt="" />
          <div className="visit-body">
            <div className="date">
              <b>{lang === 'fa' ? '۳' : '24'}</b>
              <span>{t('دی')}</span>
            </div>
            <div>
              <h2>{t('تجربه منوی زمستانی')}</h2>
              <p>{t('کافه باغ انار، تهران، خیابان ایرانشهر')}</p>
              <p>{t('میز برای دو نفر، در برابر یک پست و سه استوری')}</p>
            </div>
            <p className="change">
              <s>{t('۱۷:۰۰')}</s>
              <strong>{t('۱۸:۳۰')}</strong>
              <span>{t('پنجشنبه ۳ دی')}</span>
            </p>
            {!answer && (
              <div className="ways">
                <button type="button" className="cta dark" onClick={() => reply('ready')}>
                  {t('بله، می‌آیم')}
                </button>
                <button type="button" className="cta quiet" onClick={() => reply('gone')}>
                  {t('نمی‌رسم')}
                </button>
              </div>
            )}
            {answer && (
              <div className="ways">
                <p className="done">{t(answer === 'gone' ? 'جای تو به بلاگر دیگری رسید.' : 'حضورت تأیید شد. فردا می‌بینیمت.')}</p>
                {answer !== 'gone' && pass.button}
                {answer !== 'gone' && <AddToCalendar {...VISIT} />}
                <button type="button" className="cta quiet" onClick={() => reply(undefined)}>
                  {t('تغییر پاسخ')}
                </button>
              </div>
            )}
          </div>
        </section>

        <div className="side">
          {review.reviewOpen ? (
            <section>
              <h2>{t(review.reviewTitle)}</h2>
              <p className="muted">{t('هتل ساحل، تا شنبه ۵ دی')}</p>
              <div className="slots">
                {review.slots.map((x) => (
                  <Link
                    key={x.aria}
                    to="/blogger/invites"
                    aria-label={t(x.aria)}
                    className={x.on ? 'on' : undefined}
                    style={x.on ? { background: x.bg } : undefined}
                  >
                    {!x.on && <Icon name="cam" size={26} />}
                  </Link>
                ))}
              </div>
            </section>
          ) : (
            <section>
              <h2>{t('ریویوی هتل ساحل رسید')}</h2>
              <p className="muted">{t('نتیجه بررسی را در دعوت‌ها می‌بینی.')}</p>
            </section>
          )}
          <section>
            <h2>{t('پشتیبانی جواب داد')}</h2>
            <p>{t('آمار فالوور جدیدت ثبت شد و از امروز فرصت‌های بیشتری می‌بینی.')}</p>
            <Link to="/blogger/messages" className="inline">
              {t('باز کردن گفتگو')}
            </Link>
          </section>
        </div>
      </div>

      <section className="more">
        <div className="more-head">
          <h2>{t('تازه برای تو')}</h2>
          <Link to="/blogger/explore" className="inline">
            {t('همه فرصت‌ها')}
          </Link>
        </div>
        <div className="offers">
          {offers.map((o) => (
            <OfferCard key={o.id} offer={o} match={match(o)} kept={!!kept[o.id]} onKeep={() => keep(o)} onOpen={() => setOpen(o)} />
          ))}
        </div>
      </section>
      {pass.sheet}
      {open && <OfferSheet offer={open} match={match(open)} asked={!!asked[open.id]} onAsk={ask} onClose={() => setOpen(null)} />}
    </Shell>
  );
}

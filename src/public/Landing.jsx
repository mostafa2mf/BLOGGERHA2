import { useEffect, useRef, useState } from 'react';
import { Link, useApp } from '../lib/app.jsx';
import { OFFERS } from '../data/offers.js';
import { OfferCard, OfferSheet } from '../parts/Offer.jsx';
import Stage from '../stage/Stage.jsx';
import Frame from './Frame.jsx';

const SIDE = {
  blogger: {
    tab: 'بلاگرم',
    title: 'جاهای خوب دعوتت می‌کنند',
    text: 'دعوت‌های جور با شهر و فالوورت را ببین، شرایطش را بخوان و درخواست بده. بعد از قرار هم ریویو را همین‌جا بفرست.',
    cta: 'ثبت‌نام بلاگر',
    steps: ['دعوتی را پیدا کن که به تو می‌خورد', 'مجموعه تو را انتخاب می‌کند', 'اگر ساعت عوض شد، خبردار می‌شوی', 'چهار عکس بفرست و تمام'],
  },
  business: {
    tab: 'کسب‌وکار دارم',
    title: 'بلاگر مناسب را سر میزتان بنشانید',
    text: 'بنویسید چه می‌دهید و چه می‌خواهید. از بین درخواست‌ها انتخاب کنید و حضور و ریویو را یک‌جا دنبال کنید.',
    cta: 'ثبت‌نام کسب‌وکار',
    steps: [
      'دعوت را با شرایط روشن بسازید',
      'مهمان‌ها را خودتان انتخاب کنید',
      'ساعت عوض شد؟ همه دوباره تأیید می‌کنند',
      'ریویوها را یک‌جا ببینید',
    ],
  },
};
const FAQ = [
  [
    'چه کسی می‌تواند عضو شود؟',
    'هر بلاگر یا مجموعه‌ای که ایمیلش را تأیید کند و اطلاعاتش با صفحه واقعی‌اش بخواند. تیم ما هر عضو را پیش از فعال شدن بررسی می‌کند.',
  ],
  ['اگر ساعت قرار عوض شود چه می‌شود؟', 'هر دو طرف خبردار می‌شوند و باید دوباره تأیید کنند. اگر نرسی، جایت به نفر بعد می‌رسد.'],
  ['ریویو چه لازم دارد؟', 'چهار عکس، یک متن کوتاه و لینک پست. اگر چیزی کم باشد، با دلیلش برمی‌گردد تا کاملش کنی.'],
  ['عکس‌ها و پیام‌هایم را چه کسی می‌بیند؟', 'فقط طرف‌های همان همکاری و تیم بررسی. پیام‌ها هم بین تو و پشتیبانی می‌ماند.'],
  ['اگر عضویتم رد شود چه؟', 'دلیلش را در صفحه وضعیت عضویت می‌بینی. اگر فقط یک بخش کم باشد، همان را اصلاح می‌کنی و دوباره می‌فرستی.'],
];

const DETAIL = {
  blogger: ['فیلتر شهر، دسته و فالوور', 'جواب در اعلان‌ها', '۱۷:۰۰ → ۱۸:۳۰', 'عکس، متن و لینک پست'],
  business: ['هدیه، زمان و نوع محتوا', 'با دیدن پروفایل و سابقه', '۱۷:۰۰ → ۱۸:۳۰', 'با نتیجه هر کمپین'],
};

export default function Landing() {
  const { t } = useApp();
  const [side, setSide] = useState('blogger');
  const [open, setOpen] = useState(null);
  const x = SIDE[side];
  const words = useRef(null);
  const page = useRef(null);
  useEffect(() => {
    const eye = new IntersectionObserver((list) => list.forEach((e) => e.isIntersecting && e.target.classList.add('seen')), {
      threshold: 0.12,
    });
    page.current.querySelectorAll('section:not(.hero)').forEach((e) => eye.observe(e));
    return () => eye.disconnect();
  }, []);
  return (
    <Frame>
      <div className="landing" ref={page} data-role={side}>
        <Stage side={side} words={words} />
        <section className="hero">
          <div className="words" ref={words}>
            <div className="who" role="group" aria-label={t('برای چه کسی؟')}>
              {Object.keys(SIDE).map((k) => (
                <button key={k} type="button" aria-pressed={side === k} onClick={() => setSide(k)}>
                  {t(SIDE[k].tab)}
                </button>
              ))}
            </div>
            <h1 aria-live="polite">{t(x.title)}</h1>
            <p>{t(x.text)}</p>
            <Link to={'/register/' + side} className="cta">
              {t(x.cta)}
            </Link>
          </div>
        </section>

        <section className="steps">
          <h2>{t('از دعوت تا ریویو، چهار قدم')}</h2>
          <ol className="glass">
            {x.steps.map((s, i) => (
              <li key={i}>
                <i aria-hidden="true">{t('۱۲۳۴'[i])}</i>
                <div>
                  <h3>{t(s)}</h3>
                  <p>{t(DETAIL[side][i])}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="taste">
          <h2>{t('دعوت‌ها این شکلی‌اند')}</h2>
          <p>{t('این‌ها نمونه‌اند. دعوت‌های واقعی را بعد از عضویت می‌بینی.')}</p>
          <div className="offers row">
            {OFFERS.slice(1, 4).map((o) => (
              <OfferCard key={o.id} offer={o} onOpen={() => setOpen(o)} />
            ))}
          </div>
        </section>

        <section className="faq">
          <h2>{t('پیش از عضویت')}</h2>
          <div className="glass">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{t(q)}</summary>
                <p>{t(a)}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="last">
          <h2>{t(side === 'blogger' ? 'صفحه‌ات آماده دعوت است؟' : 'میزتان جای خالی دارد؟')}</h2>
          <Link to={'/register/' + side} className="cta">
            {t(x.cta)}
          </Link>
        </section>
      </div>
      {open && (
        <OfferSheet offer={open} onClose={() => setOpen(null)}>
          <Link to="/register/blogger" className="cta dark">
            {t('برای درخواست، عضو شو')}
          </Link>
        </OfferSheet>
      )}
    </Frame>
  );
}

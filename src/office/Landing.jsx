import { useEffect, useRef } from 'react';
import { Icon, Link, useApp } from '../lib/app.jsx';
import Stage from '../stage/Stage.jsx';
import OfficeFrame from './Frame.jsx';

const ROOMS = [
  ['desk', 'میز تصمیم', 'عضویت، کمپین، ریویو و تغییر پروفایل در یک صف. تأیید، اصلاح یا رد با دلیل.'],
  ['chat', 'پیام‌ها', 'پاسخ به عضوها، سپردن گفتگو به همکار و بستن پرونده.'],
  ['user', 'اعضا و کارکنان', 'جستجو، یادداشت داخلی، مسدود کردن و دسترسی هر همکار.'],
  ['bars', 'آمار', 'ثبت‌نام، دعوت و همکاری تمام‌شده در ۷، ۳۰ و ۹۰ روز، با خروجی اکسل.'],
  ['hist', 'تاریخچه و بازیابی', 'هر تصمیم با نام و زمان، و برگرداندن چیزهای حذف‌شده.'],
];

export default function OfficeLanding() {
  const { t } = useApp();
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
    <OfficeFrame title="دفتر مدیریت بلاگرها">
      <div className="landing" ref={page} data-role="admin">
        <Stage side="admin" words={words} />
        <section className="hero">
          <div className="words" ref={words}>
            <p className="tag">{t('ویژه تیم بلاگرها')}</p>
            <h1>{t('همه تصمیم‌ها روی یک میز')}</h1>
            <p>{t('درخواست‌ها را ببین، تصمیم بگیر و جواب بده. هر همکار فقط بخش خودش را می‌بیند.')}</p>
            <Link to="/admin/login" className="cta">
              {t('ورود کارکنان')}
            </Link>
          </div>
        </section>
        <section className="rooms">
          <h2>{t('پشت این در چیست؟')}</h2>
          <ul className="glass">
            {ROOMS.map(([icon, name, text]) => (
              <li key={name}>
                <Icon name={icon} size={30} />
                <div>
                  <h3>{t(name)}</h3>
                  <p>{t(text)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section className="last">
          <h2>{t('ورود با رمز و کد دومرحله‌ای')}</h2>
          <p>{t('حساب کارکنان را فقط مدیر اصلی می‌سازد. اینجا ثبت‌نام ندارد.')}</p>
          <Link to="/admin/login" className="cta">
            {t('ورود کارکنان')}
          </Link>
        </section>
      </div>
    </OfficeFrame>
  );
}

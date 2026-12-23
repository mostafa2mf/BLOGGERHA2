import { Link } from '../lib/app.jsx';
import Profile from '../parts/Profile.jsx';

const FIELDS = [
  ['name', 'نام'],
  ['page', 'شناسه اینستاگرام'],
  ['city', 'شهر', ['تهران', 'شیراز', 'اصفهان', 'مشهد', 'قشم', 'شهر دیگر']],
  ['kind', 'دسته', ['غذا و کافه', 'سفر', 'زیبایی', 'سبک زندگی']],
  ['fans', 'تعداد فالوور', 'number'],
];
const INIT = { name: 'نیلوفر رستگار', page: 'niloufar.eats', city: 'تهران', kind: 'غذا و کافه', fans: '48000' };

export default function BloggerProfile() {
  return (
    <Profile
      id="BloggerProfile"
      title="نیلوفر رستگار"
      fields={FIELDS}
      init={INIT}
      aside={(now, t) => (
        <aside className="paper-card" aria-label={t('اعتبار تو')}>
          <h2>{t('اعتبار تو')}</h2>
          <p className="score">
            <b>{t('۹۲')}</b> {t('از ۱۰۰')}
          </p>
          <dl>
            {[
              ['همکاری تمام‌شده', '۶'],
              ['ریویوی به‌موقع', '۵ از ۶'],
              ['لغو دیرهنگام', '۰'],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{t(k)}</dt>
                <dd>{t(v)}</dd>
              </div>
            ))}
          </dl>
          <p>{t('یک ریویو دیر رسید و ۸ امتیاز کم شد.')}</p>
          <Link to="/blogger/messages" className="cta quiet">
            {t('اعتراض به امتیاز')}
          </Link>
        </aside>
      )}
    />
  );
}

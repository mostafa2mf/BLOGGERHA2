import { Pic } from '../lib/app.jsx';
import { art } from '../lib/art.js';
import Profile from '../parts/Profile.jsx';

const FIELDS = [
  ['name', 'نام مجموعه'],
  ['kind', 'دسته', ['کافه و رستوران', 'اقامتگاه', 'زیبایی', 'قنادی']],
  ['city', 'شهر', ['تهران', 'شیراز', 'اصفهان', 'مشهد', 'قشم', 'شهر دیگر']],
  ['addr', 'نشانی'],
  ['page', 'شناسه اینستاگرام'],
  ['boss', 'مسئول هماهنگی'],
];
const INIT = {
  name: 'کافه باغ انار',
  kind: 'کافه و رستوران',
  city: 'تهران',
  addr: 'خیابان ایرانشهر',
  page: 'anargarden.cafe',
  boss: 'مریم توکلی',
};

export default function BusinessProfile() {
  return (
    <Profile
      id="BusinessProfile"
      title="کافه باغ انار"
      fields={FIELDS}
      init={INIT}
      aside={(now, t) => (
        <aside className="paper-card" aria-label={t('بلاگرها این را می‌بینند')}>
          <h2>{t('بلاگرها این را می‌بینند')}</h2>
          <Pic src={art.cafe} alt="" />
          <p className="big" dir="auto">
            {t(now.name)}
          </p>
          <p>{t(now.kind)}</p>
          <p>{[t(now.city), t(now.addr)].join(t('، '))}</p>
        </aside>
      )}
    />
  );
}

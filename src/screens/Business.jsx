import { Link, Shell, useApp, useSpace } from '../lib/app.jsx';
import { fa } from '../lib/text.js';

const PEOPLE = [
  { id: 1, name: 'نیلوفر', full: 'نیلوفر رستگار', info: 'غذا و کافه، ۴۸ هزار فالوور', past: '۶ همکاری تمام‌شده' },
  { id: 2, name: 'کیان', full: 'کیان مهرجو', info: 'سبک زندگی، ۱۲۰ هزار فالوور', past: '۱۱ همکاری تمام‌شده' },
  { id: 3, name: 'ترانه', full: 'ترانه سپهری', info: 'سفر، ۳۱ هزار فالوور', past: 'اولین همکاری' },
  { id: 4, name: 'بردیا', full: 'بردیا کاوه', info: 'غذا، ۲۶ هزار فالوور', past: '۲ همکاری تمام‌شده' },
];
const SEATED = ['سارا', 'مانی', 'هستی', 'آرش', 'یلدا'];

export default function Business() {
  const { t, say, spaces } = useApp();
  const [s, set] = useSpace('business', { log: [] });
  const { log } = s;
  const queue = PEOPLE.filter((p) => !log.some((l) => l.id === p.id));
  const fresh = log.filter((l) => l.ok).map((l) => PEOPLE.find((p) => p.id === l.id).name);
  const taken = SEATED.length + fresh.length;
  const free = 8 - taken;
  const seats = [
    ...SEATED.map((name) => ({ name })),
    ...fresh.map((name) => ({ name, fresh: true })),
    ...Array.from({ length: free }, () => ({})),
  ];
  const act = (p, ok) => {
    set({ log: [...log, { id: p.id, ok }] });
    say(ok ? p.full + ' پذیرفته شد.' : 'درخواست ' + p.full + ' رد شد.', () => set({ log }));
  };
  // The invited blogger's own answer, so both sides read the same thing.
  const reply = spaces.blogger?.stage?.[1];
  const opening = (spaces.admin?.log || []).find((l) => l.id === 1)?.what === 'تأیید شد';
  const rows = [
    {
      name: 'تجربه منوی زمستانی',
      when: 'فردا، ۱۸:۳۰',
      guests: reply === 'ready' ? '۶ از ۶' : '۵ از ۶',
      state: reply === 'ready' ? 'آماده اجرا' : reply === 'gone' ? 'یک جای خالی' : 'منتظر یک تأیید',
      ok: reply === 'ready',
      to: '/business/campaigns',
      next: 'مهمان‌ها',
    },
    {
      name: 'صبحانه آخر هفته',
      when: 'جمعه ۱۱ دی',
      guests: fa(taken) + ' از ۸',
      state: free ? 'در حال دعوت' : 'میز پر است',
      ok: !free,
      to: '/business/campaigns',
      next: 'جزئیات',
    },
    {
      name: 'شام افتتاح شعبه دوم',
      when: 'پنجشنبه ۱۷ دی',
      guests: '۰ از ۱۲',
      state: opening ? 'تأیید شد' : 'اصلاح می‌خواهد',
      ok: opening,
      bad: !opening,
      to: '/business/campaigns',
      next: opening ? 'جزئیات' : 'اصلاح',
    },
  ];
  const Seat = ({ x }) => (
    <li className={x.fresh ? 'fresh' : x.name ? undefined : 'free'}>
      {x.name ? t(x.name) : <span className="only-reader">{t('صندلی خالی')}</span>}
    </li>
  );
  return (
    <Shell
      id="Business"
      sub={t('کافه باغ انار، امروز چهارشنبه ۲ دی')}
      title={t(free ? fa(free) + ' صندلی خالی، ' + (queue.length ? fa(queue.length) + ' بلاگر در صف' : 'صف خالی') : 'میز صبحانه پر شد')}
      action={
        <Link to="/business/campaigns/new" className="cta">
          {t('ساخت کمپین')}
        </Link>
      }
    >
      {!reply && (
        <p className="heads-up">
          <span>{t('فردا ۱۸:۳۰، منوی زمستانی: یک مهمان هنوز ساعت تازه را تأیید نکرده.')}</span>
          <Link to="/business/campaigns">{t('دیدن مهمان‌ها')}</Link>
        </p>
      )}
      <div className="seating">
        <section className="table-top" aria-label={t('صندلی‌های کمپین صبحانه آخر هفته')}>
          <ul>
            {seats.slice(0, 4).map((x, i) => (
              <Seat key={i} x={x} />
            ))}
          </ul>
          <div className="cloth">
            <h2>{t('صبحانه آخر هفته')}</h2>
            <p>{t('جمعه ۱۱ دی، ساعت ۹:۳۰')}</p>
            <p>{t(fa(taken) + ' از ۸ صندلی پر، حداقل ۲۰ هزار فالوور')}</p>
          </div>
          <ul className="below">
            {seats.slice(4).map((x, i) => (
              <Seat key={i} x={x} />
            ))}
          </ul>
        </section>
        <section className="queue">
          <h2>{t('چه کسی سر میز بنشیند؟')}</h2>
          {queue.map((p) => (
            <div key={p.id}>
              <div>
                <strong>{t(p.full)}</strong>
                <span>{t(p.info)}</span>
                <span className="when">{t(p.past)}</span>
              </div>
              <button type="button" className="ghost" onClick={() => act(p, false)} aria-label={t('رد') + ' ' + t(p.full)}>
                {t('رد')}
              </button>
              <button type="button" className="cta" disabled={!free} onClick={() => act(p, true)} aria-label={t('پذیرش') + ' ' + t(p.full)}>
                {t('پذیرش')}
              </button>
            </div>
          ))}
          {!queue.length && <p className="muted">{t('همه درخواست‌ها جواب گرفتند. درخواست تازه همین‌جا می‌آید.')}</p>}
          {queue.length > 0 && !free && <p className="muted">{t('همه صندلی‌ها پر است. برای پذیرش، اول یک جا باز کنید.')}</p>}
        </section>
      </div>
      <section className="more">
        <h2>{t('کمپین‌های پیش رو')}</h2>
        <table className="plan">
          <thead>
            <tr>
              {['کمپین', 'زمان', 'مهمان‌ها', 'وضعیت', 'قدم بعدی'].map((h) => (
                <th key={h} scope="col">
                  {t(h)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name}>
                <th scope="row">{t(r.name)}</th>
                <td>{t(r.when)}</td>
                <td>{t(r.guests)}</td>
                <td className={r.ok ? 'good' : r.bad ? 'bad' : 'wait'}>{t(r.state)}</td>
                <td>
                  <Link to={r.to} aria-label={t(r.next) + ' ' + t(r.name)}>
                    {t(r.next)}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </Shell>
  );
}

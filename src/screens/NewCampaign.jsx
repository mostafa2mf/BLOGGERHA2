import { useState } from 'react';
import { Icon, Link, Shell, art, useApp, useBack, useSpace, Pic } from '../lib/app.jsx';
import { DAYS, dayText } from '../lib/dates.js';
import { fa } from '../lib/text.js';
import { OfferCard } from '../parts/Offer.jsx';

const PICS = {
  table: 'غذا',
  breakfast: 'صبحانه',
  cafe: 'کافه',
  tea: 'چای',
  pastry: 'شیرینی',
  rose: 'فضای بیرون',
  hotel: 'اقامت کنار دریا',
  qeshm: 'اقامتگاه',
  beauty: 'زیبایی',
};
const HOURS = Array.from({ length: 31 }, (_, i) => `${8 + Math.floor(i / 2)}:${i % 2 ? '30' : '00'}`);
const WORK = [
  ['post', 'پست'],
  ['reel', 'ریلز'],
  ['story', 'استوری'],
];
const COUNT = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش'];
export const NEW = {
  step: 0,
  tried: false,
  sent: false,
  f: {
    name: '',
    gift: '',
    pic: 'table',
    iso: '2027-01-08',
    hour: '13:00',
    place: 'تهران، خیابان ایرانشهر',
    seats: 6,
    fans: 20,
    post: 0,
    reel: 0,
    story: 0,
    note: '',
  },
};
const workText = (f) =>
  WORK.filter(([k]) => f[k])
    .map(([k, n]) => COUNT[f[k]] + ' ' + n)
    .join(' و ');

function Calendar({ value, onPick }) {
  const { t, lang } = useApp();
  const [seen, setSeen] = useState(null);
  const months = [];
  DAYS.forEach((d) => {
    const m = d[lang].month;
    if (months.at(-1)?.name !== m) months.push({ name: m, days: [] });
    months.at(-1).days.push(d);
  });
  const month = months.find((m) => m.name === seen) || months.find((m) => m.days.some((d) => d.iso === value)) || months[0];
  const days = lang === 'fa' ? ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] : ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr'];
  return (
    <div className="calendar" role="group" aria-label={t('روز')}>
      <div className="months">
        {months.map((m) => (
          <button key={m.name} type="button" aria-pressed={m === month} onClick={() => setSeen(m.name)}>
            {m.name}
          </button>
        ))}
      </div>
      <div className="grid">
        {days.map((d) => (
          <span key={d} aria-hidden="true">
            {d}
          </span>
        ))}
        {month.days.map((d, i) => (
          <button
            key={d.iso}
            type="button"
            style={i ? undefined : { gridColumnStart: d.column + 1 }}
            aria-pressed={d.iso === value}
            aria-label={t(d.text)}
            onClick={() => onPick(d.iso)}
          >
            {d[lang].day}
          </button>
        ))}
      </div>
    </div>
  );
}

function Counter({ label, value, min, max, onSet }) {
  const { t } = useApp();
  return (
    <div className="counter">
      <span>{t(label)}</span>
      <button type="button" aria-label={t('کمتر') + ' ' + t(label)} disabled={value <= min} onClick={() => onSet(value - 1)}>
        −
      </button>
      <b aria-live="polite">{t(fa(value))}</b>
      <button type="button" aria-label={t('بیشتر') + ' ' + t(label)} disabled={value >= max} onClick={() => onSet(value + 1)}>
        +
      </button>
    </div>
  );
}

export default function NewCampaign() {
  const { t, spaces, setSpaces } = useApp();
  const [all, set] = useSpace('business', NEW);
  const s = { ...all, f: { ...NEW.f, ...all.f } };
  const { f, step } = s;
  const put = (patch) => set({ f: { ...f, ...patch }, tried: false });
  const faults = [
    { name: !f.name.trim() && 'نام کمپین را بنویسید.', gift: !f.gift.trim() && 'بنویسید مهمان چه می‌گیرد.' },
    { place: !f.place.trim() && 'نشانی را بنویسید.' },
    { work: !workText(f) && 'دست‌کم یک پست، ریلز یا استوری انتخاب کنید.' },
  ];
  const broken = (i) => Object.values(faults[i]).some(Boolean);
  const bad = s.tried ? faults[step] : {};
  const prev = () => {
    set({ step: step - 1, tried: false });
    window.scrollTo(0, 0);
  };
  useBack(!s.sent && step > 0, prev);
  const go = (n) => {
    const stop = [0, 1, 2].find((i) => i < n && broken(i));
    if (stop !== undefined) return set({ step: stop, tried: true });
    if (n < 3) return set({ step: n, tried: false });
    // a corrected campaign goes back to the desk as a new file
    setSpaces((x) => ({
      ...x,
      admin: { ...x.admin, log: (x.admin?.log || []).filter((l) => l.id !== 7) },
      business: { ...x.business, f, sent: true, tried: false, step: 0 },
    }));
    return window.scrollTo(0, 0);
  };
  const decided = (spaces.admin?.log || []).some((l) => l.id === 7);
  const offer = {
    name: f.name.trim() || 'نام کمپین',
    where: f.place,
    when: dayText(f.iso) + '، ساعت ' + fa(f.hour),
    give: f.gift.trim() || 'هدیه مهمان',
    ask: workText(f) || 'هنوز انتخاب نشده',
    img: art[f.pic],
  };
  return (
    <Shell
      id="NewCampaign"
      sub={t('ساخت کمپین')}
      title={t(s.sent ? 'کمپین فرستاده شد' : ['مهمان را به چه دعوت می‌کنید؟', 'کی و کجا؟', 'چه کسانی و در برابر چه؟'][step])}
    >
      <div className="build">
        {s.sent ? (
          <section className="form">
            <p className="big">{t(decided ? 'مدیر درباره این کمپین تصمیم گرفته است.' : 'کمپین در صف تأیید مدیر است.')}</p>
            <p className="muted">{t('بعد از تأیید، بلاگرهای واجد شرایط آن را می‌بینند. نتیجه را در کمپین‌ها و اعلان‌ها می‌بینید.')}</p>
            <div className="ways">
              <Link to="/business/campaigns" className="cta">
                {t('دیدن کمپین‌ها')}
              </Link>
              <button type="button" className="ghost" onClick={() => set({ sent: false, step: 0 })}>
                {t('ویرایش دوباره')}
              </button>
            </div>
          </section>
        ) : (
          <form
            className="form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              go(step + 1);
            }}
          >
            <ol className="track">
              {['دعوت', 'زمان و جا', 'مهمان‌ها'].map((name, i) => (
                <li key={name} className={i <= step ? 'on' : undefined} aria-current={i === step ? 'step' : undefined}>
                  <button type="button" onClick={() => go(i)}>
                    {t(name)}
                  </button>
                </li>
              ))}
            </ol>
            {step === 0 && (
              <>
                <label>
                  <span>{t('نام کمپین')}</span>
                  <input
                    id="name"
                    value={f.name}
                    aria-invalid={!!bad.name}
                    placeholder={t('مثلاً ناهار آدینه')}
                    onChange={(e) => put({ name: e.target.value })}
                  />
                  {bad.name && <em>{t(bad.name)}</em>}
                </label>
                <label>
                  <span>{t('مهمان چه می‌گیرد؟')}</span>
                  <input
                    id="gift"
                    value={f.gift}
                    aria-invalid={!!bad.gift}
                    placeholder={t('مثلاً ناهار دو نفره')}
                    onChange={(e) => put({ gift: e.target.value })}
                  />
                  {bad.gift && <em>{t(bad.gift)}</em>}
                </label>
                <fieldset className="pics">
                  <legend>{t('تصویر')}</legend>
                  {Object.keys(PICS).map((k) => (
                    <button key={k} type="button" aria-pressed={f.pic === k} aria-label={t(PICS[k])} onClick={() => put({ pic: k })}>
                      <Pic src={art[k]} alt="" />
                    </button>
                  ))}
                </fieldset>
              </>
            )}
            {step === 1 && (
              <>
                <Calendar value={f.iso} onPick={(iso) => put({ iso })} />
                <label>
                  <span>{t('ساعت')}</span>
                  <select id="hour" value={f.hour} onChange={(e) => put({ hour: e.target.value })}>
                    {HOURS.map((h) => (
                      <option key={h} value={h}>
                        {t(fa(h))}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>{t('نشانی')}</span>
                  <input id="place" value={t(f.place)} aria-invalid={!!bad.place} onChange={(e) => put({ place: e.target.value })} />
                  {bad.place && <em>{t(bad.place)}</em>}
                </label>
              </>
            )}
            {step === 2 && (
              <>
                <fieldset>
                  <legend>{t('هر مهمان چه منتشر می‌کند؟')}</legend>
                  {WORK.map(([k, name]) => (
                    <Counter key={k} label={name} value={f[k]} min={0} max={6} onSet={(x) => put({ [k]: x })} />
                  ))}
                  {bad.work && <em role="alert">{t(bad.work)}</em>}
                </fieldset>
                <fieldset>
                  <legend>{t('چه کسانی؟')}</legend>
                  <Counter label="تعداد مهمان" value={f.seats} min={1} max={30} onSet={(x) => put({ seats: x })} />
                  <p>{t('حداقل فالوور')}</p>
                  <div className="chips">
                    {[0, 10, 20, 50].map((n) => (
                      <button key={n} type="button" aria-pressed={f.fans === n} onClick={() => put({ fans: n })}>
                        {t(n ? fa(n) + ' هزار' : 'فرقی ندارد')}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label>
                  <span>{t('نکته برای مهمان، اگر لازم است')}</span>
                  <textarea id="note" rows={2} value={f.note} onChange={(e) => put({ note: e.target.value })} />
                </label>
              </>
            )}
            <div className="ways">
              {step > 0 && (
                <button type="button" className="ghost" onClick={prev}>
                  <Icon name="back" />
                  {t('برگشت')}
                </button>
              )}
              <button type="submit" className="cta">
                {t(step === 2 ? 'فرستادن برای تأیید' : 'ادامه')}
              </button>
            </div>
            <p className="muted">{t('پیش‌نویس همین‌جا می‌ماند و بعداً می‌توانید ادامه دهید.')}</p>
          </form>
        )}
        <aside className="look" aria-label={t('بلاگر این کارت را می‌بیند')}>
          <p className="muted">{t('بلاگر این کارت را می‌بیند')}</p>
          <OfferCard level="h2" offer={offer} />
          <p className="muted">{t(fa(f.seats) + ' مهمان، ' + (f.fans ? 'حداقل ' + fa(f.fans) + ' هزار فالوور' : 'بدون حداقل فالوور'))}</p>
        </aside>
      </div>
    </Shell>
  );
}

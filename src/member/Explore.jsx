import { useEffect, useRef, useState } from 'react';
import { Icon, Shell, useApp } from '../lib/app.jsx';
import { Search, State, useWords } from '../lib/kit.jsx';
import { match } from '../lib/text.js';
import { CitySheet, OPEN } from '../parts/Cities.jsx';
import { useOffers } from './data.js';
import OfferPage, { OfferCard, useKept } from './Offer.jsx';
import { Cover, Days } from './pieces.jsx';
import { KINDS } from './words.js';

let given = {};
/** What the home page asked to see: a kind, a day to pick, or the kept ones. */
export const looking = { set: (x) => (given = x) };

export default function Explore() {
  const { t, n } = useWords();
  const { lang } = useApp();
  const load = useOffers();
  const [want] = useState(given);
  useEffect(() => {
    given = {};
  }, []);
  const [text, setText] = useState('');
  const [day, setDay] = useState('');
  const [kind, setKind] = useState(want.kind || '');
  const [only, setOnly] = useState(!!want.kept);
  const [hide, setHide] = useState(false);
  const [city, setCity] = useState(OPEN[0]);
  const [cities, setCities] = useState(false);
  const [open, setOpen] = useState(null);
  const [kept, flip] = useKept();
  const pick = useRef(null);
  useEffect(() => {
    if (want.focus === 'kind') pick.current?.focus();
  }, [want]);
  const all = load.data?.offers || [];
  const on = (d) => all.filter((o) => !o.mine && o.days.some((x) => x.day === d && x.left)).length;
  const q = text.trim();
  const rows = all.filter(
    (o) =>
      o.city === city &&
      (!day || o.days.some((d) => d.day === day)) &&
      (!kind || o.category === kind) &&
      (!only || kept.includes(o.key)) &&
      (!hide || (!o.full && !o.mine)) &&
      (!q || match(o.title + ' ' + o.offer + ' ' + (o.place || ''), q)),
  );
  if (open)
    return (
      <OfferPage
        o={day ? { ...open, days: [...open.days].sort((a) => (a.day === day ? -1 : 0)) } : open}
        id="Explore"
        owed={load.data.owed}
        kept={kept.includes(open.key)}
        onKeep={() => flip(open.key)}
        onClose={() => setOpen(null)}
        onDone={load.again}
      />
    );
  return (
    <Shell
      id="Explore"
      cover={<Cover name="hotel" />}
      sub={t('از امروز تا یک هفته بعد')}
      title={`${t('آفرهای')} ${t(city)}`}
      rich={
        <button type="button" className="city-title" aria-haspopup="dialog" onClick={() => setCities(true)}>
          {lang === 'en' ? (
            <>
              <em>{t(city)}</em> {t('آفرهای')}
            </>
          ) : (
            <>
              {t('آفرهای')} <em>{t(city)}</em>
            </>
          )}
          <Icon name="fold" size={26} />
        </button>
      }
    >
      <Search label="جستجوی آفر یا مجموعه" value={text} onChange={setText} />
      <div className="pills">
        <select ref={pick} aria-label={t('نوع')} value={kind} onChange={(e) => setKind(e.target.value)} data-on={!!kind}>
          <option value="">{t('همه نوع‌ها')}</option>
          {KINDS.map((k) => (
            <option key={k} value={k}>
              {t(k)}
            </option>
          ))}
        </select>
        <button type="button" aria-pressed={hide} onClick={() => setHide(!hide)}>
          <Icon name="hide" size={20} />
          {t('پنهان کردن پرشده‌ها')}
        </button>
        <button type="button" aria-pressed={only} onClick={() => setOnly(!only)}>
          <Icon name="heart" size={20} />
          {t('ذخیره‌ها')}
        </button>
      </div>
      <Days value={day} onPick={setDay} off={(d) => !on(d)} mark={(d) => <small className="seat-note">{on(d) ? `${n(on(d))} ${t('آفر')}` : '-'}</small>} />
      <p className="found">
        <em>{n(rows.length)}</em> {t('آفر پیدا شد')}
      </p>
      <State from={load} empty={!rows.length && (only ? 'هنوز چیزی ذخیره نکرده‌ای. روی قلب آفرها بزن.' : 'با این انتخاب‌ها آفری نیست.')} />
      <div className="big-list">
        {rows.map((o) => (
          <OfferCard key={o.key} o={o} kept={kept.includes(o.key)} onKeep={() => flip(o.key)} onOpen={() => setOpen(o)} />
        ))}
      </div>
      {cities && <CitySheet value={city} onPick={setCity} onClose={() => setCities(false)} />}
    </Shell>
  );
}

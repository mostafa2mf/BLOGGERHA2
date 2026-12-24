import { Icon, Sheet, useApp, useSpace, Pic } from '../lib/app.jsx';
import { fa } from '../lib/text.js';
import { fit } from '../lib/fit.js';
import { ME } from '../data/me.js';
import { OFFERS } from '../data/offers.js';

export const MY_FANS = 48;

/** Requests and saved offers, shared by the home and offers screens. */
export function useOffers() {
  const { say, spaces } = useApp();
  const [s, set] = useSpace('blogger', { asked: { 2: true }, kept: {} });
  const ask = (o, on) => {
    const before = s.asked;
    set({ asked: { ...before, [o.id]: on } });
    say(on ? 'درخواستت فرستاده شد.' : 'درخواستت پس گرفته شد.', () => set({ asked: before }));
  };
  const me = spaces.BloggerProfile?.saved || ME;
  // days already taken: the confirmed visit and every request on its way
  const busy = (o) => [
    ...(s.stage?.[1] === 'gone' ? [] : ['2026-12-24']),
    ...OFFERS.filter((x) => s.asked[x.id] && x.id !== o.id).map((x) => x.iso),
  ];
  return {
    match: (o) => fit(o, me, busy(o)),
    asked: s.asked,
    kept: s.kept,
    ask,
    keep: (o) => set({ kept: { ...s.kept, [o.id]: !s.kept[o.id] } }),
  };
}

/** The one card an offer has, from the campaign builder to the blogger's list. */
export function OfferCard({ offer: o, level: Title = 'h3', onOpen, asked, kept, onKeep, match }) {
  const { t } = useApp();
  return (
    <article className="offer">
      <div className="shot">
        <Pic src={o.img} alt="" />
        {onKeep && (
          <button type="button" className="keep" aria-pressed={kept} aria-label={t('ذخیره') + ' ' + t(o.name)} onClick={onKeep}>
            <Icon name="save" />
          </button>
        )}
        {match && <span className="fit">{t(fa(match.score) + '٪ جور')}</span>}
        {asked && <span className="stamp">{t('فرستاده شد')}</span>}
      </div>
      <Title className="offer-name">{t(o.name)}</Title>
      <p className="muted">{t(o.where)}</p>
      <p className="when">{t(o.when)}</p>
      <dl className="deal">
        <div>
          <dt>{t('می‌گیری')}</dt>
          <dd>{t(o.give)}</dd>
        </div>
        <div>
          <dt>{t('می‌سازی')}</dt>
          <dd>{t(o.ask)}</dd>
        </div>
      </dl>
      {onOpen && (
        <button type="button" className="ghost full" onClick={onOpen} aria-label={t('دیدن شرایط') + ' ' + t(o.name)}>
          {t(o.opens ? 'درخواست ' + o.opens : asked ? 'دیدن درخواست' : 'دیدن شرایط')}
        </button>
      )}
    </article>
  );
}

/** Everything a blogger should know before sending a request. */
export function OfferSheet({ offer: o, asked, onAsk, onClose, match, children }) {
  const { t } = useApp();
  const rows = [
    ['می‌گیری', o.give],
    ['می‌سازی', o.ask],
    ['زمان', o.when],
    ['جا', o.where],
    ['حداقل فالوور', fa(o.fans) + ' هزار'],
    ['جای خالی', fa(o.left)],
    ['پاسخ مجموعه', o.reply],
  ];
  return (
    <Sheet label={t(o.name)} onClose={onClose}>
      <Pic src={o.img} alt="" />
      <h2>{t(o.name)}</h2>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{t(k)}</dt>
            <dd>{t(v)}</dd>
          </div>
        ))}
      </dl>
      {match && (
        <div className="why">
          <strong>{t(fa(match.score) + '٪ با تو جور است')}</strong>
          <ul>
            {match.why.map((x) => (
              <li key={x.text} className={x.ok ? 'ok' : undefined}>
                <Icon name={x.ok ? 'tick' : 'close'} size={18} />
                {t(x.text)}
              </li>
            ))}
          </ul>
        </div>
      )}
      {children || (
        <>
          <p>
            {t(
              o.opens
                ? 'درخواست این دعوت هنوز باز نشده است.'
                : asked
                  ? 'درخواستت پیش مجموعه است. تا پیش از پذیرش می‌توانی پسش بگیری.'
                  : 'با فرستادن درخواست، این شرایط را می‌پذیری.',
            )}
          </p>
          {!o.opens && (
            <button
              type="button"
              className={asked ? 'cta quiet' : 'cta dark'}
              onClick={() => {
                onAsk(o, !asked);
                onClose();
              }}
            >
              {t(asked ? 'پس گرفتن درخواست' : 'فرستادن درخواست')}
            </button>
          )}
        </>
      )}
    </Sheet>
  );
}

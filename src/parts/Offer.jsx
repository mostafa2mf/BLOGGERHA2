import { Icon, Sheet, useApp, Pic } from '../lib/app.jsx';
import { fa } from '../lib/text.js';

/** The landing page's sample offer card. */
export function OfferCard({ offer: o, level: Title = 'h3', onOpen, asked, kept, onKeep }) {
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
          {t('دیدن شرایط')}
        </button>
      )}
    </article>
  );
}

/** Everything a blogger should know before sending a request. */
export function OfferSheet({ offer: o, onClose, children }) {
  const { t } = useApp();
  const rows = [
    ['می‌گیری', o.give],
    ['می‌سازی', o.ask],
    ['زمان', o.when],
    ['جا', o.where],
    ['حداقل فالوور', fa(o.fans) + ' هزار'],
    ['جای هر روز', fa(o.left)],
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
      {children}
    </Sheet>
  );
}

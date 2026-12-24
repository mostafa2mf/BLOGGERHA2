import { useState } from 'react';
import { Icon, Shell, useApp, useSpace } from '../lib/app.jsx';
import { fa, match } from '../lib/text.js';
import { OFFERS } from '../data/offers.js';
import { MY_FANS, OfferCard, OfferSheet, useOffers } from '../parts/Offer.jsx';

const EMPTY = { find: '', kind: 'همه', city: 'همه شهرها', sort: 'نزدیک‌ترین', only: false };

export default function Explore() {
  const { t } = useApp();
  const [s, set] = useSpace('explore', EMPTY);
  const { asked, kept, ask, keep, match: score } = useOffers();
  const [open, setOpen] = useState(null);
  const q = s.find.trim();
  const list = OFFERS.filter(
    (o) =>
      o.fans <= MY_FANS &&
      (s.kind === 'همه' || o.kind === s.kind) &&
      (s.city === 'همه شهرها' || o.city === s.city || o.city === 'سراسری') &&
      (!s.only || kept[o.id]) &&
      (!q || match(o.name + ' ' + o.where, q)),
  ).sort((a, b) =>
    s.sort === 'کم‌جاترین' ? a.left - b.left : s.sort === 'جورترین' ? score(b).score - score(a).score : a.iso.localeCompare(b.iso),
  );
  const filtered = Object.keys(EMPTY).some((k) => k !== 'sort' && s[k] !== EMPTY[k]);
  return (
    <Shell id="Explore" sub={t('با ۴۸ هزار فالوور')} title={t(list.length ? fa(list.length) + ' فرصت با تو جور است' : 'چیزی پیدا نشد')}>
      <div className="filters">
        <label className="search">
          <span>{t('جستجوی مجموعه یا دعوت')}</span>
          <Icon name="look" />
          <input id="find" type="search" value={s.find} onChange={(e) => set({ find: e.target.value })} />
        </label>
        <label>
          <span>{t('شهر')}</span>
          <select id="city" value={s.city} onChange={(e) => set({ city: e.target.value })}>
            {['همه شهرها', 'تهران', 'قشم'].map((x) => (
              <option key={x} value={x}>
                {t(x)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{t('ترتیب')}</span>
          <select id="sort" value={s.sort} onChange={(e) => set({ sort: e.target.value })}>
            {['نزدیک‌ترین', 'جورترین', 'کم‌جاترین'].map((x) => (
              <option key={x} value={x}>
                {t(x)}
              </option>
            ))}
          </select>
        </label>
        <div className="chips">
          {['همه', 'غذا', 'سفر', 'زیبایی'].map((k) => (
            <button key={k} type="button" aria-pressed={s.kind === k} onClick={() => set({ kind: k })}>
              {t(k)}
            </button>
          ))}
          <button type="button" aria-pressed={s.only} onClick={() => set({ only: !s.only })}>
            {t('ذخیره‌ها')}
          </button>
        </div>
      </div>
      <div className="offers">
        {list.map((o) => (
          <OfferCard
            level="h2"
            key={o.id}
            offer={o}
            asked={!!asked[o.id]}
            kept={!!kept[o.id]}
            match={score(o)}
            onKeep={() => keep(o)}
            onOpen={() => setOpen(o)}
          />
        ))}
      </div>
      {!list.length && (
        <div className="empty">
          <p>{t(s.only ? 'هنوز چیزی ذخیره نکرده‌ای. نشان کنار عکس هر دعوت را بزن.' : 'فرصتی با این جستجو پیدا نشد.')}</p>
          {filtered && (
            <button type="button" className="ghost" onClick={() => set({ ...EMPTY, sort: s.sort })}>
              {t('پاک کردن فیلترها')}
            </button>
          )}
        </div>
      )}
      {open && <OfferSheet offer={open} match={score(open)} asked={!!asked[open.id]} onAsk={ask} onClose={() => setOpen(null)} />}
    </Shell>
  );
}

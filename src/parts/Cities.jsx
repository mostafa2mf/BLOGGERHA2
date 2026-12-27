import { useState } from 'react';
import { Icon, Sheet, useApp } from '../lib/app.jsx';
import { Search } from '../lib/kit.jsx';
import { match } from '../lib/text.js';

/** Where Bloggerha works now, and where it opens next. Move a name up to open its city. */
export const OPEN = ['تهران'];
export const NEXT = [
  'مشهد', 'اصفهان', 'شیراز', 'تبریز', 'کرج', 'قم', 'اهواز', 'رشت', 'ساری', 'کرمان', 'یزد', 'کیش', 'قشم', 'بندرعباس', 'ارومیه',
  'همدان', 'کرمانشاه', 'قزوین', 'گرگان', 'اراک', 'زاهدان', 'اردبیل', 'سنندج', 'بوشهر', 'خرم‌آباد', 'زنجان', 'بابل', 'کاشان',
];

/** The list of cities: open ones first, the rest faded. */
export function CitySheet({ value, onPick, onClose }) {
  const { t } = useApp();
  const [text, setText] = useState('');
  const q = text.trim();
  const row = (c, open) => (
    <li key={c}>
      <button type="button" disabled={!open} aria-pressed={c === value} onClick={() => (onPick(c), onClose())}>
        <Icon name="pin" />
        <span>{t(c)}</span>
        <em>{t(open ? 'فعال' : 'به‌زودی')}</em>
      </button>
    </li>
  );
  const show = (list) => list.filter((c) => !q || match(c, q));
  return (
    <Sheet label={t('انتخاب شهر')} onClose={onClose}>
      <div className="cities">
        <h2>{t('کدام شهر؟')}</h2>
        <Search label="جستجوی شهر" value={text} onChange={setText} />
        <ul>
          {show(OPEN).map((c) => row(c, true))}
          {show(NEXT).map((c) => row(c, false))}
        </ul>
        {!show([...OPEN, ...NEXT]).length && <p>{t('این شهر هنوز در فهرست نیست.')}</p>}
      </div>
    </Sheet>
  );
}
/** The button that shows the city and opens the list. */
export default function City({ value, onPick }) {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="city" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Icon name="pin" size={20} />
        {t(value)}
        <Icon name="fold" size={18} />
      </button>
      {open && <CitySheet value={value} onPick={onPick} onClose={() => setOpen(false)} />}
    </>
  );
}

import { Sheet, useApp } from '../lib/app.jsx';
import { fa } from '../lib/text.js';

const ROWS = [
  ['فالوور', (p) => fa(p.fans) + ' هزار', (p) => p.fans],
  ['دسته', (p) => p.kind],
  ['شهر', (p) => p.city],
  ['همکاری تمام‌شده', (p) => fa(p.done), (p) => p.done],
  ['اعتبار', (p) => (p.score ? fa(p.score) + ' از ۱۰۰' : 'تازه‌وارد'), (p) => p.score],
  ['ریویوی به‌موقع', (p) => p.onTime],
];

/** Two or three applicants side by side. The highest number in a row is marked; the choice stays with the owner. */
export default function Compare({ people, free, onAccept, onClose }) {
  const { t } = useApp();
  return (
    <Sheet label={t('مقایسه بلاگرها')} onClose={onClose}>
      <div className="compare">
        <h2>{t('مقایسه بلاگرها')}</h2>
        <table>
          <thead>
            <tr>
              <td />
              {people.map((p) => (
                <th key={p.id} scope="col">
                  {t(p.full)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([name, show, value]) => {
              const top = value && Math.max(...people.map(value));
              return (
                <tr key={name}>
                  <th scope="row">{t(name)}</th>
                  {people.map((p) => (
                    <td key={p.id} className={value && value(p) === top ? 'top-one' : undefined}>
                      {t(show(p))}
                      {value && value(p) === top && <span className="only-reader">{t('بیشترین')}</span>}
                    </td>
                  ))}
                </tr>
              );
            })}
            <tr>
              <td />
              {people.map((p) => (
                <td key={p.id}>
                  <button
                    type="button"
                    className="cta dark"
                    disabled={!free}
                    aria-label={t('پذیرش') + ' ' + t(p.full)}
                    onClick={() => onAccept(p)}
                  >
                    {t('پذیرش')}
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Sheet>
  );
}

import { Icon, Link, useApp } from '../lib/app.jsx';
import { fa } from '../lib/text.js';

/** Three first steps for a new member. Each ticks itself off when the real thing is done. */
export default function Start({ role }) {
  const { t, spaces, setSpaces } = useApp();
  const b = spaces.blogger || {};
  const w = spaces.business || {};
  const steps =
    role === 'blogger'
      ? [
          ['ساعت تازه قرار فردا را جواب بده', '/blogger/invites', !!b.stage?.[1]],
          ['یک دعوت جور پیدا کن و درخواست بده', '/blogger/explore', Object.values(b.asked || {}).filter(Boolean).length > 1],
          ['کارت ورودت را ببین', '/blogger/invites', !!b.passSeen],
        ]
      : [
          ['یک درخواست را بپذیرید', '/business', (w.log || []).some((l) => l.ok)],
          ['یک کمپین بسازید', '/business/campaigns/new', !!w.sent],
          [
            'ورود یک مهمان را ثبت کنید',
            '/business/campaigns',
            Object.keys(w.seen || {}).length > 2 || !!Object.keys(w.arrived || {}).length,
          ],
        ];
  const done = steps.filter((x) => x[2]).length;
  if (spaces.start?.[role]) return null;
  return (
    <details className="start glass">
      <summary>
        <span>{t(done === 3 ? 'سه قدم شروع کامل شد' : 'سه قدم برای شروع')}</span>
        <span className="bits" role="img" aria-label={t(fa(done) + ' از ۳ انجام شد')}>
          {steps.map((x) => (
            <i key={x[0]} className={x[2] ? 'on' : undefined} />
          ))}
        </span>
      </summary>
      <ul>
        {steps.map(([name, to, ok]) => (
          <li key={name} className={ok ? 'ok' : undefined}>
            <Link to={to}>
              <Icon name={ok ? 'tick' : 'dot'} />
              {t(name)}
              {ok && <span className="only-reader">{t('انجام شد')}</span>}
            </Link>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="inline plain-button"
        onClick={() => setSpaces((all) => ({ ...all, start: { ...all.start, [role]: true } }))}
      >
        {t('دیگر نشان نده')}
      </button>
    </details>
  );
}

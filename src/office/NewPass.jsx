import { useState } from 'react';
import { Icon, useApp } from '../lib/app.jsx';
import { makePassword, passOk, RULES, strength, weakness } from '../public/check.js';
import { Password } from '../public/Field.jsx';

/** What is wrong with a new password written twice, or an empty string. */
export const passFault = (pass, again, own = []) =>
  !passOk(pass) ? 'رمز هنوز هر سه شرط را ندارد.' : weakness(pass, own) || (again === pass ? '' : 'تکرار رمز با رمز تازه یکی نیست.');

export default function NewPass({ pass, again, onPass, onAgain, own }) {
  const { t, say } = useApp();
  const [show, setShow] = useState(false);
  const level = weakness(pass, own) ? Math.min(1, strength(pass)) : strength(pass);
  return (
    <>
      <Password
        label="رمز تازه"
        value={pass}
        onChange={(e) => onPass(e.target.value)}
        show={show}
        onShow={setShow}
        autoComplete="new-password"
        error={passOk(pass) && weakness(pass, own)}
        fix={
          <div className="power" data-level={level}>
            <div className="meter" role="img" aria-label={t('قدرت رمز') + ': ' + (t(['', 'ضعیف', 'متوسط', 'قابل قبول', 'قوی'][level]) || '0')}>
              <i />
              <i />
              <i />
              <i />
            </div>
            <ul>
              {RULES.map(([name, ok]) => (
                <li key={name} className={ok(pass) ? 'met' : undefined}>
                  <Icon name={ok(pass) ? 'tick' : 'dot'} size={18} />
                  {t(name)}
                  {ok(pass) && <span className="only-heard">{t('انجام شد')}</span>}
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="fix"
              onClick={() => {
                const made = makePassword();
                onPass(made);
                onAgain(made);
                setShow(true);
              }}
            >
              {t('یک رمز قوی برایم بساز')}
            </button>
            {show && passOk(pass) && (
              <button
                type="button"
                className="fix copy"
                onClick={() =>
                  navigator.clipboard?.writeText(pass).then(
                    () => say('رمز کپی شد. آن را در جای امنی نگه دار.'),
                    () => say('کپی نشد. رمز را خودت یادداشت کن.'),
                  )
                }
              >
                {t('کپی رمز')}
              </button>
            )}
          </div>
        }
      />
      <Password
        label="تکرار رمز تازه"
        value={again}
        onChange={(e) => onAgain(e.target.value)}
        show={show}
        onShow={setShow}
        autoComplete="new-password"
        error={again.length >= pass.length && again !== pass && pass ? 'تکرار رمز با رمز تازه یکی نیست.' : ''}
        ok={!!again && again === pass}
      />
    </>
  );
}

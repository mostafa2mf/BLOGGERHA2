import { useId, useState } from 'react';
import { Icon, useApp } from '../lib/app.jsx';

/**
 * One form row: icon, fixed prefix, a tick once the value is right, and help or an error under it.
 * `shown` is a tidier way to print the value while the field is not being edited.
 */
export default function Field({ label, icon, prefix, error, hint, ok, end, shown, options, off = [], fix, onBlur, value, ...rest }) {
  const { t } = useApp();
  const id = useId();
  const [on, setOn] = useState(false);
  const note = error || hint;
  const shared = {
    id,
    'aria-invalid': !!error,
    'aria-describedby': note ? id + 'd' : undefined,
    onFocus: () => setOn(true),
    onBlur: () => {
      setOn(false);
      onBlur?.();
    },
  };
  return (
    <div className="field">
      <label htmlFor={id}>{t(label)}</label>
      <div className="box" dir={rest.dir}>
        {icon && (
          <span className="lead">
            <Icon name={icon} size={21} />
          </span>
        )}
        {prefix && (
          <span className="prefix" aria-hidden="true">
            {prefix}
          </span>
        )}
        {options ? (
          <select {...shared} value={value} {...rest}>
            <option value="" disabled>
              {t('انتخاب کن')}
            </option>
            {options.map((o) => (
              <option key={o} value={o} disabled={off.includes(o)}>
                {t(o) + (off.includes(o) ? ' - ' + t('به‌زودی') : '')}
              </option>
            ))}
          </select>
        ) : (
          <input {...shared} value={!on && shown ? shown : value} {...rest} />
        )}
        {ok && !error && (
          <span className="good">
            <Icon name="tick" size={20} />
          </span>
        )}
        {end}
      </div>
      {note && (
        <p id={id + 'd'} className={error ? 'bad' : undefined}>
          {t(note)}
        </p>
      )}
      {fix}
    </div>
  );
}

/** Password box with show and hide, and a warning when Caps Lock is on. */
export function Password({ show, onShow, hint, ...rest }) {
  const { t } = useApp();
  const [caps, setCaps] = useState(false);
  const [own, setOwn] = useState(false);
  const open = show ?? own;
  return (
    <Field
      icon="lock"
      dir="ltr"
      type={open ? 'text' : 'password'}
      autoCapitalize="none"
      spellCheck={false}
      onKeyUp={(e) => setCaps(!!e.getModifierState?.('CapsLock'))}
      hint={caps ? 'کلید Caps Lock روشن است.' : hint}
      end={
        <button type="button" aria-label={t(open ? 'پنهان کردن رمز' : 'نمایش رمز')} onClick={() => (onShow ?? setOwn)(!open)}>
          <Icon name={open ? 'hide' : 'eye'} />
        </button>
      }
      {...rest}
    />
  );
}

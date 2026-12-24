import { useEffect, useRef, useState } from 'react';
import { useApp } from '../lib/app.jsx';
import { fa } from '../lib/text.js';
import { live } from '../lib/server.js';
import { latin } from './check.js';

const WAIT = 60;
const TRIES = 5;

/** Six boxes over one real input, so paste, autofill and screen readers all work. The server decides whether a code is right. */
// sample rule: every code is right except 000000, which shows what a wrong one looks like
const sample = async (code) => (code === '000000' ? 'کد درست نیست. دوباره نگاه کن.' : '');

export default function MailCode({ onDone, onChange, check = sample, onAgain }) {
  const { t, say } = useApp();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [tries, setTries] = useState(TRIES);
  const [left, setLeft] = useState(WAIT);
  const [busy, setBusy] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!left) return undefined;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  const send = async (value) => {
    if (!tries || busy) return;
    if (value.length < 6) {
      setError('هر شش رقم را بنویس.');
      box.current?.focus();
      return;
    }
    setBusy(true);
    const wrong = await check(value);
    setBusy(false);
    if (!wrong) {
      onDone();
      return;
    }
    setTries(tries - 1);
    setCode('');
    setError(tries > 1 ? wrong : 'چند بار اشتباه شد. یک کد تازه بگیر.');
    requestAnimationFrame(() => box.current?.focus());
  };
  const again = async () => {
    setLeft(WAIT);
    const problem = await onAgain?.();
    if (problem) {
      setError(problem);
      return;
    }
    setTries(TRIES);
    setCode('');
    setError('');
    say('کد تازه فرستاده شد.');
  };
  return (
    <form
      className="mail-code"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        send(code);
      }}
    >
      <label htmlFor="mail-code">{t('کد شش‌رقمی ایمیل')}</label>
      <div className="six" dir="ltr" data-bad={!!error}>
        <input
          id="mail-code"
          ref={box}
          value={code}
          disabled={!tries}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-invalid={!!error}
          aria-describedby="mail-code-note"
          onChange={(e) => {
            const next = latin(e.target.value).replace(/\D/g, '').slice(0, 6);
            setCode(next);
            setError('');
            if (next.length === 6 && code.length < 6) send(next);
          }}
        />
        {Array.from({ length: 6 }, (_, i) => (
          <i key={i} aria-hidden="true" className={i === Math.min(code.length, 5) ? 'now' : undefined}>
            {code[i] || ''}
          </i>
        ))}
      </div>
      <p id="mail-code-note" className={error ? 'bad' : undefined} role={error ? 'alert' : undefined}>
        {t(error || 'کد تا ۱۰ دقیقه کار می‌کند. پوشه هرزنامه را هم ببین.')}
      </p>
      {!live && <p>{t('در نسخه نمایشی ایمیلی نمی‌آید. هر شش رقمی را بزن.')}</p>}
      <button type="submit" className="cta" disabled={!tries || busy} aria-busy={busy}>
        {t('تأیید ایمیل')}
      </button>
      <div className="ways-2">
        <button type="button" className="fix" disabled={left > 0} onClick={again}>
          {left > 0 ? t(fa(left) + ' ثانیه تا کد تازه') : t('کد تازه بفرست')}
        </button>
        <button type="button" className="fix" onClick={onChange}>
          {t('ایمیل را عوض کن')}
        </button>
      </div>
    </form>
  );
}

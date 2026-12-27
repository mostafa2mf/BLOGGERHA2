import { useEffect, useRef, useState } from 'react';
import { Icon, Sheet, useApp } from '../lib/app.jsx';
import { readPass } from '../lib/pass.js';
import Field from '../public/Field.jsx';
import { latin } from '../public/check.js';

const read = async (source, w, h) => {
  const { default: jsQR } = await import('jsqr');
  const k = Math.min(1, 900 / Math.max(w, h));
  const c = document.createElement('canvas');
  [c.width, c.height] = [Math.round(w * k), Math.round(h * k)];
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(source, 0, 0, c.width, c.height);
  return jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data;
};

/** Checks a guest in by camera, by a photo of the pass, or by its six digits. */
export default function Scan({ guests, onGuest, onClose }) {
  const { t } = useApp();
  const video = useRef(null);
  const stream = useRef(null);
  const busy = useRef(false);
  const [on, setOn] = useState(false);
  const [code, setCode] = useState('');
  const [note, setNote] = useState(null);
  const latest = useRef(null);

  const stop = () => {
    stream.current?.getTracks().forEach((x) => x.stop());
    stream.current = null;
    setOn(false);
  };
  const take = async (text) => {
    const r = readPass(text, guests);
    if (r.bad) return setNote({ bad: true, text: r.bad });
    stop();
    setCode('');
    const problem = await onGuest(r.guest);
    return setNote(problem ? { bad: true, text: problem } : { name: r.guest.name });
  };
  latest.current = take;
  useEffect(() => () => stream.current?.getTracks().forEach((x) => x.stop()), []);
  useEffect(() => {
    if (!on) return undefined;
    video.current.srcObject = stream.current;
    video.current.play().catch(() => {});
    const timer = setInterval(async () => {
      const v = video.current;
      if (busy.current || !v?.videoWidth) return;
      busy.current = true;
      const text = await read(v, v.videoWidth, v.videoHeight).catch(() => null);
      busy.current = false;
      if (text && stream.current) latest.current(text);
    }, 180);
    return () => clearInterval(timer);
  }, [on]);

  const camera = async () => {
    setNote(null);
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setOn(true);
    } catch {
      setNote({ bad: true, text: 'دوربین اینجا باز نشد. عکس کارت را بفرستید یا کد را بنویسید.' });
    }
  };
  const photo = async (e) => {
    const [file] = e.target.files;
    e.target.value = '';
    if (!file) return;
    try {
      const image = await createImageBitmap(file);
      const text = await read(image, image.width, image.height);
      if (text) take(text);
      else setNote({ bad: true, text: 'کد QR در این عکس پیدا نشد. از نزدیک‌تر عکس بگیرید.' });
    } catch {
      setNote({ bad: true, text: 'این عکس باز نشد.' });
    }
  };
  return (
    <Sheet label={t('ثبت ورود مهمان')} onClose={onClose}>
      <div className="scan">
        <h2>{t('ثبت ورود مهمان')}</h2>
        {on && (
          <div className="finder">
            <video ref={video} muted playsInline aria-label={t('تصویر دوربین')} />
          </div>
        )}
        <div className="ways">
          <button type="button" className="cta dark" onClick={on ? stop : camera}>
            {t(on ? 'بستن دوربین' : 'اسکن با دوربین')}
          </button>
          <label className="ghost file">
            <Icon name="cam" />
            {t('عکس از کارت')}
            <input type="file" accept="image/*" onChange={photo} />
          </label>
        </div>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            take(code);
          }}
        >
          <Field
            label="یا کد شش‌رقمی کارت"
            icon="lock"
            className="code"
            inputMode="numeric"
            dir="ltr"
            autoComplete="off"
            value={code}
            onChange={(e) => setCode(latin(e.target.value).replace(/\D/g, '').slice(0, 6))}
          />
          <button type="submit" className="cta quiet" disabled={code.length < 6}>
            {t('ثبت با کد')}
          </button>
        </form>
        <p role="status" className={note ? (note.bad ? 'bad' : 'done') : undefined}>
          {note && (note.name ? t('ورود ثبت شد:') + ' ' + t(note.name) : t(note.text))}
        </p>
      </div>
    </Sheet>
  );
}

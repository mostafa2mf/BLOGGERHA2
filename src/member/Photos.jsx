import { useRef, useState } from 'react';
import { Icon, useApp } from '../lib/app.jsx';
import { useWords } from '../lib/kit.jsx';
import { smaller } from '../lib/media.js';
import { Cover } from './Explore.jsx';
import { gate } from './server.js';

/** Up to five photos in the member's own folder. */
export default function Photos({ paths, folder, onChange }) {
  const { t, n } = useWords();
  const { say } = useApp();
  const [busy, setBusy] = useState(false);
  const file = useRef(null);
  const add = async (e) => {
    const files = [...e.target.files].slice(0, 5 - paths.length);
    e.target.value = '';
    setBusy(true);
    const fresh = [];
    for (const f of files) {
      try {
        const { data, error } = await gate.keep(await smaller(f), folder);
        if (error) say(error);
        else fresh.push(data);
      } catch {
        say('این عکس باز نشد. یک عکس دیگر انتخاب کن.');
      }
    }
    onChange([...paths, ...fresh]);
    setBusy(false);
  };
  return (
    <div className="shots" aria-busy={busy}>
      {paths.map((p, i) => (
        <button key={p} type="button" aria-label={`${t('برداشتن عکس')} ${n(i + 1)}`} onClick={() => onChange(paths.filter((x) => x !== p))}>
          <Cover path={p} />
        </button>
      ))}
      {paths.length < 5 && (
        <button type="button" className="add-shot" aria-label={t('افزودن عکس')} disabled={busy} onClick={() => file.current.click()}>
          <Icon name="cam" />
          {busy ? t('در حال فرستادن') : `${n(paths.length)} / ${n(5)}`}
        </button>
      )}
      <input ref={file} type="file" accept="image/*" multiple hidden onChange={add} />
    </div>
  );
}

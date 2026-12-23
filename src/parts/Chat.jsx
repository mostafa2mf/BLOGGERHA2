import { useEffect, useRef } from 'react';
import { Icon, Shell, art, useApp, useSpace, Pic } from '../lib/app.jsx';

/** One conversation with support. Blogger and business use the same one. */
export default function Chat({ id, title, seed, topics }) {
  const { t, lang } = useApp();
  const [s, set] = useSpace(id, { sent: [], draft: '' });
  const end = useRef(null);
  const box = useRef(null);
  const all = seed.concat(s.sent);
  useEffect(() => {
    if (s.sent.length) end.current?.scrollIntoView({ block: 'end' });
  }, [s.sent.length]);
  const push = (m) => set({ sent: s.sent.concat([{ me: true, time: 'همین حالا', ...m }]), draft: m.src ? s.draft : '' });
  const send = () => s.draft.trim() && push({ text: s.draft.trim() });
  return (
    <Shell id={id} sub={t('پشتیبانی بلاگرها')} title={t(title)}>
      <div className="chat">
        <div className="log" role="log" aria-label={t('پیام‌ها')} tabIndex={0}>
          {all.map((m, i) => (
            <div key={i} className={m.me ? 'me' : undefined}>
              {m.src && <Pic src={m.src} alt={t('عکس پیوست')} />}
              {m.text && <p>{t(m.text)}</p>}
              <small>{t((m.me ? 'تو، ' : 'پشتیبانی، ') + m.time)}</small>
            </div>
          ))}
          <span ref={end} />
        </div>
        <div className="composer">
          <div className="chips" role="group" aria-label={t('موضوع پیام')}>
            {topics.map(([name, text]) => (
              <button
                key={name}
                type="button"
                aria-pressed={false}
                onClick={() => {
                  set({ draft: t(text) + ' ' });
                  box.current?.focus();
                }}
              >
                {t(name)}
              </button>
            ))}
          </div>
          <div className="write">
            <button type="button" className="round" aria-label={t('پیوست عکس')} onClick={() => push({ src: art.cafe })}>
              <Icon name="cam" />
            </button>
            <textarea
              id="draft"
              ref={box}
              rows={1}
              aria-label={t('پیام')}
              placeholder={t('پیامت را بنویس')}
              dir="auto"
              value={s.draft}
              onChange={(e) => set({ draft: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send();
              }}
            />
            <button type="button" className="cta" disabled={!s.draft.trim()} onClick={send} lang={lang}>
              {t('ارسال')}
            </button>
          </div>
        </div>
      </div>
    </Shell>
  );
}

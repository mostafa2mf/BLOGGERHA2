import { useContext, useEffect, useRef, useState } from 'react';
import { Icon, Office, useApp } from '../lib/app.jsx';
import { useWords } from '../lib/kit.jsx';
import { fa } from '../lib/text.js';
import { LONGEST, smaller, useRecorder } from '../lib/media.js';

const clock = (s) => fa(`${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`);

/** One voice message. Its address is asked for only when it is played. */
export function Voice({ url, path, seconds = 0 }) {
  const { t } = useApp();
  const real = useContext(Office);
  const [src, setSrc] = useState(url);
  const [on, setOn] = useState(false);
  const [at, setAt] = useState(0);
  const [bad, setBad] = useState(false);
  const box = useRef(null);
  const wish = useRef(false);
  useEffect(() => {
    if (src && wish.current) box.current.play().catch(() => setBad(true));
    wish.current = false;
  }, [src]);
  const flip = async () => {
    const a = box.current;
    if (on) return a.pause();
    // one voice at a time
    document.querySelectorAll('audio').forEach((x) => x !== a && x.pause());
    setBad(false);
    if (src) return a.play().catch(() => setBad(true));
    wish.current = true;
    const found = /^(data|blob):/.test(path) ? path : await real?.sound(path);
    if (!found) return setBad(true);
    return setSrc(found);
  };
  return (
    <div className="voice">
      <button type="button" className="round" aria-label={t(on ? 'مکث' : 'پخش ویس')} onClick={flip}>
        <Icon name={on ? 'pause' : 'play'} />
      </button>
      <input
        type="range"
        min={0}
        max={seconds || 1}
        step="any"
        value={Math.min(at, seconds || 1)}
        style={{ '--p': (100 * Math.min(at, seconds || 1)) / (seconds || 1) + '%' }}
        aria-label={t('جای پخش')}
        aria-valuetext={t(clock(at))}
        onChange={(e) => {
          setAt(+e.target.value);
          if (src) box.current.currentTime = +e.target.value;
        }}
      />
      <time>{t(clock(on || at ? at : seconds))}</time>
      <audio
        ref={box}
        src={src}
        preload="metadata"
        onPlay={() => setOn(true)}
        onPause={() => setOn(false)}
        onEnded={() => setAt(0)}
        onTimeUpdate={(e) => setAt(e.target.currentTime)}
        onError={() => {
          // a private address lasts five minutes; the next press asks for a new one
          setBad(true);
          if (!url) setSrc(undefined);
        }}
      />
      {bad && <span role="alert">{t('ویس پخش نشد. دوباره بزن.')}</span>}
    </div>
  );
}

function Photo({ url, path }) {
  const { t } = useApp();
  const real = useContext(Office);
  const [src, setSrc] = useState(url || (/^(data|blob):/.test(path) ? path : ''));
  useEffect(() => {
    let gone = false;
    if (!src && path) Promise.resolve(real?.picture(path)).then((u) => !gone && setSrc(u || null));
    return () => {
      gone = true;
    };
  }, [src, path, real]);
  if (src === null) return <span>{t('عکس باز نشد')}</span>;
  if (!src) return <span className="photo-wait" />;
  return <img src={src} alt={t('عکس پیوست')} />;
}

/** The messages of one conversation and the box to answer with text, a photo or a voice. */
export default function Talk({ messages, mine, me, onSend, topics = [], label = 'پیام', children, tall }) {
  const { t, time, comma } = useWords();
  const { say } = useApp();
  const [draft, setDraft] = useState('');
  const [photo, setPhoto] = useState(null);
  const [out, setOut] = useState([]);
  const log = useRef(null);
  const box = useRef(null);
  const file = useRef(null);
  const tape = useRecorder(say);
  const near = useRef(true);
  const sending = useRef(new Set());
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const count = messages.length + out.length;
  useEffect(() => {
    // stay at the newest message unless the reader has scrolled up
    if (!near.current) return;
    if (tall) log.current.scrollTo(0, log.current.scrollHeight);
    else if (count) log.current.lastElementChild?.scrollIntoView({ block: 'end' });
  }, [count, tall]);

  const deliver = async (m) => {
    if (!alive.current || sending.current.has(m.token)) return;
    sending.current.add(m.token);
    setOut((all) => all.map((x) => (x.token === m.token ? { ...x, bad: '' } : x)));
    try {
      const problem = await onSend(m.pack);
      if (!alive.current) return;
      if (problem) setOut((all) => all.map((x) => (x.token === m.token ? { ...x, bad: problem } : x)));
      else setOut((all) => all.filter((x) => x.token !== m.token));
    } catch {
      // Keep the same idempotency token and original attachments for an explicit retry.
      if (alive.current) setOut((all) => all.map((x) => (x.token === m.token ? { ...x, bad: 'پیام فرستاده نشد. دوباره بزن.' } : x)));
    } finally { sending.current.delete(m.token); }
  };
  const send = () => {
    const body = draft.trim();
    const voice = tape.state === 'done' ? tape.clip : null;
    if (!body && !photo && !voice) return;
    const token = crypto.randomUUID();
    const pack = { token, body, image: photo?.blob, voice: voice?.blob, seconds: voice?.seconds };
    const m = { token, body, photo: photo?.url, seconds: voice?.seconds, voice: voice && URL.createObjectURL(voice.blob), pack };
    near.current = true;
    setOut((all) => [...all, m]);
    setDraft('');
    setPhoto(null);
    if (voice) tape.drop();
    deliver(m);
  };
  const pick = async (e) => {
    const [f] = e.target.files;
    e.target.value = '';
    if (!f) return;
    try {
      const blob = await smaller(f, me === 'sample' ? 900 : 1600);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      say('این عکس باز نشد. یک عکس دیگر انتخاب کن.');
    }
  };
  const recording = tape.state === 'on';
  return (
    <>
      <div
        className={tall ? 'log office-log' : 'log'}
        role="log"
        aria-label={t('پیام‌ها')}
        tabIndex={0}
        ref={log}
        onScroll={(e) => {
          const x = e.currentTarget;
          near.current = x.scrollHeight - x.scrollTop - x.clientHeight < 90;
        }}
      >
        {messages.map((m) => (
          <div key={m.id} className={mine(m) ? 'me' : undefined}>
            {m.image && <Photo path={m.image} />}
            {m.voice && <Voice path={m.voice} seconds={m.voice_seconds} />}
            {m.body && <p dir="auto">{me === 'sample' ? t(m.body) : m.body}</p>}
            <small>
              {mine(m) ? t('تو') : t(m.sender_name || 'پشتیبانی')}
              {comma}
              {time(m.created_at)}
              {mine(m) && m.read_at && comma + t('دیده شد')}
            </small>
          </div>
        ))}
        {out.map((m) => (
          <div key={m.token} className="me going">
            {m.photo && <Photo url={m.photo} />}
            {m.voice && <Voice url={m.voice} seconds={m.seconds} />}
            {m.body && <p dir="auto">{m.body}</p>}
            {m.bad ? (
              <span role="alert" className="unsent">
                {t(m.bad)}
                <button type="button" onClick={() => deliver(m)}>
                  {t('دوباره')}
                </button>
                <button type="button" onClick={() => setOut((all) => all.filter((x) => x !== m))}>
                  {t('حذف')}
                </button>
              </span>
            ) : (
              <small>{t('در حال فرستادن')}</small>
            )}
          </div>
        ))}
      </div>
      {children}
      <div className={tall ? 'reply' : 'composer'}>
        {topics.length > 0 && (
          <div className="chips" role="group" aria-label={t('موضوع پیام')}>
            {topics.map(([name, text]) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  setDraft(t(text));
                  box.current?.focus();
                }}
              >
                {t(name)}
              </button>
            ))}
          </div>
        )}
        {photo && (
          <div className="ready">
            <img src={photo.url} alt={t('عکس پیوست')} />
            <button type="button" className="ghost" onClick={() => setPhoto(null)}>
              {t('برداشتن عکس')}
            </button>
          </div>
        )}
        {tape.state === 'done' && (
          <div className="ready">
            <Voice key={tape.clip.url} url={tape.clip.url} seconds={tape.clip.seconds} />
            <button type="button" className="ghost" onClick={tape.drop}>
              {t('حذف ویس')}
            </button>
          </div>
        )}
        {recording ? (
          <div className="write taping">
            <button type="button" className="round" aria-label={t('لغو ضبط')} onClick={tape.drop}>
              <Icon name="close" />
            </button>
            <div role="timer" aria-label={t('در حال ضبط')}>
              <time>{t(clock(tape.seconds))}</time>
              <span aria-hidden="true">
                {tape.levels.map((v, i) => (
                  <i key={i} style={{ height: 4 + v * 26 }} />
                ))}
              </span>
              {tape.seconds >= LONGEST - 15 && <small>{t('نزدیک پایان')}</small>}
            </div>
            <button type="button" className="cta" onClick={tape.stop}>
              {t('پایان ضبط')}
            </button>
          </div>
        ) : (
          <form
            className="write"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input ref={file} type="file" accept="image/*" hidden onChange={pick} />
            <button type="button" className="round" aria-label={t('پیوست عکس')} onClick={() => file.current.click()}>
              <Icon name="cam" />
            </button>
            <textarea
              id="draft"
              ref={box}
              rows={1}
              maxLength={4000}
              dir="auto"
              aria-label={t(label)}
              placeholder={t(label === 'پاسخ' ? 'پاسخت را بنویس' : 'پیامت را بنویس')}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send();
              }}
            />
            {draft.trim() || photo || tape.state === 'done' ? (
              <button type="submit" className="cta">
                {t('ارسال')}
              </button>
            ) : (
              <button type="button" className="round mic" aria-label={t('ضبط ویس')} disabled={tape.state === 'ask'} onClick={tape.start}>
                <Icon name="mic" />
              </button>
            )}
          </form>
        )}
      </div>
    </>
  );
}

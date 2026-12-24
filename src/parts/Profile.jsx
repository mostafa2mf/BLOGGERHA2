import { Shell, useApp, useSignOut, useSpace } from '../lib/app.jsx';

export function Switch({ on, onFlip, children }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="switch-row" onClick={onFlip}>
      <span>{children}</span>
      <i aria-hidden="true" />
    </button>
  );
}

const NEWS = [
  ['meet', 'قرارها و یادآوری'],
  ['chat', 'پیام پشتیبانی'],
  ['news', 'فرصت‌ها و خبرها'],
];

export default function Profile({ id, title, fields, init, aside }) {
  const { t, say, look, setLook } = useApp();
  const signOut = useSignOut();
  const [s, set] = useSpace(id, {
    form: null,
    saved: null,
    app: { meet: true, chat: true, news: true },
    mail: { meet: true, chat: true, news: false },
    two: true,
    kicked: false,
  });
  const now = s.form || init;
  const base = s.saved || init;
  const dirty = Object.keys(init).some((k) => now[k] !== base[k]);
  const missing = fields.filter(([k]) => !String(now[k]).trim());
  const put = (k) => (e) => set({ form: { ...now, [k]: e.target.value } });
  return (
    <Shell id={id} sub={t('پروفایل و امنیت')} title={t(title)}>
      <div className="profile">
        <div>
          <section>
            <h2>{t('مشخصات')}</h2>
            <p className="muted">{t('تغییرها بعد از بررسی مدیر دیده می‌شوند.')}</p>
            <div className="fields">
              {fields.map(([k, label, options]) => (
                <label key={k}>
                  <span>{t(label)}</span>
                  {Array.isArray(options) ? (
                    <select id={k} value={now[k]} onChange={put(k)}>
                      {options.map((o) => (
                        <option key={o} value={o}>
                          {t(o)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={k}
                      type={options || 'text'}
                      min={options ? 0 : undefined}
                      inputMode={options ? 'numeric' : undefined}
                      dir={options || k === 'page' ? 'ltr' : 'auto'}
                      aria-invalid={!String(now[k]).trim()}
                      value={t(String(now[k]))}
                      onChange={put(k)}
                    />
                  )}
                </label>
              ))}
            </div>
            {missing.length > 0 && <p className="bad">{t('این بخش نباید خالی باشد:') + ' ' + missing.map((m) => t(m[1])).join(t('، '))}</p>}
            {dirty && (
              <div className="ways">
                <button
                  type="button"
                  className="cta"
                  disabled={missing.length > 0}
                  onClick={() => {
                    set({ saved: now });
                    say('تغییرها در صف بررسی مدیر است.', () => set({ saved: s.saved }));
                  }}
                >
                  {t('فرستادن برای بررسی')}
                </button>
                <button type="button" className="ghost" onClick={() => set({ form: s.saved })}>
                  {t('لغو تغییرها')}
                </button>
              </div>
            )}
            {!dirty && s.saved && <p className="done">{t('تغییرها در صف بررسی مدیر است.')}</p>}
          </section>

          <section>
            <h2>{t('ظاهر')}</h2>
            <div className="chips" role="group" aria-label={t('ظاهر')}>
              {[
                ['auto', 'مثل دستگاه'],
                ['light', 'حالت روشن'],
                ['dark', 'حالت تیره'],
              ].map(([k, name]) => (
                <button key={k} type="button" aria-pressed={look === k} onClick={() => setLook(k)}>
                  {t(name)}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2>{t('اعلان‌ها')}</h2>
            <table className="channels">
              <thead>
                <tr>
                  <th scope="col">{t('درباره')}</th>
                  <th scope="col">{t('در برنامه')}</th>
                  <th scope="col">{t('ایمیل')}</th>
                </tr>
              </thead>
              <tbody>
                {NEWS.map(([k, name]) => (
                  <tr key={k}>
                    <th scope="row">{t(name)}</th>
                    {['app', 'mail'].map((c) => (
                      <td key={c}>
                        <label>
                          <input
                            type="checkbox"
                            checked={s[c][k]}
                            onChange={() => set({ [c]: { ...s[c], [k]: !s[c][k] } })}
                            aria-label={t(name) + ' ' + t(c === 'app' ? 'در برنامه' : 'ایمیل')}
                          />
                        </label>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section>
            <h2>{t('امنیت حساب')}</h2>
            <Switch on={s.two} onFlip={() => set({ two: !s.two })}>
              {t('ورود دو مرحله‌ای با اپ رمزساز')}
            </Switch>
            <div className="line">
              <span>{t('آیفون، تهران، همین دستگاه')}</span>
              <button type="button" className="ghost" onClick={signOut}>
                {t('خروج از حساب')}
              </button>
            </div>
            {!s.kicked && (
              <div className="line">
                <span>{t('کروم روی ویندوز، سه روز پیش')}</span>
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    set({ kicked: true });
                    say('آن دستگاه از حساب خارج شد.');
                  }}
                >
                  {t('بیرون کردن')}
                </button>
              </div>
            )}
          </section>
        </div>
        {aside(now, t)}
      </div>
    </Shell>
  );
}

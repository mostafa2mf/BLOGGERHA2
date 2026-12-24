import { Link, useApp, useSpace } from '../lib/app.jsx';
import Frame from './Frame.jsx';
import { live } from '../lib/server.js';
import LiveStatus from './LiveStatus.jsx';
import MailCode from './MailCode.jsx';
import { EMPTY } from './Register.jsx';

export default function Status() {
  return live ? <LiveStatus /> : <SampleStatus />;
}

function SampleStatus() {
  const { t, spaces, setSpaces, go, setRole } = useApp();
  const [s, set] = useSpace('signup', { f: EMPTY, sent: false, mailed: false });
  const answer = (spaces.admin?.log || []).find((l) => l.id === 8)?.what;
  const state = !s.sent
    ? 'none'
    : !s.mailed
      ? 'mail'
      : !answer
        ? 'wait'
        : answer === 'تأیید شد'
          ? 'active'
          : answer === 'رد شد'
            ? 'refused'
            : 'fix';
  const at = { none: -1, mail: 1, wait: 2, fix: 2, refused: 2, active: 4 }[state];
  const again = () => {
    setSpaces((all) => ({
      ...all,
      admin: { ...all.admin, log: (all.admin?.log || []).filter((l) => l.id !== 8) },
      signup: { ...all.signup, sent: false, mailed: false, step: 0 },
    }));
    go('/register/' + s.role);
  };
  const TITLE = {
    none: 'هنوز ثبت‌نام نکرده‌ای',
    mail: 'ایمیلت را تأیید کن',
    wait: 'درخواستت در صف بررسی است',
    active: 'عضویتت فعال شد',
    fix: 'یک بخش باید اصلاح شود',
    refused: 'عضویت پذیرفته نشد',
  };
  return (
    <Frame title="وضعیت عضویت" plain>
      <div className="status" data-role={s.role || 'blogger'}>
        <h1 aria-live="polite">{t(TITLE[state])}</h1>
        {state !== 'none' && (
          <ol className="track four">
            {['ثبت‌نام', 'تأیید ایمیل', 'بررسی', 'فعال'].map((name, i) => (
              <li key={name} className={i <= at ? 'on' : undefined} aria-current={i === at ? 'step' : undefined}>
                {t(name)}
              </li>
            ))}
          </ol>
        )}
        <div className="paper">
          {state === 'none' && (
            <>
              <p>{t('بعد از ثبت‌نام، مرحله درخواستت را همین‌جا می‌بینی.')}</p>
              <div className="ways">
                <Link to="/register/blogger" className="cta dark">
                  {t('ثبت‌نام بلاگر')}
                </Link>
                <Link to="/register/business" className="cta dark">
                  {t('ثبت‌نام کسب‌وکار')}
                </Link>
              </div>
            </>
          )}
          {state === 'mail' && (
            <>
              <p>{t(s.f.email ? 'کد تأیید به این نشانی می‌رود:' : 'کد تأیید به ایمیلی که نوشتی می‌رود.')}</p>
              {s.f.email && (
                <p className="big" dir="ltr">
                  {s.f.email}
                </p>
              )}
              <MailCode onDone={() => set({ mailed: true })} onChange={again} />
            </>
          )}
          {state === 'wait' && (
            <>
              <p className="big" dir="auto">
                {s.f.name}
              </p>
              <p>{t('اطلاعاتت رسید. نتیجه همین‌جا و با ایمیل اعلام می‌شود و تا آن وقت کاری لازم نیست.')}</p>
            </>
          )}
          {state === 'active' && (
            <>
              <p>{t('خوش آمدی. حالا می‌توانی وارد پنلت شوی.')}</p>
              <button
                type="button"
                className="cta dark"
                onClick={() => {
                  setRole(s.role);
                  go('/' + s.role);
                }}
              >
                {t('ورود به پنل')}
              </button>
            </>
          )}
          {state === 'fix' && (
            <>
              <p>{t('اطلاعاتت را مرور کن و دوباره بفرست. چیزهایی که نوشته‌ای سر جایشان است.')}</p>
              <button type="button" className="cta dark" onClick={again}>
                {t('اصلاح و ارسال دوباره')}
              </button>
            </>
          )}
          {state === 'refused' && <p>{t('این درخواست با شرایط عضویت جور نبود.')}</p>}
        </div>
      </div>
    </Frame>
  );
}

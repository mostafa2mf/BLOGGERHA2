import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Office, Shell, useApp } from '../lib/app.jsx';
import { State, useLoad } from '../lib/kit.jsx';
import Talk from '../parts/Talk.jsx';
import Visits from '../parts/Visits.jsx';
import { gate, leave, useMember, write } from './server.js';
import { tidy } from './words.js';
import { BloggerHome as BH, BusinessHome as WH } from './Home.jsx';
import Offers from './Explore.jsx';
import Plans from './Campaigns.jsx';
import Builder from './NewCampaign.jsx';
import File from './File.jsx';

const FOR_BLOGGER = [
  ['تغییر ساعت قرار', 'سلام. می‌خواهم ساعت این قرار عوض شود:'],
  ['اعتراض به امتیاز', 'سلام. به امتیاز این همکاری اعتراض دارم:'],
  ['مشکل ورود', 'سلام. هنگام ورود این خطا را می‌بینم:'],
];
const FOR_BUSINESS = [
  ['تأیید آفر', 'سلام. درباره تأیید این آفر سؤال دارم:'],
  ['بلاگر نیامد', 'سلام. این بلاگر سر قرار نیامد:'],
  ['تغییر تاریخ', 'سلام. می‌خواهیم تاریخ این آفر عوض شود:'],
];

const PLACE = [
  [/collaborations|invites/, { blogger: '/blogger/invites', business: '/business/campaigns' }],
  [/campaigns/, { blogger: '/blogger/explore', business: '/business/campaigns' }],
  [/messages/, { blogger: '/blogger/messages', business: '/business/messages' }],
  [/profile/, { blogger: '/blogger/profile', business: '/business/profile' }],
];

/** Gives a screen the signed-in member, their files, news and badges. */
function room(Screen, props) {
  return function Room() {
    const { me, sample } = useMember();
    if (!me?.id || me.status !== 'ACTIVE' || !['BLOGGER', 'BUSINESS'].includes(me.role)) return null;
    // Recreate all account-owned state when role, identity or live/sample mode changes.
    return <Scoped key={JSON.stringify([me.id, me.role, !!sample])} me={me} sample={sample} />;
  };
  function Scoped({ me, sample }) {
    const { path } = useApp();
    const area = me.role === 'BUSINESS' ? 'business' : 'blogger';
    const [notes, setNotes] = useState([]);
    const [unread, setUnread] = useState(0);
    const [noticeUnread, setNoticeUnread] = useState(0);
    const id = me.id;
    const active = useRef(false);
    const turn = useRef(0);
    const flight = useRef(false);
    const load = useCallback(async (background = false) => {
      if (!active.current || (background === true && flight.current)) return;
      const mine = ++turn.current;
      flight.current = true;
      try {
        let news,letters,exact;
        if (sample) [news,letters]=await Promise.all([gate.act('notifications'),gate.read(`messages?select=id&read_at=is.null&sender_id=neq.${id}&limit=20`)]);
        else {
          const result=await gate.run('member_notice_state_v1');
          const data=result?.data;
          if (result?.error || !Array.isArray(data?.notes) || !Number.isSafeInteger(data.notice_unread)||data.notice_unread<0 || !Number.isSafeInteger(data.chat_unread)||data.chat_unread<0) return;
          news={data:data.notes}; exact=data;
        }
        if (!active.current || mine !== turn.current) return;
        if (!news?.error && Array.isArray(news?.data))
          setNotes(
            news.data.slice(0, 12).map((x) => ({
              id: x.id,
              text: tidy(x.body),
              read: !!x.read_at,
              to: (PLACE.find(([re]) => re.test(x.route || '')) || PLACE[/کمپین|آفر/.test(x.body) ? 1 : 0])[1][area],
            })),
          );
        if (exact) {setNoticeUnread(exact.notice_unread);setUnread(exact.chat_unread);}
        else if (!news?.error && Array.isArray(news?.data)) setNoticeUnread(news.data.filter(x => !x.read_at).length);
        if (!letters?.error && Array.isArray(letters?.data)) setUnread(letters.data.length);
      } catch {
        // A transient failure leaves this account's previously loaded information visible.
      } finally {
        if (mine === turn.current) flight.current = false;
      }
    }, [id, area,sample]);
    useEffect(() => {
      active.current = true;
      load();
      const refresh = () => !document.hidden && load(true);
      const timer = setInterval(refresh, 20000);
      window.addEventListener('online', refresh);
      document.addEventListener('visibilitychange', refresh);
      return () => {
        active.current = false;
        ++turn.current;
        flight.current = false;
        clearInterval(timer);
        window.removeEventListener('online', refresh);
        document.removeEventListener('visibilitychange', refresh);
      };
    }, [load, path]);
    const value = useMemo(
      () => ({
        ...gate,
        me,
        sample,
        notes,
        noticeUnread,
        badges: { BloggerChat: unread, BusinessChat: unread },
        leave,
        readNotes: async () => {
          if (!active.current) return;
          try {
            const { error } = await gate.act('notifications_read');
            if (!error && active.current) load();
          } catch { /* stay unread until the server acknowledges */ }
        },
      }),
      [me, sample, notes, unread, noticeUnread, load],
    );
    // the last render while signing out
    if (!me) return null;
    return (
      <Office.Provider value={value}>
        <Screen me={me} reload={load} {...props} />
      </Office.Provider>
    );
  };
}

function Meetings({ me }) {
  const { t } = useApp();
  return (
    <Shell id="Invites" sub={t('از درخواست تا عکس')} title={t('قرارهای من')}>
      <Visits role={me.role} />
    </Shell>
  );
}

/** The one conversation a member has: with the office. */
function Letters({ me, id, topics, reload }) {
  const { t } = useApp();
  const { sample } = useMember();
  const talk = useLoad(() => gate.act('chat_get'), JSON.stringify([me.id, me.role, !!sample]));
  const { again } = talk;
  const messages = talk.data?.messages || [];
  const fresh = messages.filter((m) => m.sender_id !== me.id && !m.read_at).map((m) => m.id).join('|');
  const reading = useRef(false);
  const looking = useRef(false);
  useEffect(() => {
    let gone = false;
    const read = async () => {
      if (!fresh || document.hidden || reading.current) return;
      reading.current = true;
      try {
        const { error } = await gate.act('chat_read');
        if (!gone && !error) { reload(); await again(); }
      } catch { /* retry only while visible */ }
      finally { reading.current = false; }
    };
    read();
    document.addEventListener('visibilitychange', read);
    return () => { gone = true; document.removeEventListener('visibilitychange', read); };
  }, [fresh, reload, again, talk.data]);
  useEffect(() => {
    const look = async () => {
      if (document.hidden || looking.current) return;
      looking.current = true;
      try { await again(); } catch { /* wait for next poll */ }
      finally { looking.current = false; }
    };
    const timer = setInterval(look, 4000);
    window.addEventListener('online', look);
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(timer);
      window.removeEventListener('online', look);
      document.removeEventListener('visibilitychange', look);
    };
  }, [again]);
  return (
    <Shell id={id} sub={t('پشتیبانی بلاگرها')} title={t('گفتگو با پشتیبانی')}>
      <div className="chat">
        <Talk
          me={sample ? 'sample' : me.id}
          messages={messages.map((m) => (m.sender_id === me.id ? m : { ...m, sender_name: 'پشتیبانی' }))}
          mine={(m) => m.sender_id === me.id}
          topics={topics}
          onSend={async (m) => {
            const { error } = await write(m);
            if (!error) await again();
            return error || '';
          }}
        >
          <State from={talk} empty={!messages.length && 'سلام. هر سؤالی داری همین‌جا بنویس، عکس بفرست یا ویس بگذار.'} />
        </Talk>
      </div>
    </Shell>
  );
}

export const BloggerHome = room(BH);
export const Explore = room(Offers);
export const BloggerVisits = room(Meetings);
export const BloggerTalk = room(Letters, { id: 'BloggerChat', topics: FOR_BLOGGER });
export const BloggerFile = room(File);
export const BusinessHome = room(WH);
export const Campaigns = room(Plans);
export const NewCampaign = room(Builder);
export const BusinessTalk = room(Letters, { id: 'BusinessChat', topics: FOR_BUSINESS });
export const BusinessFile = room(File);

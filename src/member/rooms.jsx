import { useCallback, useEffect, useMemo, useState } from 'react';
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
    const { path } = useApp();
    const area = me?.role === 'BUSINESS' ? 'business' : 'blogger';
    const [notes, setNotes] = useState([]);
    const [unread, setUnread] = useState(0);
    const id = me?.id;
    const load = useCallback(async () => {
      if (!id) return;
      const [news, letters] = await Promise.all([gate.act('notifications'), gate.read(`messages?select=id&read_at=is.null&sender_id=neq.${id}&limit=20`)]);
      if (Array.isArray(news.data))
        setNotes(
          news.data.slice(0, 12).map((x) => ({
            id: x.id,
            text: tidy(x.body),
            read: !!x.read_at,
            to: (PLACE.find(([re]) => re.test(x.route || '')) || PLACE[/کمپین|آفر/.test(x.body) ? 1 : 0])[1][area],
          })),
        );
      if (Array.isArray(letters.data)) setUnread(letters.data.length);
    }, [id, area]);
    useEffect(() => {
      load();
      const timer = setInterval(() => !document.hidden && load(), 20000);
      return () => clearInterval(timer);
    }, [load, path]);
    const value = useMemo(
      () => ({
        ...gate,
        me,
        sample,
        notes,
        badges: { BloggerChat: unread, BusinessChat: unread },
        leave,
        readNotes: async () => {
          await gate.act('notifications_read');
          load();
        },
      }),
      [me, sample, notes, unread, load],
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
  const talk = useLoad(() => gate.act('chat_get'), 'once');
  const { again } = talk;
  const messages = talk.data?.messages || [];
  const fresh = messages.filter((m) => m.sender_id !== me.id && !m.read_at).length;
  useEffect(() => {
    if (fresh && !document.hidden) gate.act('chat_read').then(reload);
  }, [fresh, reload]);
  useEffect(() => {
    const look = () => !document.hidden && again();
    const timer = setInterval(look, 4000);
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(timer);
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

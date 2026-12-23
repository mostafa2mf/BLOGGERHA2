import { art } from '../lib/art.js';
import Chat from '../parts/Chat.jsx';

const SEED = [
  { me: true, text: 'سلام. تعداد فالوورم بیشتر شده ولی هنوز فرصت‌های قبلی را می‌بینم.', time: 'دیروز، ۱۶:۱۰' },
  { me: false, text: 'سلام نیلوفر. یک عکس از صفحه پروفایلت بفرست تا عدد را به‌روز کنیم.', time: 'دیروز، ۱۶:۳۲' },
  { me: true, text: 'فرستادم.', src: art.cafe, time: 'دیروز، ۱۶:۴۰' },
  { me: false, text: 'آمار فالوور جدیدت ثبت شد و از امروز فرصت‌های بیشتری می‌بینی.', time: 'دیروز، ۱۷:۰۵' },
];
const TOPICS = [
  ['تغییر ساعت قرار', 'سلام. می‌خواهم ساعت این قرار عوض شود:'],
  ['اعتراض به امتیاز', 'سلام. به امتیاز این همکاری اعتراض دارم:'],
  ['مشکل ورود', 'سلام. هنگام ورود این خطا را می‌بینم:'],
];

export default function BloggerChat() {
  return <Chat id="BloggerChat" title="پشتیبانی جواب داد" seed={SEED} topics={TOPICS} />;
}

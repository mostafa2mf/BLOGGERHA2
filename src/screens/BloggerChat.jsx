import Chat from '../parts/Chat.jsx';

export const TOPICS = [
  ['تغییر ساعت قرار', 'سلام. می‌خواهم ساعت این قرار عوض شود:'],
  ['اعتراض به امتیاز', 'سلام. به امتیاز این همکاری اعتراض دارم:'],
  ['مشکل ورود', 'سلام. هنگام ورود این خطا را می‌بینم:'],
];

export default function BloggerChat() {
  return <Chat id="BloggerChat" user="nilou" title="گفتگو با پشتیبانی" topics={TOPICS} />;
}

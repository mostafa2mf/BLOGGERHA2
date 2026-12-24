import Chat from '../parts/Chat.jsx';

export const TOPICS = [
  ['تأیید کمپین', 'سلام. درباره تأیید این کمپین سؤال دارم:'],
  ['بلاگر نیامد', 'سلام. این بلاگر سر قرار نیامد:'],
  ['تغییر تاریخ', 'سلام. می‌خواهیم تاریخ این کمپین عوض شود:'],
];

export default function BusinessChat() {
  return <Chat id="BusinessChat" user="anar" title="گفتگو با پشتیبانی" topics={TOPICS} />;
}

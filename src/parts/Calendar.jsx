import { useState } from 'react';
import { Icon, Sheet, useApp } from '../lib/app.jsx';
import { saveFile } from '../lib/save.js';

const stamp = (d) => d.toISOString().replace(/[-:]|\.\d+/g, '');
const line = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');

/** Puts a visit in the phone's own calendar. `start` carries its time zone, so it is right wherever the phone is. */
export default function AddToCalendar({ title, where, start, hours = 2 }) {
  const { t, say } = useApp();
  const [open, setOpen] = useState(false);
  const from = new Date(start);
  const to = new Date(from.getTime() + hours * 36e5);
  const [name, place] = [t(title), t(where)];
  const google =
    'https://calendar.google.com/calendar/render?' +
    new URLSearchParams({ action: 'TEMPLATE', text: name, dates: stamp(from) + '/' + stamp(to), location: place });
  const file = async () => {
    const alarm = (before) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + line(name), 'TRIGGER:' + before, 'END:VALARM'];
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Bloggerha//Visit//FA',
      'BEGIN:VEVENT',
      'UID:' + stamp(from) + '@bloggerha.com',
      'DTSTAMP:' + stamp(new Date()),
      'DTSTART:' + stamp(from),
      'DTEND:' + stamp(to),
      'SUMMARY:' + line(name),
      'LOCATION:' + line(place),
      ...alarm('-P1D'),
      ...alarm('-PT2H'),
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ].join('\r\n');
    const ok = await saveFile('bloggerha-visit.ics', new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    if (ok !== null) say(ok ? 'فایل تقویم آماده است. بازش کن تا قرار اضافه شود.' : 'اینجا فایل ذخیره نشد. تقویم گوگل را امتحان کن.');
    setOpen(false);
  };
  return (
    <>
      <button type="button" className="cta quiet" onClick={() => setOpen(true)}>
        <Icon name="date" />
        {t('افزودن به تقویم')}
      </button>
      {open && (
        <Sheet label={t('افزودن به تقویم')} onClose={() => setOpen(false)}>
          <div className="pick">
            <h2>{t('افزودن به تقویم')}</h2>
            <p>{t('یادآوری یک روز و دو ساعت قبل هم در فایل هست.')}</p>
            <button type="button" className="cta dark" onClick={file}>
              {t('تقویم گوشی (آیفون و بقیه)')}
            </button>
            <a className="cta quiet" href={google} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
              {t('تقویم گوگل')}
            </a>
          </div>
        </Sheet>
      )}
    </>
  );
}

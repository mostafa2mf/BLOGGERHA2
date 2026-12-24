import { Icon, useApp } from '../lib/app.jsx';
import { saveFile } from '../lib/save.js';
import { xlsx } from '../lib/xlsx.js';

/** Excel file of what is on screen. Where files cannot be saved, the table goes to the clipboard, ready to paste. */
export default function Export({ name, sheets }) {
  const { t, say, lang } = useApp();
  const run = async () => {
    const book = sheets.map((s) => ({ name: t(s.name), rows: s.rows.map((r) => r.map((v) => (typeof v === 'number' ? v : t(v)))) }));
    const ok = await saveFile(`bloggerha-${name}.xlsx`, xlsx(book, lang === 'fa'));
    if (ok === null) return undefined;
    if (ok) return say('فایل اکسل آماده شد.');
    try {
      await navigator.clipboard.writeText(book.map((s) => s.rows.map((r) => r.join('\t')).join('\n')).join('\n\n'));
      return say('ذخیره نشد، ولی جدول کپی شد. در اکسل بچسبان.');
    } catch {
      return say('اینجا فایل ذخیره نشد. در مرورگر امتحان کن.');
    }
  };
  return (
    <button type="button" className="ghost export" onClick={run}>
      <Icon name="down" />
      {t('خروجی اکسل')}
    </button>
  );
}

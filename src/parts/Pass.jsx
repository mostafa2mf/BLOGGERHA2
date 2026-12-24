import qrcode from 'qrcode-generator';
import { Sheet, useApp } from '../lib/app.jsx';
import { codeOf, payload } from '../lib/pass.js';
import { fa } from '../lib/text.js';

export function Qr({ text, label }) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) if (qr.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
  // always black on white: scanners need the contrast in both colour modes
  return (
    <svg className="qr" viewBox={`0 0 ${n + 8} ${n + 8}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <path fill="#fff" d={`M0 0h${n + 8}v${n + 8}H0z`} />
      <path fill="#111" d={d} />
    </svg>
  );
}

/** The guest's entry pass for one visit. */
export default function Pass({ campaign, guest, title, when, where, used, onClose }) {
  const { t } = useApp();
  const code = codeOf(campaign, guest);
  return (
    <Sheet label={t('کارت ورود')} onClose={onClose}>
      <div className="pass-sheet">
        <h2>{t(title)}</h2>
        <p>{t(when)}</p>
        <p>{t(where)}</p>
        <Qr text={payload(campaign, guest)} label={t('کد QR ورود')} />
        <strong className="digits" dir="ltr">
          {t(fa(code.slice(0, 3) + ' ' + code.slice(3)))}
        </strong>
        <p role="status">{t(used ? 'ورودت ثبت شد. خوش بگذرد.' : 'هنگام رسیدن، همین صفحه را به مجموعه نشان بده.')}</p>
      </div>
    </Sheet>
  );
}

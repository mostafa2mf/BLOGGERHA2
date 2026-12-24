import { useState } from 'react';
import { Icon, useApp } from '../lib/app.jsx';
import Pass from '../parts/Pass.jsx';

/** Tomorrow's sample visit: campaign 2 of the café, in Tehran time. */
export const VISIT = {
  title: 'تجربه منوی زمستانی',
  where: 'کافه باغ انار، تهران، خیابان ایرانشهر',
  start: '2026-12-24T18:30:00+03:30',
};
export const CAMPAIGN = 2;
export const GUEST = 'نیلوفر رستگار';

export function usePass() {
  const { t, spaces, setSpaces } = useApp();
  const [open, setOpen] = useState(false);
  const show = () => {
    setOpen(true);
    setSpaces((all) => ({ ...all, blogger: { ...all.blogger, passSeen: true } }));
  };
  return {
    button: (
      <button type="button" className="cta dark" onClick={show}>
        <Icon name="qr" />
        {t('کارت ورود')}
      </button>
    ),
    sheet: open && (
      <Pass
        campaign={CAMPAIGN}
        guest={GUEST}
        title={VISIT.title}
        when="پنجشنبه ۳ دی، ساعت ۱۸:۳۰"
        where={VISIT.where}
        used={!!spaces.business?.arrived?.[GUEST]}
        onClose={() => setOpen(false)}
      />
    ),
  };
}

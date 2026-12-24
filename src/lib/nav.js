// Generated once from the approved design. Paths follow the project's own route list.
export const NAV = {
  blogger: {
    items: [
      {
        id: 'Blogger',
        icon: 'home',
        label: 'خانه',
        to: '/blogger',
      },
      {
        id: 'Explore',
        icon: 'look',
        label: 'فرصت‌ها',
        to: '/blogger/explore',
      },
      {
        id: 'Invites',
        icon: 'env',
        label: 'دعوت‌ها',
        to: '/blogger/invites',
      },
      {
        id: 'BloggerChat',
        icon: 'chat',
        label: 'پشتیبانی',
        to: '/blogger/messages',
      },
      {
        id: 'BloggerProfile',
        icon: 'user',
        label: 'پروفایل',
        to: '/blogger/profile',
      },
    ],
    notes: [
      {
        text: 'ساعت قرار باغ انار عوض شد. دوباره تأیید کن.',
        to: '/blogger/invites',
      },
      {
        text: 'پشتیبانی به پیامت جواب داد.',
        to: '/blogger/messages',
      },
      {
        text: 'دو عکس تا پایان ریویوی هتل ساحل مانده.',
        to: '/blogger/invites',
      },
    ],
  },
  business: {
    items: [
      {
        id: 'Business',
        icon: 'home',
        label: 'خانه',
        to: '/business',
      },
      {
        id: 'Campaigns',
        icon: 'flag',
        label: 'کمپین‌ها',
        to: '/business/campaigns',
      },
      {
        id: 'NewCampaign',
        icon: 'plus',
        label: 'کمپین تازه',
        to: '/business/campaigns/new',
      },
      {
        id: 'BusinessChat',
        icon: 'chat',
        label: 'پشتیبانی',
        to: '/business/messages',
      },
      {
        id: 'BusinessProfile',
        icon: 'user',
        label: 'پروفایل',
        to: '/business/profile',
      },
    ],
    notes: [
      {
        text: 'چهار بلاگر برای صبحانه آخر هفته درخواست داده‌اند.',
        to: '/business',
      },
      {
        text: 'ثبت حضور عصرانه پاییزی تا امشب باز است.',
        to: '/business/campaigns',
      },
    ],
  },
  admin: {
    items: [
      {
        id: 'Admin',
        icon: 'desk',
        label: 'میز تصمیم',
        to: '/admin/desk',
      },
      {
        id: 'Visits',
        icon: 'date',
        label: 'همکاری‌ها',
        to: '/admin/collaborations',
      },
      {
        id: 'Inbox',
        icon: 'chat',
        label: 'پیام‌ها',
        to: '/admin/messages',
      },
      {
        id: 'Members',
        icon: 'user',
        label: 'اعضا',
        to: '/admin/management',
      },
      {
        id: 'Stats',
        icon: 'bars',
        label: 'آمار',
        to: '/admin/stats',
      },
      {
        id: 'History',
        icon: 'hist',
        label: 'تاریخچه',
        to: '/admin/logs',
      },
    ],
    notes: [
      {
        text: 'پرونده شام افتتاح دو روز است در صف مانده.',
        to: '/admin/desk',
      },
      {
        text: 'ترانه سپهری سه ساعت است منتظر پاسخ است.',
        to: '/admin/messages',
      },
    ],
  },
};

import { PROTOTYPE_CITY, PROTOTYPE_NOW, PROTOTYPE_PERIOD } from './session';

const deepFreeze = (value) => {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.values(value).forEach(deepFreeze);
  return Object.freeze(value);
};

const entry = (action, title, url, options = {}) => ({
  action,
  title,
  url,
  ...options,
});

export const createHomeFixture = () =>
  deepFreeze({
    city: PROTOTYPE_CITY,
    displayCity: '白银市',
    period: PROTOTYPE_PERIOD,
    updatedAt: PROTOTYPE_NOW,
    departmentRole: '区发改委 · 数据员',
    updatedLabel: '数据更新至 2026年7月',
    unreadMessages: 3,
    hero: {
      eyebrow: '今日智报 / AI洞察',
      title: '工业投资保持稳健增长',
      summary:
        '受制造业扩能和技改项目带动，1—6月全市工业投资同比增长10.2%，高于固定资产投资增速。',
      date: '2026-07-27',
      cardLabel: '经济脉搏 · 1—6月',
      value: '1,258.4',
      metricLabel: '地区生产总值（亿元）',
      compareLabel: '同比',
      trend: '+6.8% ↑',
      action: entry('hero-analysis', '查看完整分析', '/pages/region/brief', {
        query: { periodValue: PROTOTYPE_PERIOD },
      }),
    },
    notification: entry('home-notification', '消息中心', '/pages/region/messages'),
    quickEntries: [
      entry('quick-sector', '专题数据', '/pages/region/indicators', {
        note: '聚焦重点领域',
        icon: 'bars',
        glyph: 'chart',
        tone: 'blue',
        query: { prototypeScene: 'sector' },
      }),
      entry('quick-department', '部门数据', '/pages/region/departments', {
        note: '多维部门洞察',
        icon: 'shop',
        glyph: 'building',
        tone: 'green',
      }),
      entry('quick-reporting', '填报进度', '/pages/region/reporting-progress', {
        note: '数据上报进度',
        icon: 'compose',
        glyph: 'clipboard',
        tone: 'orange',
        badge: '12待报',
      }),
      entry('quick-alerts', '数据预警', '/pages/region/alerts', {
        note: '指标异常提醒',
        icon: 'notification-filled',
        glyph: 'shield',
        tone: 'red',
        badge: '2高风险',
      }),
    ],
    announcement: entry(
      'home-announcement',
      '2026年上半年全市经济运行监测数据已发布，请各部门及时查看。',
      '/pages/region/announcement-detail',
      { date: '07-27', query: { noticeId: 'reporting-deadline' } },
    ),
    news: {
      more: entry('news-more', '更多', '/pages/region/news'),
      featured: entry(
        'news-featured',
        '市委常委会会议强调：全力以赴稳增长扩投资，推动高质量发展取得新成效',
        '/pages/region/news-detail',
        {
          badge: '要闻',
          date: '2026-07-27',
          summary: '加快重大项目建设进度，巩固经济回升向好势头。',
          image: '/static/regional/news-hero.png',
          query: { newsId: 'news-featured', prototypeScene: 'political-headline' },
        },
      ),
      secondary: [
        entry('news-secondary-1', '我市召开稳增长促发展经济调度会', '/pages/region/news-detail', {
          date: '07-26',
          query: { newsId: 'news-industrial-growth', prototypeScene: 'economic-news' },
        }),
        entry('news-secondary-2', '市发改委开展重点项目建设现场督导', '/pages/region/news-detail', {
          date: '07-25',
          query: { newsId: 'news-fixed-investment', prototypeScene: 'economic-news' },
        }),
      ],
    },
    focusCustomize: entry('focus-customize', '自定义', '/pages/region/indicators', {
      query: { prototypeScene: 'sector' },
    }),
    focusEntries: [
      entry('focus-economy', '经济态势', '/pages/region/sector-detail', {
        icon: 'bars',
        glyph: 'trend',
        tone: 'blue',
        query: { sector: 'economic-situation', prototypeScene: 'economic-situation' },
      }),
      entry('focus-industry', '工业发展', '/pages/region/sector-detail', {
        icon: 'gear-filled',
        glyph: 'factory',
        tone: 'blue',
        query: { sector: 'industry', prototypeScene: 'economic-situation' },
      }),
      entry('focus-projects', '重大项目', '/pages/region/indicators', {
        icon: 'shop',
        glyph: 'towers',
        tone: 'cyan',
        query: { prototypeScene: 'search-results', keyword: '重大项目' },
      }),
      entry('focus-environment', '生态环保', '/pages/region/indicators', {
        icon: 'map-pin',
        glyph: 'leaves',
        tone: 'green',
        query: { prototypeScene: 'search-results', keyword: '生态环保' },
      }),
      entry('focus-agriculture', '农业发展', '/pages/region/indicators', {
        icon: 'map',
        glyph: 'layers',
        tone: 'orange',
        query: { prototypeScene: 'search-results', keyword: '农业发展' },
      }),
      entry('focus-livelihood', '民生服务', '/pages/region/indicators', {
        icon: 'staff',
        glyph: 'people',
        tone: 'orange',
        query: { prototypeScene: 'search-results', keyword: '民生服务' },
      }),
      entry('focus-government', '数字政府', '/pages/region/indicators', {
        icon: 'wallet',
        glyph: 'database',
        tone: 'purple',
        query: { prototypeScene: 'search-results', keyword: '数字政府' },
      }),
      entry('focus-all', '查看全部', '/pages/region/indicators', {
        icon: 'more-filled',
        glyph: 'layers',
        tone: 'gray',
        query: { prototypeScene: 'sector' },
      }),
    ],
    governance: entry('governance-banner', '数据要素 × 治理效能', '/pages/region/indicators', {
      note: '激活数据价值  提升治理能力  服务科学决策',
      query: { prototypeScene: 'sector' },
    }),
    reporting: { completed: 28, total: 40, rate: 70, onTime: 24, pending: 12, overdue: 4 },
    risks: { high: 2, medium: 5, normal: 25 },
    reportingProgress: entry(
      'service-reporting-progress',
      '进入进度',
      '/pages/region/reporting-progress',
    ),
    reportingRemind: entry(
      'service-reporting-remind',
      '一键催办',
      '/pages/region/report-reminder',
      { query: { prototypeScene: 'complete' } },
    ),
    alerts: entry('service-alerts', '数据预警', '/pages/region/alerts'),
    alertDetails: entry('service-alert-details', '查看预警详情', '/pages/region/alerts'),
    bottomNavigation: [
      entry('tab-home', '首页', '/pages/index/index', { icon: 'home-filled', active: true }),
      entry('tab-ai', 'AI问数', '/pages/region/ai-assistant', { icon: 'chat' }),
      entry('tab-profile', '我的', '/pages/index/user', { icon: 'person' }),
    ],
    headline: '工业增加值累计同比增长 6.8%，高于去年同期 0.7 个百分点。',
    metrics: [
      { code: 'gdp', name: '地区生产总值', value: '1296.5', unit: '亿元', trend: '+6.4%' },
      { code: 'industry', name: '工业增加值', value: '83.2', unit: '亿元', trend: '+6.8%' },
      { code: 'investment', name: '固定资产投资', value: '548.7', unit: '亿元', trend: '+8.5%' },
    ],
  });

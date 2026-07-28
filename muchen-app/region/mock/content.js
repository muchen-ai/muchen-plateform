export const createNewsFixture = () => ({
  categories: ['全部', '经济运行', '政策动态', '通知公告'],
  records: [
    {
      id: 'news-001',
      type: '经济运行',
      title: '兰州市上半年经济运行总体平稳',
      source: '兰州市统计局',
      publishedAt: '2026-07-22 08:30',
    },
    {
      id: 'notice-001',
      type: '通知公告',
      title: '关于 2026 年 6 月宏观指标填报截止时间的通知',
      source: '兰州市发展和改革委员会',
      publishedAt: '2026-07-21 16:00',
    },
  ],
});

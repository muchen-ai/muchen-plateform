const NEWS_HERO_IMAGE = '/static/regional/news-hero.png';

const freezeRecord = (record) => Object.freeze({ ...record });

export const createNewsFeedFixture = () => {
  const categories = Object.freeze(['全部', '时政要闻', '经济运行', '数据工作']);
  const featured = freezeRecord({
    id: 'news-featured',
    category: '时政要闻',
    badge: '要闻',
    title: '市委常委会会议强调：全力以赴稳增长扩投资',
    summary: '推动高质量发展取得新成效',
    publishedAt: '2026-07-27',
    source: '白银日报',
    image: NEWS_HERO_IMAGE,
    target: '/pages/region/news-detail',
    scene: 'political-headline',
  });
  const records = Object.freeze(
    [
      {
        id: 'news-industrial-growth',
        category: '经济运行',
        tag: '经济运行',
        tone: 'orange',
        title: '上半年全市规上工业增加值同比增长10.2%',
        publishedAt: '2026-07-26',
      },
      {
        id: 'news-fixed-investment',
        category: '数据工作',
        tag: '数据发布',
        tone: 'blue',
        title: '全市固定资产投资保持增长，重大项目建设加快推进',
        publishedAt: '2026-07-25',
      },
      {
        id: 'news-indicator-reporting',
        category: '数据工作',
        tag: '数据工作',
        tone: 'blue',
        title: '市发改委组织召开重点指标填报工作推进会',
        publishedAt: '2026-07-24',
      },
      {
        id: 'news-digital-government',
        category: '数据工作',
        tag: '数字政府',
        tone: 'blue',
        title: '白银市数字政府服务能力综合得分稳步提升',
        publishedAt: '2026-07-23',
      },
      {
        id: 'news-air-quality',
        category: '数据工作',
        tag: '生态环境',
        tone: 'blue',
        title: '上半年空气质量优良天数比例达89.6%',
        publishedAt: '2026-07-22',
      },
    ].map((record) =>
      freezeRecord({
        ...record,
        target: '/pages/region/news-detail',
        scene: 'economic-news',
      }),
    ),
  );

  return Object.freeze({ categories, featured, records });
};

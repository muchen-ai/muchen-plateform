import { PROTOTYPE_CITY, PROTOTYPE_NOW, PROTOTYPE_PERIOD } from './session';

export const createHomeFixture = () => ({
  city: PROTOTYPE_CITY,
  period: PROTOTYPE_PERIOD,
  updatedAt: PROTOTYPE_NOW,
  headline: '工业增加值累计同比增长 6.8%，高于去年同期 0.7 个百分点。',
  metrics: [
    { code: 'gdp', name: '地区生产总值', value: '1296.5', unit: '亿元', trend: '+6.4%' },
    { code: 'industry', name: '工业增加值', value: '83.2', unit: '亿元', trend: '+6.8%' },
    { code: 'investment', name: '固定资产投资', value: '548.7', unit: '亿元', trend: '+8.5%' },
  ],
  reporting: { completed: 38, total: 50, rate: 76 },
});

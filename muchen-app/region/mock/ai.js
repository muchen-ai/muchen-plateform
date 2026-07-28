export const createAiFixture = () => ({
  suggestedQuestions: [
    '分析本期工业增加值变化',
    '固定资产投资增速是否存在风险？',
    '本月有哪些填报任务即将逾期？',
  ],
  conversations: {
    indicator: {
      question: '分析本期工业增加值变化',
      answer: '2026 年 6 月工业增加值累计同比增长 6.8%，高于去年同期 0.7 个百分点。',
      sources: ['规模以上工业增加值月报', '兰州市统计局月度数据'],
    },
  },
});

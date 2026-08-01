const MAX_ROUTE_VALUE_LENGTH = 2048;
const MAX_QUESTION_LENGTH = 200;
const INDICATOR_DEFAULT_QUESTION = '白银市上半年GDP表现如何？';
const POLICY_DEFAULT_QUESTION = '数据共享责任部门有哪些更新要求？';
const FOLLOW_UP_DEFAULT_QUESTION = '哪个行业对GDP增长贡献最大？';

const headerTemplate = Object.freeze({
  title: 'AI问数',
  subtitle: '指标数据 × 政策知识库',
  connection: 'MCP已连接',
});

const summaryTemplate = Object.freeze({
  prefix: '2026年上半年白银市地区生产总值为',
  gdp: '1,258.4亿元',
  middle: '，同比增长',
  growth: '6.8%',
  suffix: '，高于全省平均0.6个百分点，位列全省第4。',
});

const statsTemplate = Object.freeze([
  Object.freeze({ label: 'GDP', value: '1,258.4亿' }),
  Object.freeze({ label: '同比', value: '+6.8%' }),
  Object.freeze({ label: '全省排名', value: '第4' }),
]);

const chartTemplate = Object.freeze({
  yLabels: Object.freeze(['8', '6', '4', '2', '0']),
  labels: Object.freeze(['25Q1', '25Q2', '25Q3', '25Q4', '26Q1', '26Q2']),
  values: Object.freeze([5.4, 5.7, 5.9, 6.1, 6.3, 6.8]),
});

const insightsTemplate = Object.freeze([
  '工业投资与重大项目形成增长支撑',
  '第二产业贡献2.6个百分点',
  '固定资产投资增速连续两月回落，需关注',
]);

const suggestionsTemplate = Object.freeze([
  Object.freeze({ id: 'industry', label: '哪个行业贡献最大？' }),
  Object.freeze({ id: 'year-over-year', label: '与去年同期相比有哪些变化？' }),
]);

const policyRequirementsTemplate = Object.freeze([
  Object.freeze({
    id: '01',
    title: '按期更新',
    detail: '月度指标原则上在次月规定日期前完成。',
  }),
  Object.freeze({
    id: '02',
    title: '口径一致',
    detail: '复合责任项应拆分为独立指标，并保留父级专题。',
  }),
  Object.freeze({
    id: '03',
    title: '异常说明',
    detail: '同比或环比变化超过阈值时须填写原因。',
  }),
  Object.freeze({
    id: '04',
    title: '可追溯',
    detail: '在线填报需同步上传来源或审核说明。',
  }),
]);

const policyMetaTemplate = Object.freeze([
  Object.freeze({ label: '适用部门', value: '23个责任部门' }),
  Object.freeze({ label: '执行时间', value: '2026-07-01起' }),
]);

const followUpChartTemplate = Object.freeze([
  Object.freeze({ label: '第一产业', width: 27 }),
  Object.freeze({ label: '第二产业', width: 100 }),
  Object.freeze({ label: '第三产业', width: 81 }),
]);

const followUpInsightsTemplate = Object.freeze([
  '制造业投资同比增长12.6%',
  '有色金属产业产值增长9.3%',
  '装备制造业增加值增长15.1%',
]);

const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key);

export const normalizeAiChatQuestion = (value) => {
  if (typeof value !== 'string') return '';

  const question = value.trim();
  if (
    question.length === 0 ||
    question.length > MAX_QUESTION_LENGTH ||
    /[\u0000-\u001f\u007f]/.test(question)
  ) {
    return '';
  }

  return question;
};

export const encodeAiChatQuestionForRoute = (value) => {
  const question = normalizeAiChatQuestion(value);
  return question ? encodeURIComponent(question) : '';
};

const readOwnQuestion = (options, fallbackQuestion) => {
  if (!options || typeof options !== 'object' || !hasOwn(options, 'question')) {
    return fallbackQuestion;
  }

  const value = options.question;
  if (typeof value !== 'string' || value.length > MAX_ROUTE_VALUE_LENGTH) {
    return fallbackQuestion;
  }

  try {
    return normalizeAiChatQuestion(decodeURIComponent(value)) || fallbackQuestion;
  } catch {
    const containsEncodedOctet = /%[0-9a-f]{2}/i.test(value);
    const isPercentOnly = /^%+$/.test(value);
    return containsEncodedOctet || isPercentOnly
      ? fallbackQuestion
      : normalizeAiChatQuestion(value) || fallbackQuestion;
  }
};

const cloneFrozenItems = (items) =>
  Object.freeze(items.map((item) => Object.freeze({ ...item })));

const createIndicatorAnswer = () =>
  Object.freeze({
    title: '综合结论',
    confidence: '可信度96%',
    summary: Object.freeze({ ...summaryTemplate }),
    stats: cloneFrozenItems(statsTemplate),
    chart: Object.freeze({
      yLabels: Object.freeze([...chartTemplate.yLabels]),
      labels: Object.freeze([...chartTemplate.labels]),
      values: Object.freeze([...chartTemplate.values]),
    }),
    insights: Object.freeze([...insightsTemplate]),
    evidenceLabel: '查看 6 条回答依据',
  });

const createPolicyAnswer = () =>
  Object.freeze({
    title: '政策知识回答',
    confidence: '可信度96%',
    introduction:
      '依据《白银市政务数据共享管理办法（2026年修订）》和本期责任清单，责任部门需落实以下更新要求：',
    requirements: cloneFrozenItems(policyRequirementsTemplate),
    meta: cloneFrozenItems(policyMetaTemplate),
    evidenceLabel: '查看 3 条回答依据',
  });

const createFollowUpAnswer = () =>
  Object.freeze({
    title: '行业贡献拆解',
    confidence: '可信度96%',
    summary: Object.freeze({
      prefix: '上半年第二产业对GDP增长的贡献最大，贡献约',
      strong: '2.6个百分点',
      suffix: '，其中制造业扩能和技术改造是主要来源。',
    }),
    chart: cloneFrozenItems(followUpChartTemplate),
    insights: Object.freeze([...followUpInsightsTemplate]),
    evidenceLabel: '查看 6 条回答依据',
  });

export const createAiChatFixture = (options = {}) => {
  const requestedScene =
    options && typeof options === 'object' && hasOwn(options, 'prototypeScene')
      ? options.prototypeScene
      : 'indicator-answer';
  const scene =
    requestedScene === 'indicator-answer' ||
    requestedScene === 'policy-answer' ||
    requestedScene === 'follow-up'
      ? requestedScene
      : 'indicator-answer';
  const isPolicyAnswer = scene === 'policy-answer';
  const isFollowUp = scene === 'follow-up';
  const fallbackQuestion = isPolicyAnswer
    ? POLICY_DEFAULT_QUESTION
    : isFollowUp
      ? FOLLOW_UP_DEFAULT_QUESTION
      : INDICATOR_DEFAULT_QUESTION;

  return Object.freeze({
    scene,
    header: Object.freeze({ ...headerTemplate }),
    ...(isFollowUp
      ? {
          previousConclusion: Object.freeze({
            label: '上一轮结论',
            text: '上半年GDP同比增长6.8%，高于全省平均0.6个百分点，位列全省第4。',
          }),
        }
      : {}),
    question: readOwnQuestion(options, fallbackQuestion),
    answer: isPolicyAnswer
      ? createPolicyAnswer()
      : isFollowUp
        ? createFollowUpAnswer()
        : createIndicatorAnswer(),
    suggestionTitle: isPolicyAnswer || isFollowUp ? '' : '继续追问',
    suggestions:
      isPolicyAnswer || isFollowUp
        ? Object.freeze([])
        : cloneFrozenItems(suggestionsTemplate),
    composer: Object.freeze({ placeholder: '继续追问...' }),
  });
};

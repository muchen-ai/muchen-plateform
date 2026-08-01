const MAX_ROUTE_VALUE_LENGTH = 2048;
const MAX_QUESTION_LENGTH = 200;
const DEFAULT_QUESTION = '白银市上半年GDP表现如何？';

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

const readOwnQuestion = (options) => {
  if (!options || typeof options !== 'object' || !hasOwn(options, 'question')) {
    return DEFAULT_QUESTION;
  }

  const value = options.question;
  if (typeof value !== 'string' || value.length > MAX_ROUTE_VALUE_LENGTH) {
    return DEFAULT_QUESTION;
  }

  try {
    return normalizeAiChatQuestion(decodeURIComponent(value)) || DEFAULT_QUESTION;
  } catch {
    const containsEncodedOctet = /%[0-9a-f]{2}/i.test(value);
    const isPercentOnly = /^%+$/.test(value);
    return containsEncodedOctet || isPercentOnly
      ? DEFAULT_QUESTION
      : normalizeAiChatQuestion(value) || DEFAULT_QUESTION;
  }
};

const cloneFrozenItems = (items) =>
  Object.freeze(items.map((item) => Object.freeze({ ...item })));

export const createAiChatFixture = (options = {}) => {
  const requestedScene =
    options && typeof options === 'object' && hasOwn(options, 'prototypeScene')
      ? options.prototypeScene
      : 'indicator-answer';
  const scene = requestedScene === 'indicator-answer' ? requestedScene : 'indicator-answer';

  return Object.freeze({
    scene,
    header: Object.freeze({ ...headerTemplate }),
    question: readOwnQuestion(options),
    answer: Object.freeze({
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
    }),
    suggestionTitle: '继续追问',
    suggestions: cloneFrozenItems(suggestionsTemplate),
    composer: Object.freeze({ placeholder: '继续追问...' }),
  });
};

const aiAssistantTemplate = Object.freeze({
  metrics: Object.freeze([
    Object.freeze({ icon: 'cicon-box', label: '281条责任项' }),
    Object.freeze({ icon: 'cicon-book', label: '政策知识库' }),
    Object.freeze({ icon: 'cicon-lock-o', label: '权限内回答' }),
  ]),
  suggestions: Object.freeze([
    Object.freeze({
      id: 'indicator',
      icon: 'cicon-album',
      title: '指标分析',
      prompt: '白银市上半年GDP表现如何？',
      scene: 'indicator-answer',
    }),
    Object.freeze({
      id: 'trend',
      icon: 'cicon-demo',
      title: '趋势对比',
      prompt: '本月规上工业与固定投资趋势',
      scene: 'indicator-answer',
    }),
    Object.freeze({
      id: 'risk',
      icon: 'cicon-warn-o',
      title: '风险研判',
      prompt: 'PM2.5环比异常的可能原因',
      scene: 'indicator-answer',
    }),
    Object.freeze({
      id: 'policy',
      icon: 'cicon-book',
      title: '政策问答',
      prompt: '数据共享责任部门有哪些更新要求？',
      scene: 'policy-answer',
    }),
  ]),
  recentQuestions: Object.freeze([
    Object.freeze({
      id: 'industry-gdp',
      question: '哪个行业对GDP增长贡献最大？',
      time: '今天 09:42',
      scene: 'indicator-answer',
    }),
    Object.freeze({
      id: 'july-reporting',
      question: '7月重点指标填报有哪些口径要求？',
      time: '昨天 16:18',
      scene: 'policy-answer',
    }),
  ]),
});

const MAX_ROUTE_VALUE_LENGTH = 2048;
const MAX_QUESTION_LENGTH = 200;

const getOwnString = (query, key) => {
  if (!Object.hasOwn(query, key)) return '';

  const value = query[key];
  return typeof value === 'string' && value.length <= MAX_ROUTE_VALUE_LENGTH ? value : '';
};

const cloneFrozenItems = (items) =>
  Object.freeze(items.map((item) => Object.freeze({ ...item })));

export const normalizeAiQuestion = (value) => {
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

export const encodeAiQuestionForRoute = (value) => {
  const question = normalizeAiQuestion(value);
  return question ? encodeURIComponent(question) : '';
};

export const createAiAssistantFixture = (options = {}) => {
  const query = options && typeof options === 'object' ? options : {};
  const questionId = getOwnString(query, 'questionId');
  const selectedSuggestion = aiAssistantTemplate.suggestions.find(
    (suggestion) => suggestion.id === questionId,
  );

  return Object.freeze({
    brand: 'AI问数',
    evidenceLabel: '依据',
    greeting: '你好，想了解哪些数据？',
    description: '支持指标库、历史数据和政策知识库的连续问答',
    placeholder: '输入问题，例如：上半年GDP表现如何？',
    metrics: cloneFrozenItems(aiAssistantTemplate.metrics),
    suggestionTitle: '你可以这样问',
    suggestions: cloneFrozenItems(aiAssistantTemplate.suggestions),
    recentTitle: '最近提问',
    clearLabel: '清空',
    recentQuestions: cloneFrozenItems(aiAssistantTemplate.recentQuestions),
    disclaimer: 'AI结果由指标数据与政策知识库生成，请结合业务口径审慎使用。',
    initialQuestion: selectedSuggestion?.prompt || '',
  });
};

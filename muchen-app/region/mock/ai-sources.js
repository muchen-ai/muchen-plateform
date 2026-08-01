const MAX_ROUTE_VALUE_LENGTH = 128;

const sourceTemplate = Object.freeze([
  Object.freeze({
    id: 'gdp',
    type: 'indicator',
    typeLabel: '指标数据',
    title: '地区生产总值（2026年上半年）',
    meta: '市统计局 · 更新于07-26',
    match: '匹配度 99%',
    iconClass: 'cicon-box',
    destination: Object.freeze({
      path: '/pages/region/indicator-detail',
      query: Object.freeze({
        prototypeScene: 'regional-gdp',
        code: 'GDP',
      }),
    }),
  }),
  Object.freeze({
    id: 'industry-structure',
    type: 'indicator',
    typeLabel: '指标数据',
    title: '三次产业增加值及增速',
    meta: '市统计局 · 更新于07-26',
    match: '匹配度 97%',
    iconClass: 'cicon-box',
    destination: Object.freeze({
      path: '/pages/region/indicator-detail',
      query: Object.freeze({
        prototypeScene: 'regional-gdp',
        code: 'INDUSTRY_STRUCTURE',
      }),
    }),
  }),
  Object.freeze({
    id: 'industrial-value-added',
    type: 'indicator',
    typeLabel: '指标数据',
    title: '规模以上工业增加值增速',
    meta: '市统计局 · 更新于07-25',
    match: '匹配度 95%',
    iconClass: 'cicon-box',
    destination: Object.freeze({
      path: '/pages/region/indicator-detail',
      query: Object.freeze({
        prototypeScene: 'regional-gdp',
        code: 'INDUSTRIAL_VALUE_ADDED',
      }),
    }),
  }),
  Object.freeze({
    id: 'fixed-asset-investment',
    type: 'indicator',
    typeLabel: '指标数据',
    title: '固定资产投资增长率',
    meta: '市统计局 · 更新于07-25',
    match: '匹配度 94%',
    iconClass: 'cicon-box',
    destination: Object.freeze({
      path: '/pages/region/indicator-detail',
      query: Object.freeze({
        prototypeScene: 'regional-gdp',
        code: 'FIXED_ASSET_INVESTMENT',
      }),
    }),
  }),
  Object.freeze({
    id: 'economic-analysis',
    type: 'policy',
    typeLabel: '政策资料',
    title: '白银市2026年上半年经济运行分析',
    meta: '市发展改革委 · 2026-07',
    match: '匹配度 91%',
    iconClass: 'cicon-book',
    destination: Object.freeze({
      path: '/pages/region/policy-detail',
      query: Object.freeze({
        prototypeScene: 'policy-source',
        sourceId: 'economic-analysis',
      }),
    }),
  }),
  Object.freeze({
    id: 'gdp-accounting',
    type: 'policy',
    typeLabel: '政策口径',
    title: '地区生产总值核算制度',
    meta: '国家统计局 · 2025版',
    match: '匹配度 89%',
    iconClass: 'cicon-book',
    destination: Object.freeze({
      path: '/pages/region/policy-detail',
      query: Object.freeze({
        prototypeScene: 'policy-source',
        sourceId: 'gdp-accounting',
      }),
    }),
  }),
]);

const headerTemplate = Object.freeze({
  title: '回答依据',
  subtitle: '可追溯的数据与知识来源',
  confidence: '可信度96%',
});

const summaryTemplate = Object.freeze({
  title: '本次回答引用6条依据',
  subtitle: '4条指标数据 · 2条政策与统计口径',
});

const noticeTemplate = Object.freeze({
  title: '权限与脱敏说明',
  description: '回答仅使用当前角色权限内的数据；涉及个人或敏感信息时自动脱敏，不进入模型训练。',
});

const readOwnDecodedString = (options, key, fallback = '') => {
  if (!options || typeof options !== 'object' || !Object.hasOwn(options, key)) {
    return fallback;
  }

  const value = options[key];
  if (typeof value !== 'string' || value.length > MAX_ROUTE_VALUE_LENGTH) {
    return fallback;
  }

  try {
    const decodedValue = decodeURIComponent(value).trim();
    if (
      decodedValue.length === 0 ||
      decodedValue.length > MAX_ROUTE_VALUE_LENGTH ||
      /[\u0000-\u001f\u007f]/.test(decodedValue)
    ) {
      return fallback;
    }
    return decodedValue;
  } catch {
    return fallback;
  }
};

const cloneSource = (source) =>
  Object.freeze({
    ...source,
    destination: Object.freeze({
      path: source.destination.path,
      query: Object.freeze({ ...source.destination.query }),
    }),
  });

export const createAiSourcesFixture = (options = {}) => {
  const requestedScene = readOwnDecodedString(options, 'prototypeScene', 'indicator');
  const requestedFocusSourceId = readOwnDecodedString(options, 'focusSourceId');
  const scene = ['indicator', 'policy-answer'].includes(requestedScene)
    ? requestedScene
    : 'indicator';
  const focusSourceId = sourceTemplate.some((source) => source.id === requestedFocusSourceId)
    ? requestedFocusSourceId
    : '';

  return Object.freeze({
    scene,
    focusSourceId,
    header: Object.freeze({ ...headerTemplate }),
    summary: Object.freeze({ ...summaryTemplate }),
    sources: Object.freeze(sourceTemplate.map((source) => cloneSource(source))),
    notice: Object.freeze({ ...noticeTemplate }),
  });
};

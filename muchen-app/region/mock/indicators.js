const freezeFixture = (value) => {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.values(value).forEach(freezeFixture);
  return Object.freeze(value);
};

export const normalizeIndicatorKeyword = (value) =>
  Array.from(String(value ?? '').trim()).slice(0, 64).join('');

const INDICATOR_ROUTE_RESERVED_PATTERN = /[:/?#[\]@!$&'()*+,;=%]/;

export const encodeIndicatorRouteKeyword = (value) => {
  const keyword = normalizeIndicatorKeyword(value);
  if (!INDICATOR_ROUTE_RESERVED_PATTERN.test(keyword)) return keyword;

  return encodeURIComponent(keyword).replace(/[!'()*]/g, (character) =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
};

export const decodeIndicatorRouteKeyword = (value) => {
  const routeValue = Array.from(String(value ?? '').trim()).slice(0, 768).join('');
  try {
    return normalizeIndicatorKeyword(decodeURIComponent(routeValue));
  } catch {
    return normalizeIndicatorKeyword(routeValue);
  }
};

export const readIndicatorOption = (options, key) =>
  options && typeof options === 'object' && Object.prototype.hasOwnProperty.call(options, key)
    ? options[key]
    : undefined;

const createSharedShell = () => ({
  header: {
    title: '全部数据',
    subtitle: '23个专题 · 281条责任项',
    searchPlaceholder: '搜索指标、板块或部门',
  },
  tabs: [
    { key: 'sector', label: '按板块' },
    { key: 'department', label: '按部门' },
  ],
});

const createSector = ({
  id,
  name,
  description,
  count,
  icon,
  color,
  descriptionLines = 1,
  detailScene = null,
}) => ({
  id,
  name,
  description,
  count,
  icon,
  color,
  descriptionLines,
  detailScene,
});

const createSectorFixture = () =>
  ({
    scene: 'sector',
    ...createSharedShell(),
    section: {
      title: '主题板块',
      totalLabel: '共8个一级板块',
    },
    sectors: [
      createSector({
        id: 'economic',
        name: '经济运行',
        description: '经济态势、工业发展、电力监测',
        count: 46,
        icon: 'trend',
        color: '#2c63ea',
        descriptionLines: 2,
        detailScene: 'economic-situation',
      }),
      createSector({
        id: 'investment',
        name: '项目投资',
        description: '重大项目、招商引资',
        count: 34,
        icon: 'building',
        color: '#3d9ed1',
      }),
      createSector({
        id: 'ecology',
        name: '生态安全',
        description: '生态环保、公共安全',
        count: 31,
        icon: 'leaf',
        color: '#56b8a5',
      }),
      createSector({
        id: 'rural',
        name: '乡村振兴',
        description: '农业、水务、林草保护',
        count: 36,
        icon: 'layers',
        color: '#f07641',
      }),
      createSector({
        id: 'livelihood',
        name: '民生保障',
        description: '民政、人社、教育、卫健',
        count: 58,
        icon: 'people',
        color: '#7656dc',
        descriptionLines: 2,
      }),
      createSector({
        id: 'culture',
        name: '文旅科技',
        description: '文化旅游、科技创新',
        count: 21,
        icon: 'spark',
        color: '#2d63e9',
      }),
      createSector({
        id: 'city',
        name: '城市治理',
        description: '市场、交通、12345热线',
        count: 37,
        icon: 'shield',
        color: '#49a3d2',
        descriptionLines: 2,
      }),
      createSector({
        id: 'government',
        name: '政务与关爱',
        description: '数字政府、结对关爱',
        count: 18,
        icon: 'database',
        color: '#7650dc',
      }),
    ],
  });

const createSearchResultsFixture = (keyword) => ({
  scene: 'search-results',
  ...createSharedShell(),
  keyword,
  section: {
    title: '搜索结果',
    totalLabel: '找到4项',
  },
  searchSummary: {
    relatedLabel: `与“${keyword}”相关`,
    count: 4,
    unitLabel: '个板块或指标',
  },
  results: [
    {
      id: 'economic-situation',
      title: '经济态势',
      meta: '专题板块',
      update: '46条责任项',
      icon: 'trend',
      color: '#2c63ea',
      destination: {
        path: '/pages/region/sector-detail',
        prototypeScene: 'economic-situation',
        sector: 'economic',
      },
    },
    {
      id: 'regional-gdp',
      title: '地区生产总值',
      meta: '市统计局 · 季度',
      update: '更新至2026年上半年',
      icon: 'bars',
      color: '#2c63ea',
      destination: {
        path: '/pages/region/indicator-detail',
        prototypeScene: 'regional-gdp',
        code: 'GDP',
      },
    },
    {
      id: 'public-budget-revenue',
      title: '一般公共预算收入',
      meta: '市财政局 · 月度',
      update: '更新至2026年6月',
      icon: 'database',
      color: '#2c63ea',
      destination: null,
    },
    {
      id: 'digital-government-score',
      title: '数字政府服务能力综合得分',
      meta: '市大数据中心 · 月度',
      update: '更新至2026年6月',
      icon: 'spark',
      color: '#2c63ea',
      destination: null,
    },
  ],
});

const createSearchEmptyFixture = (keyword) => ({
  scene: 'search-empty',
  ...createSharedShell(),
  keyword,
  emptyState: {
    title: '未找到相关数据',
    description: '请尝试其他指标、板块或部门名称',
    actionLabel: '清空搜索',
  },
});

const createDepartmentFixture = () => ({
  scene: 'department',
  ...createSharedShell(),
  header: {
    ...createSharedShell().header,
    subtitle: '按责任部门浏览指标资产',
  },
  section: {
    title: '责任部门',
    totalLabel: '共23个部门',
  },
  departments: [
    {
      id: 'statistics',
      name: '市统计局',
      description: '经济态势、人口就业',
      count: 27,
      icon: 'building',
      color: '#2568e9',
      destination: {
        path: '/pages/region/department-detail',
        prototypeScene: 'statistics-bureau',
      },
    },
    { id: 'development', name: '市发展改革委', description: '重大项目、经济运行', count: 25 },
    { id: 'industry', name: '市工业和信息化局', description: '工业发展、运行监测', count: 19 },
    { id: 'finance', name: '市财政局', description: '财政收支、政府债务', count: 11 },
    { id: 'environment', name: '市生态环境局', description: '空气、水、土壤环境', count: 15 },
    { id: 'agriculture', name: '市农业农村局', description: '农业发展、乡村振兴', count: 21 },
    { id: 'civil-affairs', name: '市民政局', description: '民政服务、结对关爱', count: 17 },
    { id: 'human-resources', name: '市人力资源社会保障局', description: '就业、社保、欠薪治理', count: 14 },
    { id: 'market', name: '市市场监督管理局', description: '市场主体、质量监管', count: 13 },
    { id: 'health', name: '市卫生健康委', description: '医疗资源、公共卫生', count: 12 },
    { id: 'culture', name: '市文化广电和旅游局', description: '游客接待、文旅消费', count: 10 },
    { id: 'big-data', name: '市大数据中心', description: '数字政府服务能力', count: 8 },
  ].map((department) => ({
    icon: 'building',
    color: '#2568e9',
    destination: null,
    ...department,
  })),
  footer: '另有市教育局、市水务局、市林草局、市科技局等11个责任部门',
});

export const createIndicatorsFixture = (options = {}) => {
  const requestedScene = readIndicatorOption(options, 'prototypeScene');
  const scene = ['search-results', 'search-empty', 'department'].includes(requestedScene)
    ? requestedScene
    : 'sector';
  if (scene === 'search-results') {
    const keyword = decodeIndicatorRouteKeyword(readIndicatorOption(options, 'keyword')) || '经济';
    return freezeFixture(createSearchResultsFixture(keyword));
  }
  if (scene === 'search-empty') {
    const keyword = decodeIndicatorRouteKeyword(readIndicatorOption(options, 'keyword')) || '不存在';
    return freezeFixture(createSearchEmptyFixture(keyword));
  }
  if (scene === 'department') return freezeFixture(createDepartmentFixture());
  return freezeFixture(createSectorFixture());
};

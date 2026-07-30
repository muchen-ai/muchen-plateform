const NEWS_DETAIL_HERO_IMAGE = '/static/regional/news-detail-hero.webp';

const freezeList = (records) => Object.freeze([...records]);
const freezeDefinition = (definition) =>
  Object.freeze({
    ...definition,
    titleLines: freezeList(definition.titleLines),
    paragraphs: freezeList(definition.paragraphs),
    tasks: freezeList(definition.tasks),
  });

const ARTICLE_DEFINITIONS = Object.freeze({
  'news-featured': freezeDefinition({
    id: 'news-featured',
    prototypeScene: 'political-headline',
    category: '时政要闻',
    title: '市委常委会会议强调：全力以赴稳增长扩投资，推动经济高质量发展',
    titleLines: ['市委常委会会议强调：全力以赴稳增', '长扩投资，推动经济高质量发展'],
    source: '白银日报',
    publishedAt: '2026-07-27 09:00',
    paragraphs: [
      '7月27日，市委常委会召开会议，分析上半年全市经济运行情况，研究部署下半年重点工作。会议强调，要坚定信心、攻坚克难，奋力完成全年经济社会发展目标任务。',
      '会议指出，上半年全市工业投资、重大项目和招商引资保持较快增长，经济运行呈现稳中向好的态势。要抓住政策机遇，强化要素保障，加快项目建设进度。',
    ],
    sectionTitle: '重点任务',
    tasks: [
      '持续抓好重点工业项目扩能和技术改造。',
      '强化固定资产投资运行调度，推动形成更多实物工作量。',
      '提升数据归集质量，以高质量数据支撑精准决策。',
    ],
    highlight: '坚持用数据说话、用数据决策、用数据管理、用数据创新。',
    closing: '会议还研究了生态环境、民生保障和安全生产等工作。',
  }),
  'news-industrial-growth': freezeDefinition({
    id: 'news-industrial-growth',
    prototypeScene: 'economic-news',
    category: '经济运行',
    title: '上半年全市规上工业增加值同比增长10.2%',
    titleLines: ['上半年全市规上工业增加值同比', '增长10.2%'],
    source: '白银市统计局',
    publishedAt: '2026-07-26 09:00',
    paragraphs: [
      '上半年，全市规模以上工业生产保持较快增长，工业增加值同比增长10.2%，重点行业和重点企业支撑作用持续增强。',
      '全市持续推进工业项目建设和企业技术改造，强化生产要素协调保障，工业经济运行的稳定性和韧性进一步提升。',
    ],
    sectionTitle: '增长亮点',
    tasks: [
      '重点监测行业生产运行总体平稳。',
      '新建和技改项目加快形成有效产能。',
      '持续做好重点企业运行调度和服务保障。',
    ],
    highlight: '工业增长动能持续积累，产业结构进一步优化。',
    closing: '下一步将持续跟踪重点行业走势，推动工业经济稳中提质。',
  }),
  'news-fixed-investment': freezeDefinition({
    id: 'news-fixed-investment',
    prototypeScene: 'economic-news',
    category: '数据发布',
    title: '全市固定资产投资保持增长，重大项目建设加快推进',
    titleLines: ['全市固定资产投资保持增长，', '重大项目建设加快推进'],
    source: '白银市发展改革委',
    publishedAt: '2026-07-25 09:00',
    paragraphs: [
      '上半年，全市固定资产投资保持稳定增长，重大项目建设加快推进，产业投资和基础设施投资形成有力支撑。',
      '各县区和有关部门强化项目全生命周期服务，及时协调解决用地、融资和施工组织等问题，推动更多项目形成实物工作量。',
    ],
    sectionTitle: '工作重点',
    tasks: [
      '加快在建重大项目施工进度。',
      '做好重点项目要素保障和跟踪服务。',
      '提高投资数据归集和审核质量。',
    ],
    highlight: '以重大项目提速增效支撑固定资产投资稳定增长。',
    closing: '全市将继续加强投资运行调度，推动储备项目尽快落地建设。',
  }),
  'news-indicator-reporting': freezeDefinition({
    id: 'news-indicator-reporting',
    prototypeScene: 'economic-news',
    category: '数据工作',
    title: '市发改委组织召开重点指标填报工作推进会',
    titleLines: ['市发改委组织召开重点指标填报', '工作推进会'],
    source: '白银市发展改革委',
    publishedAt: '2026-07-24 09:00',
    paragraphs: [
      '市发改委组织召开重点指标填报工作推进会，通报近期数据报送情况，研究解决口径衔接和数据审核中的具体问题。',
      '会议要求各责任单位严格执行统计制度，加强部门协同和数据校验，确保重点指标报送及时、准确、完整。',
    ],
    sectionTitle: '会议要求',
    tasks: [
      '压实指标填报和审核责任。',
      '统一数据口径并完善佐证材料。',
      '健全异常数据复核和反馈机制。',
    ],
    highlight: '用规范流程提升数据质量，用准确数据服务科学决策。',
    closing: '相关部门将持续开展业务指导，推动重点指标填报提质增效。',
  }),
  'news-digital-government': freezeDefinition({
    id: 'news-digital-government',
    prototypeScene: 'economic-news',
    category: '数字政府',
    title: '白银市数字政府服务能力综合得分稳步提升',
    titleLines: ['白银市数字政府服务能力综合', '得分稳步提升'],
    source: '白银市大数据管理局',
    publishedAt: '2026-07-23 09:00',
    paragraphs: [
      '近期监测结果显示，白银市数字政府服务能力综合得分稳步提升，政务服务事项网上可办率和跨部门协同效率持续提高。',
      '全市加快推进政务数据共享应用，优化线上办事流程，推动更多高频事项实现一次申报、并联办理和结果共享。',
    ],
    sectionTitle: '提升方向',
    tasks: [
      '持续优化高频政务服务事项。',
      '推进部门数据共享和业务协同。',
      '加强平台运行监测与安全保障。',
    ],
    highlight: '让数据多跑路，让群众和企业少跑腿。',
    closing: '全市将持续提升数字政府建设水平，增强政务服务获得感。',
  }),
  'news-air-quality': freezeDefinition({
    id: 'news-air-quality',
    prototypeScene: 'economic-news',
    category: '生态环境',
    title: '上半年空气质量优良天数比例达89.6%',
    titleLines: ['上半年空气质量优良天数比例', '达89.6%'],
    source: '白银市生态环境局',
    publishedAt: '2026-07-22 09:00',
    paragraphs: [
      '上半年，全市空气质量优良天数比例达到89.6%，主要污染物平均浓度持续改善，环境空气质量总体保持稳定。',
      '全市深入推进工业源、扬尘源和移动源协同治理，加强重点时段监测预警，及时落实污染过程应对措施。',
    ],
    sectionTitle: '治理措施',
    tasks: [
      '加强重点区域空气质量监测。',
      '推进工业企业污染深度治理。',
      '强化施工扬尘和移动源协同管控。',
    ],
    highlight: '坚持精准治污、科学治污、依法治污。',
    closing: '生态环境部门将持续巩固治理成效，守护白银蓝天。',
  }),
});

const cloneArticle = (definition, prototypeScene) =>
  Object.freeze({
    ...definition,
    prototypeScene,
    image: NEWS_DETAIL_HERO_IMAGE,
    titleLines: freezeList(definition.titleLines),
    paragraphs: freezeList(definition.paragraphs),
    tasks: freezeList(definition.tasks),
    disclaimer: '本文为原型演示内容，新闻结构与视觉用于产品设计展示。',
  });

export const createNewsDetailFixture = (options = {}) => {
  const query = options && typeof options === 'object' ? options : {};
  const newsId =
    Object.hasOwn(query, 'newsId') && typeof query.newsId === 'string' ? query.newsId : '';
  const requestedScene =
    Object.hasOwn(query, 'prototypeScene') && typeof query.prototypeScene === 'string'
      ? query.prototypeScene
      : '';
  const definition = Object.hasOwn(ARTICLE_DEFINITIONS, newsId)
    ? ARTICLE_DEFINITIONS[newsId]
    : ARTICLE_DEFINITIONS['news-featured'];
  const prototypeScene = requestedScene || definition.prototypeScene;

  return cloneArticle(definition, prototypeScene);
};

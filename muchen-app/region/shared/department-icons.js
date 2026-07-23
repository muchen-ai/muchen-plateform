const ICON_BASE = '/static/regional/icons';

const icon = (name) => `${ICON_BASE}/${name}.svg`;

const DEPARTMENT_ICON_RULES = Object.freeze([
  Object.freeze({ keywords: Object.freeze(['卫生', '卫健', '医疗', '医保', '医院']), icon: icon('health') }),
  Object.freeze({ keywords: Object.freeze(['教育', '学校']), icon: icon('education') }),
  Object.freeze({ keywords: Object.freeze(['水利', '水务']), icon: icon('water') }),
  Object.freeze({ keywords: Object.freeze(['财政']), icon: icon('fiscal') }),
  Object.freeze({ keywords: Object.freeze(['税务', '税收']), icon: icon('tax') }),
  Object.freeze({ keywords: Object.freeze(['金融', '银保']), icon: icon('finance') }),
  Object.freeze({ keywords: Object.freeze(['交通', '运输', '公路']), icon: icon('transport') }),
  Object.freeze({ keywords: Object.freeze(['住房', '住建', '建设', '城管']), icon: icon('housing') }),
  Object.freeze({ keywords: Object.freeze(['市场', '商务']), icon: icon('market') }),
  Object.freeze({ keywords: Object.freeze(['招商', '投资促进']), icon: icon('investment') }),
  Object.freeze({ keywords: Object.freeze(['农业', '农村', '粮食']), icon: icon('agriculture') }),
  Object.freeze({ keywords: Object.freeze(['自然资源', '生态', '环境', '林业']), icon: icon('environment') }),
  Object.freeze({ keywords: Object.freeze(['人社', '人力', '民政']), icon: icon('people') }),
  Object.freeze({ keywords: Object.freeze(['文化', '文旅', '旅游', '体育']), icon: icon('culture') }),
  Object.freeze({ keywords: Object.freeze(['统计']), icon: icon('statistics') }),
  Object.freeze({ keywords: Object.freeze(['发改', '发展改革']), icon: icon('development') }),
  Object.freeze({ keywords: Object.freeze(['工业', '工信', '科技']), icon: icon('industry') }),
  Object.freeze({ keywords: Object.freeze(['应急', '消防']), icon: icon('emergency') }),
  Object.freeze({ keywords: Object.freeze(['司法', '公安', '法院', '检察']), icon: icon('justice') }),
]);

const FALLBACK_ICONS = Object.freeze([
  icon('general-circle'),
  icon('general-diamond'),
  icon('general-grid'),
  icon('general-hexagon'),
]);

export const REGIONAL_SERVICE_ICONS = Object.freeze({
  brief: icon('brief'),
  alert: icon('alert'),
  notice: icon('notice'),
});

export const getDepartmentIcon = (departmentName = '') => {
  const normalizedName = String(departmentName).trim();
  const matchedRule = DEPARTMENT_ICON_RULES.find((rule) =>
    rule.keywords.some((keyword) => normalizedName.includes(keyword)),
  );
  if (matchedRule) return matchedRule.icon;

  const hash = Array.from(normalizedName).reduce(
    (total, character) => total + character.codePointAt(0),
    0,
  );
  return FALLBACK_ICONS[hash % FALLBACK_ICONS.length];
};

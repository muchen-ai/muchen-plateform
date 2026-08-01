const MAX_ROUTE_VALUE_LENGTH = 128;
const DEFAULT_SCENE = 'policy-source';
const DEFAULT_POLICY_ID = 'data-sharing-rules-2026';

const deepFreeze = (value) => {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.values(value).forEach(deepFreeze);
  return Object.freeze(value);
};

const template = deepFreeze({
  title: '白银市政务数据共享管理办法（2026年修订）',
  issuer: '白银市人民政府办公室',
  status: '现行有效',
  version: '2026修订版',
  publishDate: '2026-06-20',
  effectiveDate: '2026-07-01',
  updatedAt: '2026-07-25',
  hitArticle: '第18条',
  relatedArticle: '第21条',
  hitText:
    '各数据责任部门应当按照政务数据目录明确的更新频率、数据格式和共享方式，及时维护所负责数据。发现数据异常、缺失或口径变化的，应当在规定时限内完成核验并说明原因。',
  quoteLocation: '引用位置：第三章 数据归集与质量管理 · 第18条',
  relatedText: '在线填报数据应保留来源、审核记录和更新时间，实现全过程可追溯。',
  note: '文档通过MCP从政策知识库检索，原文版本和有效性已校验。',
});

const readOwnDecodedString = (options, key, fallback) => {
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

const normalizeExactValue = (value, expected) => (value === expected ? value : expected);

export const createPolicyDetailFixture = (options = {}) => {
  const prototypeScene = normalizeExactValue(
    readOwnDecodedString(options, 'prototypeScene', DEFAULT_SCENE),
    DEFAULT_SCENE,
  );
  const policyId = normalizeExactValue(
    readOwnDecodedString(options, 'policyId', DEFAULT_POLICY_ID),
    DEFAULT_POLICY_ID,
  );

  return deepFreeze({
    ...template,
    prototypeScene,
    policyId,
    metadata: [
      { label: '文件版本', value: template.version },
      { label: '发布日期', value: template.publishDate },
      { label: '执行日期', value: template.effectiveDate },
      { label: '知识库更新时间', value: template.updatedAt },
    ],
  });
};

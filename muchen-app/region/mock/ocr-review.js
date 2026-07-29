const summaryTemplate = Object.freeze({
  recognizedCount: 4,
  overallConfidence: 94,
  lowConfidenceCount: 1,
});

const correctedSummaryTemplate = Object.freeze({
  recognizedCount: 4,
  overallConfidence: 99,
  lowConfidenceCount: 0,
  correctionStatus: '人工校验完成',
});

const fieldTemplates = Object.freeze([
  Object.freeze({
    key: 'indicator',
    label: '指标名称',
    value: '工业投资完成额',
    confidence: 99,
    lowConfidence: false,
  }),
  Object.freeze({
    key: 'currentValue',
    label: '本期数值',
    value: '85640 万元',
    confidence: 98,
    lowConfidence: false,
  }),
  Object.freeze({
    key: 'yearOnYear',
    label: '同比增速',
    value: '8.4%',
    confidence: 76,
    lowConfidence: true,
  }),
  Object.freeze({
    key: 'period',
    label: '统计周期',
    value: '2026年上半年',
    confidence: 97,
    lowConfidence: false,
  }),
]);

const overlayTemplates = Object.freeze([
  Object.freeze({
    key: 'matched-row',
    label: '匹配第3行：工业投资完成额',
    left: 14.2,
    top: 40.8,
    width: 71.6,
    height: 7.1,
  }),
]);

const correctedFieldTemplates = Object.freeze(
  fieldTemplates.map((field) =>
    Object.freeze({
      ...field,
      lowConfidence: false,
      manuallyConfirmed: field.key === 'yearOnYear',
    }),
  ),
);

const createFixture = (summary, fields) =>
  Object.freeze({
    summary: Object.freeze({ ...summary }),
    fields: Object.freeze(fields.map((field) => Object.freeze({ ...field }))),
    overlays: Object.freeze(overlayTemplates.map((overlay) => Object.freeze({ ...overlay }))),
  });

export const createOcrReviewFixture = () => createFixture(summaryTemplate, fieldTemplates);

export const createCorrectedOcrReviewFixture = () =>
  createFixture(correctedSummaryTemplate, correctedFieldTemplates);

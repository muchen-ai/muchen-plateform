const DEMO_METRICS = Object.freeze([
  Object.freeze({
    code: 'industry-growth',
    label: '工业增加值',
    value: '6.8',
    unit: '%',
    comparisonLabel: '同比增长',
    yearOnYear: 6.8,
  }),
  Object.freeze({
    code: 'fixed-investment',
    label: '固定资产投资',
    value: '8.5',
    unit: '%',
    comparisonLabel: '同比增长',
    yearOnYear: 8.5,
  }),
  Object.freeze({
    code: 'retail-sales',
    label: '社会消费品零售总额',
    value: '5.4',
    unit: '%',
    comparisonLabel: '同比增长',
    yearOnYear: 5.4,
  }),
]);

const DEMO_PERIODS = Object.freeze([
  '2026-01',
  '2026-02',
  '2026-03',
  '2026-04',
  '2026-05',
  '2026-06',
]);

const DEMO_TREND_VALUES = Object.freeze([
  Object.freeze([3.4, 3.8, 5.2, 4.7, 4.9, 5.1]),
  Object.freeze([4.6, 5.1, 6.8, 6.2, 6.5, 6.9]),
  Object.freeze([6.2, 7.1, 9.2, 8.1, 9.3, 10.8]),
]);

const cloneMetric = (metric) => ({ ...metric });

const formatPeriodLabel = (periodValue = '') => {
  const [year, month] = String(periodValue).split('-');
  return year && month ? `${year}年${Number(month)}月` : String(periodValue);
};

const sourceItems = (brief = {}) => {
  const sectionItems = Array.isArray(brief.sections)
    ? brief.sections.flatMap((section) =>
        Array.isArray(section?.items)
          ? section.items.map((item) => ({ ...item, sectionTitle: section.title || '' }))
          : [],
      )
    : [];
  const metricItems = Array.isArray(brief.metrics)
    ? brief.metrics.map((item) => ({ ...item }))
    : [];
  return metricItems.length ? metricItems : sectionItems;
};

const normalizeMetric = (item = {}, index = 0) => ({
  code: item.code || item.indicatorCode || `brief-metric-${index + 1}`,
  label: item.label || item.name || item.indicatorName || `核心指标 ${index + 1}`,
  value: item.value,
  unit: item.unit || '',
  comparisonLabel: item.comparisonLabel || '同比增长',
  yearOnYear: item.yearOnYear ?? item.yoy ?? null,
});

const normalizeTrendSeries = (brief = {}, metrics = []) => {
  if (Array.isArray(brief.trendSeries) && brief.trendSeries.length) {
    return brief.trendSeries.map((series) => ({
      ...series,
      points: Array.isArray(series.points) ? series.points.map((point) => ({ ...point })) : [],
    }));
  }

  return metrics
    .filter((metric) => Array.isArray(metric.points) && metric.points.length)
    .map((metric, index) => ({
      code: metric.code || `brief-series-${index + 1}`,
      name: metric.label || metric.name || `指标 ${index + 1}`,
      points: metric.points.map((point) => ({ ...point })),
    }));
};

export function hasBriefContent(brief = {}) {
  return brief?.available !== false && sourceItems(brief).length > 0;
}

export function isAuthorizationResponse(response = {}) {
  const status = Number(response?.code ?? response?.statusCode ?? response?.status);
  return status === 401 || status === 403;
}

export function createDemoBrief(periodValue = '2026-06') {
  return {
    status: 'demo',
    isDemo: true,
    available: true,
    periodValue,
    periodLabel: formatPeriodLabel(periodValue),
    title: '兰州市经济运行简报',
    summary:
      '6月全市经济运行总体平稳，主要指标稳中有进。工业增长较快，投资持续扩大，消费市场保持活力。',
    metrics: DEMO_METRICS.map(cloneMetric),
    trendSeries: ['2024年', '2025年', '2026年'].map((name, seriesIndex) => ({
      code: `demo-${2024 + seriesIndex}`,
      name,
      points: DEMO_PERIODS.map((period, pointIndex) => ({
        periodValue: period,
        value: DEMO_TREND_VALUES[seriesIndex][pointIndex],
      })),
    })),
    sections: [
      {
        title: '指标口径',
        items: [
          { label: '工业增加值', value: '累计同比', unit: '' },
          { label: '固定资产投资', value: '累计同比', unit: '' },
          { label: '社会消费品零售总额', value: '累计同比', unit: '' },
        ],
      },
    ],
    sourceLabel: '数据来源：市统计局',
    updatedLabel: '数据日期：2026-07-23',
  };
}

export function createBriefPresentation(brief = {}, periodValue = '2026-06') {
  if (!hasBriefContent(brief)) return createDemoBrief(periodValue);

  const rawMetrics = sourceItems(brief);
  const metrics = rawMetrics.slice(0, 3).map(normalizeMetric);
  const summary =
    (typeof brief.summary === 'string' && brief.summary.trim()) ||
    (typeof brief.overview === 'string' && brief.overview.trim()) ||
    `本期共汇总 ${rawMetrics.length} 项指标，以下展示核心指标运行情况。`;

  return {
    ...brief,
    status: brief.status || 'ready',
    isDemo: false,
    available: true,
    periodValue,
    periodLabel: formatPeriodLabel(periodValue),
    title: brief.title || '区域经济运行简报',
    summary,
    metrics,
    trendSeries: normalizeTrendSeries(brief, rawMetrics),
    sections: Array.isArray(brief.sections)
      ? brief.sections.map((section) => ({
          ...section,
          items: Array.isArray(section.items) ? section.items.map((item) => ({ ...item })) : [],
        }))
      : [],
    sourceLabel:
      brief.sourceLabel || brief.source?.label || brief.dataSource || '数据来源：区域指标采集平台',
    updatedLabel:
      brief.updatedLabel || brief.source?.updatedLabel || formatPeriodLabel(periodValue),
  };
}

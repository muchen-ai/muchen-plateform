const MAX_SERIES = 3;
const MAX_POINTS = 6;

const normalizePoints = (trend = []) =>
  trend
    .filter(
      (point) =>
        point?.value !== null && point?.value !== undefined && String(point.value).trim() !== '',
    )
    .map((point) => ({
      periodValue: String(point?.periodValue || ''),
      value: Number(point?.value),
    }))
    .filter((point) => point.periodValue && Number.isFinite(point.value))
    .sort((left, right) => left.periodValue.localeCompare(right.periodValue))
    .slice(-MAX_POINTS);

export function createOverviewTrendSeries(details = []) {
  return details
    .map((detail) => ({
      code: String(detail?.code || ''),
      name: String(detail?.name || detail?.code || '指标趋势'),
      points: normalizePoints(detail?.trend),
    }))
    .filter((series) => series.code && series.points.length)
    .slice(0, MAX_SERIES);
}

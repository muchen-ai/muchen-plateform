const indicators = Object.freeze([
  Object.freeze({
    code: 'gdp',
    name: '地区生产总值',
    department: '市统计局',
    sector: '经济态势',
    value: '1296.5',
    unit: '亿元',
  }),
  Object.freeze({
    code: 'industry',
    name: '规模以上工业增加值',
    department: '市统计局',
    sector: '经济态势',
    value: '6.8',
    unit: '%',
  }),
  Object.freeze({
    code: 'investment',
    name: '固定资产投资增速',
    department: '市发改委',
    sector: '投资运行',
    value: '8.5',
    unit: '%',
  }),
]);

export const createIndicatorFixture = () => indicators.map((item) => ({ ...item }));

export const searchIndicatorFixture = (keyword = '') => {
  const normalizedKeyword = keyword.trim().toLowerCase();
  return createIndicatorFixture().filter((item) =>
    `${item.name}${item.code}${item.department}${item.sector}`
      .toLowerCase()
      .includes(normalizedKeyword),
  );
};

export const createSectorFixture = (sector = '经济态势') => ({
  name: sector,
  indicators: createIndicatorFixture().filter((item) => item.sector === sector),
});

export const createDepartmentFixture = (department = '市统计局') => ({
  name: department,
  indicators: createIndicatorFixture().filter((item) => item.department === department),
  reportingRate: 100,
});

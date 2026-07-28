const alertRecords = Object.freeze([
  Object.freeze({
    id: 'alert-001',
    level: 'urgent',
    title: '部分房地产项目去化周期延长',
    department: '兰州市住房和城乡建设局',
    occurredAt: '2026-07-22 09:36',
    status: 'pending',
  }),
  Object.freeze({
    id: 'alert-002',
    level: 'medium',
    title: '小微企业融资需求偏弱',
    department: '兰州市人民政府金融工作办公室',
    occurredAt: '2026-07-22 08:15',
    status: 'pending',
  }),
]);

export const createAlertFixture = () => ({
  records: alertRecords.map((record) => ({ ...record })),
});

export const submitAlertReceipt = (fixture, alertId, receipt) => ({
  ...fixture,
  records: fixture.records.map((record) =>
    record.id === alertId
      ? {
          ...record,
          status: 'disposed',
          disposedAt: '2026-07-22 10:08',
          receipt: { ...receipt },
        }
      : record,
  ),
});

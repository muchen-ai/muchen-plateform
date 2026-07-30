const reminderTemplate = Object.freeze({
  departments: Object.freeze([
    Object.freeze({
      id: 'housing',
      name: '市住房城乡建设局',
      detail: '2项逾期 · 3项待填',
      ownerCount: 2,
    }),
    Object.freeze({
      id: 'agriculture',
      name: '市农业农村局',
      detail: '1项逾期 · 7项待填',
      ownerCount: 2,
    }),
    Object.freeze({
      id: 'environment',
      name: '市生态环境局',
      detail: '3项待填',
      ownerCount: 1,
    }),
  ]),
  channels: Object.freeze([
    Object.freeze({
      id: 'in-app',
      name: '站内消息',
      description: '即时送达',
      icon: 'email',
    }),
    Object.freeze({
      id: 'sms',
      name: '短信通知',
      description: '发送至责任人',
      icon: 'chatbubble',
    }),
  ]),
  selectedDepartmentIds: Object.freeze(['housing', 'agriculture']),
  selectedChannelIds: Object.freeze(['in-app', 'sms']),
  previewMessage:
    '【区域智数看】您负责的2026年7月重点指标填报任务尚未完成，其中3项已逾期。请于2026年7月31日18:00前完成填报与核验。',
});

const cloneFrozenItems = (items) => Object.freeze(items.map((item) => Object.freeze({ ...item })));

const getOwnString = (query, key) =>
  Object.hasOwn(query, key) && typeof query[key] === 'string' ? query[key] : '';

const parseUniqueIds = (value) =>
  Object.freeze(
    [...new Set(value.split(',').map((item) => item.trim()))]
      .filter((item) => item.length > 0 && item.length <= 128)
      .slice(0, 50),
  );

export const createReportReminderFixture = (options = {}) => {
  const query = options && typeof options === 'object' ? options : {};
  const departments = cloneFrozenItems(reminderTemplate.departments);
  const channels = cloneFrozenItems(reminderTemplate.channels);
  const requestedDepartmentIds = parseUniqueIds(getOwnString(query, 'departmentIds'));
  const knownDepartmentIds = new Set(departments.map((department) => department.id));
  const validDepartmentIds = requestedDepartmentIds.filter((id) => knownDepartmentIds.has(id));
  const selectedDepartmentIds = Object.freeze(
    validDepartmentIds.length > 0
      ? [...validDepartmentIds]
      : [...reminderTemplate.selectedDepartmentIds],
  );
  const prototypeScene = getOwnString(query, 'prototypeScene');
  const showChannelError = prototypeScene === 'validation';
  const selectedChannelIds = Object.freeze(
    showChannelError ? [] : [...reminderTemplate.selectedChannelIds],
  );
  const sourceTaskIds = parseUniqueIds(getOwnString(query, 'taskIds'));
  const selectedOwnerCount = departments
    .filter((department) => selectedDepartmentIds.includes(department.id))
    .reduce((total, department) => total + department.ownerCount, 0);

  return Object.freeze({
    departments,
    channels,
    selectedDepartmentIds,
    selectedChannelIds,
    sourceTaskIds,
    showChannelError,
    preview: Object.freeze({
      message: reminderTemplate.previewMessage,
      selectedDepartmentCount: selectedDepartmentIds.length,
      selectedOwnerCount,
    }),
  });
};

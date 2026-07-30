const successTemplate = Object.freeze({
  departments: Object.freeze([
    Object.freeze({ id: 'housing', ownerCount: 2 }),
    Object.freeze({ id: 'agriculture', ownerCount: 2 }),
    Object.freeze({ id: 'environment', ownerCount: 1 }),
  ]),
  channels: Object.freeze([
    Object.freeze({ id: 'in-app', name: '站内消息' }),
    Object.freeze({ id: 'sms', name: '短信' }),
  ]),
  selectedDepartmentIds: Object.freeze(['housing', 'agriculture']),
  selectedChannelIds: Object.freeze(['in-app', 'sms']),
  sentAt: '2026-07-27 10:36',
});

const MAX_ROUTE_VALUE_LENGTH = 2048;

const getOwnString = (query, key) => {
  if (!Object.hasOwn(query, key)) return '';

  const value = query[key];
  return typeof value === 'string' && value.length <= MAX_ROUTE_VALUE_LENGTH ? value : '';
};

const parseUniqueIds = (value) =>
  Object.freeze(
    [...new Set(value.split(',').map((item) => item.trim()))]
      .filter((item) => item.length > 0 && item.length <= 128)
      .slice(0, 50),
  );

const normalizeSentAt = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(value);
  if (!match) return '';

  const [, rawYear, rawMonth, rawDay, rawHour, rawMinute] = match;
  const [year, month, day, hour, minute] = [rawYear, rawMonth, rawDay, rawHour, rawMinute].map(
    Number,
  );
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const isValid =
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth[month - 1] &&
    hour <= 23 &&
    minute <= 59;

  return isValid ? value : '';
};

export const createReminderSuccessFixture = (options = {}) => {
  const query = options && typeof options === 'object' ? options : {};
  const knownDepartments = new Map(
    successTemplate.departments.map((department) => [department.id, department]),
  );
  const knownChannels = new Map(successTemplate.channels.map((channel) => [channel.id, channel]));
  const departmentIds = parseUniqueIds(getOwnString(query, 'departmentIds')).filter((id) =>
    knownDepartments.has(id),
  );
  const channelIds = parseUniqueIds(getOwnString(query, 'channelIds')).filter((id) =>
    knownChannels.has(id),
  );
  const selectedDepartmentIds =
    departmentIds.length > 0 ? departmentIds : successTemplate.selectedDepartmentIds;
  const selectedChannelIds =
    channelIds.length > 0 ? channelIds : successTemplate.selectedChannelIds;
  const sentAt = normalizeSentAt(getOwnString(query, 'sentAt')) || successTemplate.sentAt;
  const ownerCount = selectedDepartmentIds.reduce(
    (total, id) => total + (knownDepartments.get(id)?.ownerCount || 0),
    0,
  );

  return Object.freeze({
    coveredDepartmentCount: selectedDepartmentIds.length,
    ownerCount,
    channelText: selectedChannelIds.map((id) => knownChannels.get(id).name).join('、'),
    sentAt,
  });
};

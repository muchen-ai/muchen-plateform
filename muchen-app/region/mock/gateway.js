import { createAiFixture } from './ai';
import { createAlertFixture, submitAlertReceipt as disposeAlert } from './alerts';
import { createMessageCenterFixture, createNewsFixture } from './content';
import {
  createDepartmentFixture,
  createIndicatorFixture,
  createSectorFixture,
  searchIndicatorFixture,
} from './data';
import { createHomeFixture } from './home';
import {
  createOcrFixture,
  createReportingFixture,
  saveReportDraft as persistReportDraft,
  submitReport as completeReport,
} from './reporting';

const resolveValue = async (factory) => factory();

export const PrototypeGateway = Object.freeze({
  getHome: () => resolveValue(createHomeFixture),
  searchData: (keyword) => resolveValue(() => searchIndicatorFixture(keyword)),
  getSector: (sector) => resolveValue(() => createSectorFixture(sector)),
  getDepartment: (department) => resolveValue(() => createDepartmentFixture(department)),
  getIndicator: (code) =>
    resolveValue(() => createIndicatorFixture().find((item) => item.code === code) || null),
  getMessages: () => resolveValue(createMessageCenterFixture),
  getNews: () => resolveValue(createNewsFixture),
  getReportingTasks: () => resolveValue(createReportingFixture),
  saveReportDraft: (fixture, draft) => resolveValue(() => persistReportDraft(fixture, draft)),
  recognizeDemoImage: () => resolveValue(createOcrFixture),
  submitReport: (fixture, taskId) => resolveValue(() => completeReport(fixture, taskId)),
  getReportingProgress: () =>
    resolveValue(() => ({ completed: 38, total: 50, rate: 76, overdue: 3 })),
  sendReminder: (payload) =>
    resolveValue(() => ({ ...payload, sentAt: '2026-07-22 09:36', status: 'sent' })),
  getAlerts: () => resolveValue(createAlertFixture),
  submitAlertReceipt: (fixture, alertId, receipt) =>
    resolveValue(() => disposeAlert(fixture, alertId, receipt)),
  getAiConversation: () => resolveValue(createAiFixture),
});

import { describe, expect, it } from 'vitest';
import {
  applyOcrToDraft,
  correctOcrResult,
  createAlertFixture,
  createDemoSession,
  createEmptyDraft,
  createOcrFixture,
  createReportingFixture,
  submitAlertReceipt,
  submitReport,
} from './index';

describe('deterministic prototype mock flows', () => {
  it('moves a task from pending to submitted without mutating the original fixture', () => {
    const before = createReportingFixture();
    const after = submitReport(before, 'task-2026-06-statistics');

    expect(before.tasks[0].status).toBe('pending');
    expect(after.tasks[0].status).toBe('submitted');
  });

  it('moves an alert from urgent to disposed after a receipt is submitted', () => {
    const before = createAlertFixture();
    const after = submitAlertReceipt(before, 'alert-001', {
      result: '已核查并完成处置',
    });

    expect(before.records[0].status).toBe('pending');
    expect(after.records[0].status).toBe('disposed');
    expect(after.records[0].receipt.result).toBe('已核查并完成处置');
  });

  it('backfills corrected OCR values into the reporting draft', () => {
    const corrected = correctOcrResult(createOcrFixture(), 'gdp', '1296.5');
    const draft = applyOcrToDraft(createEmptyDraft(), corrected);

    expect(draft.fields.gdp.value).toBe('1296.5');
    expect(draft.fields.gdp.source).toBe('ocr');
  });

  it('uses the existing user store shape for the mock demonstration session', () => {
    const session = createDemoSession();

    expect(session).toMatchObject({
      isLogin: true,
      userInfo: {
        nickname: '兰州市区域智能问数演示用户',
      },
    });
    expect(session).not.toHaveProperty('regionalToken');
  });
});

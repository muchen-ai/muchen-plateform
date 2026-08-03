import { describe, expect, it } from 'vitest';
import { createEmptyReportingFormFixture } from '@/region/mock/reporting';
import {
  buildReportingDraftPayloads,
  mergeReportingFormIntoFixture,
  normalizeReportingAttachments,
} from './reporting-form-data';

describe('reporting form live data adapter', () => {
  it('maps task metadata, fields and existing reports into the form contract', () => {
    const fixture = createEmptyReportingFormFixture();
    const result = mergeReportingFormIntoFixture(
      fixture,
      {
        task: {
          id: 42,
          deptId: 9,
          periodValue: '2026-06',
          status: 20,
          deadline: '2026-07-31T18:00:00',
          description: '工业投资完成额填报任务',
        },
        fields: [
          {
            id: 101,
            indicatorName: '工业投资完成额',
            unit: '万元',
            dataType: 'DECIMAL',
            dataSource: '部门统计报表',
            required: true,
          },
          {
            id: 102,
            indicatorName: '同比增速',
            unit: '%',
            dataType: 'DECIMAL',
            dataSource: '部门统计报表',
            required: false,
          },
        ],
        reports: [
          { taskFieldId: 101, value: '85640', note: '已复核' },
          { taskFieldId: 102, value: '8.4' },
        ],
      },
      '2026-06',
    );

    expect(result.task).toMatchObject({
      title: '工业投资完成额填报任务',
      status: '草稿',
      department: '责任部门 #9',
      period: '2026年6月',
      deadline: '2026-07-31 18:00',
    });
    expect(result.fields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'currentValue',
          taskFieldId: 101,
          label: '工业投资完成额',
          type: 'number',
          value: '85640',
          suffix: '万元',
        }),
        expect.objectContaining({
          key: 'yearOnYear',
          taskFieldId: 102,
          label: '同比增速',
          value: '8.4',
          suffix: '%',
        }),
        expect.objectContaining({ key: 'period', value: '2026年6月' }),
        expect.objectContaining({ key: 'source', value: '部门统计报表' }),
      ]),
    );
    expect(result.note).toBe('已复核');
    expect(result.sources).toEqual(['部门统计报表']);
  });

  it('does not invent live values when the backend payload is empty', () => {
    const fixture = createEmptyReportingFormFixture();
    const result = mergeReportingFormIntoFixture(fixture, {}, '2026-06');

    expect(result).not.toBe(fixture);
    expect(result.task.status).toBe('待填报');
    expect(result.fields.find((field) => field.key === 'currentValue').value).toBe('');
    expect(result.fields.find((field) => field.key === 'period').value).toBe('2026年6月');
    expect(result.fields.find((field) => field.key === 'source').value).toBe('');
  });

  it('maps text fields to editable text controls instead of a fabricated picker', () => {
    const fixture = createEmptyReportingFormFixture();
    const result = mergeReportingFormIntoFixture(
      fixture,
      {
        task: { id: 7, periodValue: '2026-06', status: 10 },
        fields: [{ id: 701, indicatorName: '备注', dataType: 'TEXT', required: false }],
      },
      '2026-06',
    );

    expect(result.fields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ key: 'currentValue', type: 'text', taskFieldId: 701 }),
      ]),
    );
  });

  it('builds one backend save payload per bound task field', () => {
    const payloads = buildReportingDraftPayloads(
      '42',
      {
        fields: [
          { key: 'currentValue', taskFieldId: 101 },
          { key: 'period', taskFieldId: null },
          { key: 'yearOnYear', taskFieldId: 102 },
        ],
      },
      { currentValue: '85640', yearOnYear: '8.4', period: '2026年6月', note: '已复核' },
    );

    expect(payloads).toEqual([
      { taskId: 42, taskFieldId: 101, value: '85640', note: '已复核' },
      { taskId: 42, taskFieldId: 102, value: '8.4', note: '已复核' },
    ]);
  });

  it('normalizes backend attachments without inventing download metadata', () => {
    expect(
      normalizeReportingAttachments([
        {
          id: 12,
          taskId: 8,
          fileName: '工业投资统计月报.pdf',
          fileSize: 2048,
          fileType: 'application/pdf',
          uploadedBy: 42,
          uploadedAt: '2026-07-27T09:36:00',
        },
      ]),
    ).toEqual([
      {
        id: '12',
        name: '工业投资统计月报.pdf',
        meta: '2KB · application/pdf · 2026-07-27 09:36',
        size: 2048,
        type: 'application/pdf',
        uploadedBy: '42',
        uploadedAt: '2026-07-27 09:36',
      },
    ]);
  });

  it('keeps the live fixture attachment list empty when backend returns no attachments', () => {
    const result = mergeReportingFormIntoFixture(
      createEmptyReportingFormFixture(),
      { task: { periodValue: '2026-06' }, fields: [], attachments: [] },
      '2026-06',
    );

    expect(result.attachments).toEqual([]);
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';

const importLive = async ({
  list = [],
  uploadResult = { code: 0, data: 12 },
  deleteResult = { code: 0, data: true },
} = {}) => {
  vi.resetModules();
  vi.stubEnv('MUCHEN_REGION_DATA_MODE', 'api');
  const reportApi = {
    listAttachments: vi.fn().mockResolvedValue({ code: 0, data: list }),
    uploadAttachmentFile: vi.fn().mockResolvedValue(uploadResult),
    deleteAttachment: vi.fn().mockResolvedValue(deleteResult),
  };
  vi.doMock('@/sheep', () => ({
    default: { $store: () => ({ periodValue: '2026-06' }) },
  }));
  vi.doMock('@/sheep/api/region/report', () => ({ default: reportApi }));
  vi.doMock('@/region/mock/reporting', () => ({
    createEmptyReportingFormFixture: () => ({
      task: {},
      fields: [],
      periods: [],
      sources: [],
      note: '',
    }),
  }));
  return {
    live: await import('./reporting-form-live'),
    reportApi,
  };
};

afterEach(() => {
  vi.clearAllMocks();
  vi.doUnmock('@/sheep');
  vi.doUnmock('@/sheep/api/region/report');
  vi.doUnmock('@/region/mock/reporting');
  vi.unstubAllEnvs();
});

describe('reporting form attachment actions', () => {
  it('loads and normalizes attachments for a live task', async () => {
    const { live, reportApi } = await importLive({
      list: [{ id: 3, fileName: 'source.xlsx', fileSize: 1024, fileType: 'xlsx' }],
    });

    await expect(live.loadReportingAttachments('8')).resolves.toMatchObject({
      isDemo: false,
      attachments: [expect.objectContaining({ id: '3', name: 'source.xlsx', meta: '1KB · xlsx' })],
      error: null,
    });
    expect(reportApi.listAttachments).toHaveBeenCalledWith(8, { showError: false });
  });

  it('uploads a selected file and returns the refreshed attachment list', async () => {
    const { live, reportApi } = await importLive({ list: [] });

    await expect(live.uploadReportingAttachment('8', '/tmp/source.pdf')).resolves.toMatchObject({
      isDemo: false,
      attachments: [],
      error: null,
    });
    expect(reportApi.uploadAttachmentFile).toHaveBeenCalledWith(8, '/tmp/source.pdf');
    expect(reportApi.listAttachments).toHaveBeenCalledWith(8, { showError: false });
  });

  it('deletes an attachment only after the backend confirms success', async () => {
    const { live, reportApi } = await importLive();

    await expect(live.deleteReportingAttachment('12')).resolves.toEqual({
      isDemo: false,
      error: null,
    });
    expect(reportApi.deleteAttachment).toHaveBeenCalledWith(12, { showError: false });
  });
});

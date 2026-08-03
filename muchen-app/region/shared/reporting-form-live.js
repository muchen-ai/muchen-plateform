import ReportApi from '@/sheep/api/region/report';
import sheep from '@/sheep';
import { createEmptyReportingFormFixture } from '@/region/mock/reporting';
import { isAuthorizationError, unwrapMobileResponse } from './view-state';
import { isLiveRegionDataMode } from './indicator-data';
import {
  buildReportingDraftPayloads,
  mergeReportingFormIntoFixture,
  normalizeReportingAttachments,
} from './reporting-form-data';

const requestOptions = Object.freeze({ showError: false });
const regionStore = sheep.$store('region');
const regionDataMode = import.meta.env.MUCHEN_REGION_DATA_MODE;

const isNumericTaskId = (taskId) => /^\d+$/.test(String(taskId ?? '').trim());

const readTaskId = (options) => String(options?.taskId ?? '').trim();

const emptyLiveFixture = () =>
  mergeReportingFormIntoFixture(createEmptyReportingFormFixture(), {}, regionStore.periodValue);

export async function loadReportingForm(options = {}, fallbackFixture) {
  if (!isLiveRegionDataMode(regionDataMode)) {
    return { fixture: fallbackFixture, isDemo: true, error: null };
  }

  const taskId = readTaskId(options);
  if (!isNumericTaskId(taskId)) {
    return {
      fixture: fallbackFixture,
      isDemo: true,
      error: { kind: 'network', message: '当前任务暂无可核验的填报数据' },
    };
  }

  try {
    const response = await ReportApi.getTask(Number(taskId), requestOptions);
    return {
      fixture: mergeReportingFormIntoFixture(
        createEmptyReportingFormFixture(),
        unwrapMobileResponse(response),
        regionStore.periodValue,
      ),
      isDemo: false,
      error: null,
    };
  } catch (error) {
    return {
      fixture: emptyLiveFixture(),
      isDemo: false,
      error: isAuthorizationError(error)
        ? { kind: 'authorization', message: '当前账号暂无填报任务访问权限' }
        : { kind: 'network', message: '实时填报数据暂不可用' },
    };
  }
}

export async function saveReportingDraft(taskId, fixture, values) {
  if (!isLiveRegionDataMode(regionDataMode) || !isNumericTaskId(taskId)) {
    return { isDemo: true, error: null };
  }

  const payloads = buildReportingDraftPayloads(taskId, fixture, values);
  if (!payloads.length) {
    return { isDemo: false, error: { kind: 'network', message: '当前任务暂无可保存字段' } };
  }

  try {
    await Promise.all(
      payloads.map(async (payload) => {
        const response = await ReportApi.save(payload, requestOptions);
        unwrapMobileResponse(response);
      }),
    );
    return { isDemo: false, error: null };
  } catch (error) {
    return {
      isDemo: false,
      error: isAuthorizationError(error)
        ? { kind: 'authorization', message: '当前账号暂无保存填报权限' }
        : { kind: 'network', message: '草稿保存失败，请稍后重试' },
    };
  }
}

export async function submitReportingTask(taskId) {
  if (!isLiveRegionDataMode(regionDataMode) || !isNumericTaskId(taskId)) {
    return { isDemo: true, error: null };
  }

  try {
    const response = await ReportApi.submit(Number(taskId), requestOptions);
    unwrapMobileResponse(response);
    return { isDemo: false, error: null };
  } catch (error) {
    return {
      isDemo: false,
      error: isAuthorizationError(error)
        ? { kind: 'authorization', message: '当前账号暂无提交填报权限' }
        : { kind: 'network', message: '提交失败，请稍后重试' },
    };
  }
}

const attachmentError = (error, fallback) =>
  isAuthorizationError(error)
    ? { kind: 'authorization', message: '当前账号暂无附件操作权限' }
    : { kind: 'network', message: fallback };

export async function loadReportingAttachments(taskId) {
  if (!isLiveRegionDataMode(regionDataMode) || !isNumericTaskId(taskId)) {
    return { isDemo: true, attachments: [], error: null };
  }

  try {
    const response = await ReportApi.listAttachments(Number(taskId), requestOptions);
    return {
      isDemo: false,
      attachments: normalizeReportingAttachments(unwrapMobileResponse(response)),
      error: null,
    };
  } catch (error) {
    return {
      isDemo: false,
      attachments: [],
      error: attachmentError(error, '附件列表暂不可用'),
    };
  }
}

export async function uploadReportingAttachment(taskId, filePath) {
  if (!isLiveRegionDataMode(regionDataMode) || !isNumericTaskId(taskId)) {
    return { isDemo: true, attachments: [], error: null };
  }

  try {
    const response = await ReportApi.uploadAttachmentFile(Number(taskId), filePath);
    unwrapMobileResponse(response);
    return loadReportingAttachments(taskId);
  } catch (error) {
    return {
      isDemo: false,
      attachments: [],
      error: attachmentError(error, '附件上传失败，请检查文件类型和大小'),
    };
  }
}

export async function deleteReportingAttachment(attachmentId) {
  if (!isLiveRegionDataMode(regionDataMode) || !isNumericTaskId(attachmentId)) {
    return { isDemo: true, error: null };
  }

  try {
    const response = await ReportApi.deleteAttachment(Number(attachmentId), requestOptions);
    unwrapMobileResponse(response);
    return { isDemo: false, error: null };
  } catch (error) {
    return {
      isDemo: false,
      error: attachmentError(error, '附件删除失败，请稍后重试'),
    };
  }
}

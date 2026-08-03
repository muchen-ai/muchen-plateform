import ReportApi from '@/sheep/api/region/report';
import sheep from '@/sheep';
import { createReportingFixture } from '@/region/mock/reporting';
import { createSubmittedTaskListFixture } from '@/region/mock/submitted-tasks';
import { isAuthorizationError, unwrapMobileResponse } from './view-state';
import { isLiveRegionDataMode } from './indicator-data';
import { mergeReportingTaskPage } from './reporting-task-data';

const requestOptions = Object.freeze({ showError: false });
const regionStore = sheep.$store('region');
const regionDataMode = import.meta.env.MUCHEN_REGION_DATA_MODE;

export async function loadReportingTasks(scene = 'pending') {
  if (scene === 'submitted') return { fixture: createSubmittedTaskListFixture(), isDemo: true, error: null };
  if (!isLiveRegionDataMode(regionDataMode)) {
    return { fixture: createReportingFixture(), isDemo: true, error: null };
  }

  try {
    const response = await ReportApi.getMyTaskPage(
      { pageNo: 1, pageSize: 50, periodValue: regionStore.periodValue },
      requestOptions,
    );
    const fixture = mergeReportingTaskPage(unwrapMobileResponse(response), regionStore.periodValue);
    return { fixture, isDemo: false, error: null };
  } catch (error) {
    return {
      fixture: { tasks: [], counts: { pending: 0, review: 0, completed: 0 } },
      isDemo: false,
      error: isAuthorizationError(error)
        ? { kind: 'authorization', message: '当前账号暂无填报任务访问权限' }
        : { kind: 'network', message: '实时填报任务暂不可用' },
    };
  }
}

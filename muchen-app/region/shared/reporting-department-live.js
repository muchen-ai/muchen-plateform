import MobileApi from '@/sheep/api/region/mobile';
import ReportApi from '@/sheep/api/region/report';
import sheep from '@/sheep';
import { isAuthorizationError, unwrapMobileResponse } from './view-state';
import { isLiveRegionDataMode } from './indicator-data';
import { mergeReportingDepartmentIntoFixture } from './reporting-department-data';

const requestOptions = Object.freeze({ showError: false });
const regionStore = sheep.$store('region');
const regionDataMode = import.meta.env.MUCHEN_REGION_DATA_MODE;

export async function loadReportingDepartment(options = {}, fallbackFixture) {
  if (!isLiveRegionDataMode(regionDataMode)) {
    return { fixture: fallbackFixture, isDemo: true, error: null };
  }

  const departmentId = String(options?.departmentId ?? options?.id ?? '').trim();
  if (!/^\d+$/.test(departmentId)) {
    return {
      fixture: mergeReportingDepartmentIntoFixture(fallbackFixture, null, []),
      isDemo: false,
      error: { kind: 'network', message: '当前部门暂无可核验的填报数据' },
    };
  }

  try {
    const [departmentResponse, taskResponse] = await Promise.all([
      MobileApi.getDepartment(departmentId, regionStore.periodValue, requestOptions),
      ReportApi.getMyTaskPage(
        { pageNo: 1, pageSize: 100, periodValue: regionStore.periodValue },
        requestOptions,
      ),
    ]);
    return {
      fixture: mergeReportingDepartmentIntoFixture(
        fallbackFixture,
        unwrapMobileResponse(departmentResponse),
        unwrapMobileResponse(taskResponse),
      ),
      isDemo: false,
      error: null,
    };
  } catch (error) {
    return {
      fixture: mergeReportingDepartmentIntoFixture(fallbackFixture, null, []),
      isDemo: false,
      error: isAuthorizationError(error)
        ? { kind: 'authorization', message: '当前账号暂无部门填报访问权限' }
        : { kind: 'network', message: '实时部门填报数据暂不可用' },
    };
  }
}

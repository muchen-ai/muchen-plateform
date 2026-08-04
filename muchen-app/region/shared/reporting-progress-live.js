import MobileApi from '@/sheep/api/region/mobile';
import sheep from '@/sheep';
import { createReportingProgressFixture } from '@/region/mock/reporting-progress';
import { isAuthorizationError, unwrapMobileResponse } from './view-state';
import { isLiveRegionDataMode } from './indicator-data';
import {
  createEmptyReportingProgressFixture,
  mergeReportingProgressOverview,
} from './reporting-progress-data';

const regionStore = sheep.$store('region');
const regionDataMode = import.meta.env.MUCHEN_REGION_DATA_MODE;

export async function loadReportingProgress() {
  if (!isLiveRegionDataMode(regionDataMode)) {
    return { fixture: createReportingProgressFixture(), isDemo: true, error: null };
  }

  try {
    const response = await MobileApi.getOverview(regionStore.periodValue);
    return {
      fixture: mergeReportingProgressOverview(
        unwrapMobileResponse(response),
        regionStore.periodValue,
      ),
      isDemo: false,
      error: null,
    };
  } catch (error) {
    return {
      fixture: createEmptyReportingProgressFixture(regionStore.periodValue),
      isDemo: false,
      error: isAuthorizationError(error)
        ? { kind: 'authorization', message: '当前账号暂无填报进度访问权限' }
        : { kind: 'network', message: '实时填报进度暂不可用' },
    };
  }
}

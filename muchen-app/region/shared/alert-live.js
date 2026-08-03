import MobileApi from '@/sheep/api/region/mobile';
import sheep from '@/sheep';
import { createAlertOverviewFixture } from '@/region/mock/alerts-overview';
import { isAuthorizationError, unwrapMobileResponse } from './view-state';
import { isLiveRegionDataMode } from './indicator-data';
import { mergeAlertPageIntoFixture } from './alert-data';

const requestOptions = Object.freeze({ showError: false });
const regionStore = sheep.$store('region');
const regionDataMode = import.meta.env.MUCHEN_REGION_DATA_MODE;

export async function loadAlertFixture(options = {}) {
  const fixture = createAlertOverviewFixture(options);
  if (!isLiveRegionDataMode(regionDataMode)) {
    return { fixture, isDemo: true, error: null };
  }

  try {
    const response = await MobileApi.getAlerts(
      { pageNo: 1, pageSize: 50, periodValue: regionStore.periodValue },
      requestOptions,
    );
    return {
      fixture: mergeAlertPageIntoFixture(fixture, unwrapMobileResponse(response)),
      isDemo: false,
      error: null,
    };
  } catch (error) {
    return {
      fixture,
      isDemo: true,
      error: isAuthorizationError(error)
        ? { kind: 'authorization', message: '当前账号暂无风险预警访问权限' }
        : { kind: 'network', message: '实时风险预警暂不可用' },
    };
  }
}

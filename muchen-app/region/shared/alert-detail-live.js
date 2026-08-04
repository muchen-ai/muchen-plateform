import MobileApi from '@/sheep/api/region/mobile';
import sheep from '@/sheep';
import { isAuthorizationError, unwrapMobileResponse } from './view-state';
import { isLiveRegionDataMode } from './indicator-data';
import { mergeAlertDetailIntoFixture } from './alert-detail-data';

const requestOptions = Object.freeze({ showError: false });
const regionStore = sheep.$store('region');
const regionDataMode = import.meta.env.MUCHEN_REGION_DATA_MODE;

export async function loadAlertDetailFixture(options = {}, fallbackFixture) {
  if (!isLiveRegionDataMode(regionDataMode)) {
    return { fixture: fallbackFixture, isDemo: true, error: null };
  }

  const id = String(options?.id ?? '').trim();
  if (!/^\d+$/.test(id)) {
    return {
      fixture: fallbackFixture,
      isDemo: false,
      error: { kind: 'network', message: '当前预警暂无可核验详情' },
    };
  }

  try {
    const response = await MobileApi.getAlert(id, regionStore.periodValue, requestOptions);
    return {
      fixture: mergeAlertDetailIntoFixture(fallbackFixture, unwrapMobileResponse(response)),
      isDemo: false,
      error: null,
    };
  } catch (error) {
    return {
      fixture: fallbackFixture,
      isDemo: false,
      error: isAuthorizationError(error)
        ? { kind: 'authorization', message: '当前账号暂无预警详情访问权限' }
        : { kind: 'network', message: '实时预警详情暂不可用' },
    };
  }
}

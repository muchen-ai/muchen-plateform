import MobileApi from '@/sheep/api/region/mobile';
import sheep from '@/sheep';
import { createIndicatorsFixture } from '@/region/mock/indicators';
import { isAuthorizationError, unwrapMobileResponse } from './view-state';
import {
  isLiveRegionDataMode,
  mergeDepartmentsIntoFixture,
  mergeIndicatorPageIntoFixture,
} from './indicator-data';

const requestOptions = Object.freeze({ showError: false });

const regionStore = sheep.$store('region');
const regionDataMode = import.meta.env.MUCHEN_REGION_DATA_MODE;

export async function loadIndicatorFixture(options = {}) {
  const fixture = createIndicatorsFixture(options);
  if (!isLiveRegionDataMode(regionDataMode)) {
    return { fixture, isDemo: true, error: null };
  }

  try {
    if (fixture.scene === 'department') {
      const response = await MobileApi.getDepartments(regionStore.periodValue, requestOptions);
      return {
        fixture: mergeDepartmentsIntoFixture(fixture, unwrapMobileResponse(response)),
        isDemo: false,
        error: null,
      };
    }
    if (fixture.scene === 'search-results') {
      const response = await MobileApi.getIndicators(
        { pageNo: 1, pageSize: 20, name: fixture.keyword },
        requestOptions,
      );
      return {
        fixture: mergeIndicatorPageIntoFixture(fixture, unwrapMobileResponse(response)),
        isDemo: false,
        error: null,
      };
    }
    return { fixture, isDemo: true, error: null };
  } catch (error) {
    return {
      fixture,
      isDemo: true,
      error: isAuthorizationError(error)
        ? { kind: 'authorization', message: '当前账号暂无指标数据访问权限' }
        : { kind: 'network', message: '实时指标数据暂不可用' },
    };
  }
}

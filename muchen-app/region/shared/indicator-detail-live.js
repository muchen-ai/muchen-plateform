import MobileApi from '@/sheep/api/region/mobile';
import sheep from '@/sheep';
import { createIndicatorDetailFixture } from '@/region/mock/indicator-detail';
import { isAuthorizationError, unwrapMobileResponse } from './view-state';
import { isLiveRegionDataMode } from './indicator-data';
import { mergeIndicatorDetailIntoFixture } from './indicator-detail-data';

const requestOptions = Object.freeze({ showError: false });
const regionStore = sheep.$store('region');
const regionDataMode = import.meta.env.MUCHEN_REGION_DATA_MODE;
const MAX_CODE_LENGTH = 128;

const readCode = (options, fallback) => {
  if (!options || typeof options.code !== 'string' || options.code.length > MAX_CODE_LENGTH) {
    return fallback;
  }
  try {
    const value = decodeURIComponent(options.code).trim();
    return value && value.length <= MAX_CODE_LENGTH && !/[\u0000-\u001f\u007f]/.test(value)
      ? value
      : fallback;
  } catch {
    return fallback;
  }
};

export async function loadIndicatorDetailFixture(options = {}) {
  const fixture = createIndicatorDetailFixture(options);
  if (!isLiveRegionDataMode(regionDataMode)) {
    return { fixture, isDemo: true, error: null };
  }

  try {
    const response = await MobileApi.getIndicator(
      readCode(options, fixture.code),
      regionStore.periodValue,
      requestOptions,
    );
    return {
      fixture: mergeIndicatorDetailIntoFixture(
        fixture,
        unwrapMobileResponse(response),
        regionStore.periodValue,
      ),
      isDemo: false,
      error: null,
    };
  } catch (error) {
    return {
      fixture,
      isDemo: true,
      error: isAuthorizationError(error)
        ? { kind: 'authorization', message: '当前账号暂无指标详情访问权限' }
        : { kind: 'network', message: '实时指标详情暂不可用' },
    };
  }
}

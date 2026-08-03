import MobileApi from '@/sheep/api/region/mobile';
import sheep from '@/sheep';
import { isAuthorizationError, unwrapMobileResponse } from './view-state';
import { isLiveRegionDataMode } from './indicator-data';
import { mergeDepartmentDetailIntoFixture } from './department-detail-data';

const requestOptions = Object.freeze({ showError: false });
const regionStore = sheep.$store('region');
const regionDataMode = import.meta.env.MUCHEN_REGION_DATA_MODE;

export async function loadDepartmentDetailFixture(options = {}, fixture) {
  if (!isLiveRegionDataMode(regionDataMode)) {
    return { fixture, isDemo: true, error: null };
  }

  const id = typeof options.id === 'string' ? options.id.trim() : '';
  if (!/^\d+$/.test(id)) {
    return {
      fixture,
      isDemo: true,
      error: { kind: 'network', message: '当前专题暂无可核验的部门数据' },
    };
  }

  try {
    const response = await MobileApi.getDepartment(
      id,
      regionStore.periodValue,
      requestOptions,
    );
    return {
      fixture: mergeDepartmentDetailIntoFixture(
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
        ? { kind: 'authorization', message: '当前账号暂无部门专题访问权限' }
        : { kind: 'network', message: '实时部门专题暂不可用' },
    };
  }
}

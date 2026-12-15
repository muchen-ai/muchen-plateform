import $api from '@/sheep/api';
import AuthUtil from '@/sheep/api/member/auth';
import { setupRequest } from '@/sheep/request';
import { isCurrentAuthSession, showAuthModal } from '@/sheep/hooks/useModal';
import $url from '@/sheep/url';
import $router from '@/sheep/router';
import $platform from '@/sheep/platform';
import $helper from '@/sheep/helper';
import zIndex from '@/sheep/config/zIndex.js';
import $store from '@/sheep/store';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import duration from 'dayjs/plugin/duration';
import 'dayjs/locale/zh-cn';

dayjs.locale('zh-cn');
dayjs.extend(relativeTime);
dayjs.extend(duration);

const sheep = {
  $api,
  $store,
  $url,
  $router,
  $platform,
  $helper,
  $zIndex: zIndex,
};

// 加载 muchen 底层依赖
export async function MuchenInit() {
  setupRequest({
    user: $store('user'),
    platform: $platform.name,
    refreshToken: AuthUtil.refreshToken,
    isCurrentAuthSession,
    showAuthModal,
  });
  // 应用初始化
  await $store('app').init();

  // 平台初始化加载(各平台provider提供不同的加载流程)
  $platform.load();

}

export default sheep;

import { ref, watch } from 'vue';
import { onLoad, onUnload } from '@dcloudio/uni-app';
import dayjs from 'dayjs';
import sheep from '@/sheep';
import { feedbackEnabled } from '@/sheep/config';

export const statuses = ['待处理', '处理中', '已回复'];
export const formatTime = (time) => time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '';

export function useFeedbackPage(path, load, reset) {
  const user = sheep.$store('user');
  const ready = ref(false);
  let params;
  onLoad((options) => {
    params = options.id ? { id: options.id } : {};
    ready.value = sheep.$router.requireLogin(path, params);
    if (ready.value) load(params);
  });
  watch(() => user.session, () => {
    reset();
    ready.value = feedbackEnabled && user.isLogin;
    if (ready.value) load(params);
  });
  onUnload(() => {
    ready.value = false;
    reset(true);
  });
  return ready;
}

export function releaseImage(path) {
  // #ifdef H5
  if (path && path.startsWith('blob:')) URL.revokeObjectURL(path);
  // #endif
}

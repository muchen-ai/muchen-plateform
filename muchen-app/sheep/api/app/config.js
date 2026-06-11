import request from '@/sheep/request';

const AppConfigApi = {
  getConfig: () => {
    return request({
      url: '/app/config',
      method: 'GET',
      custom: {
        showError: false,
        showLoading: false,
      },
    });
  },
};

export default AppConfigApi;

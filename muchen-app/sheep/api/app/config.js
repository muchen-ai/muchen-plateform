import request from '@/sheep/request';

const AppConfigApi = {
  getConfig: () => {
    return request({
      url: '/app/config',
      method: 'GET',
      custom: {
        isToken: false,
        showError: false,
        showLoading: false,
      },
    });
  },
};

export default AppConfigApi;

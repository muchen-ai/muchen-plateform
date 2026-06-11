import request from '@/sheep/request';

const AppDecorateApi = {
  getUsedTemplate: () => {
    return request({
      url: '/app/decorate/template',
      method: 'GET',
      custom: {
        showError: false,
        showLoading: false,
      },
    });
  },
  getTemplate: (id) => {
    return request({
      url: '/app/decorate/template',
      method: 'GET',
      params: {
        id,
      },
      custom: {
        showError: false,
        showLoading: false,
      },
    });
  },
};

export default AppDecorateApi;

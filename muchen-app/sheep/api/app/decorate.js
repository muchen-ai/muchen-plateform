import request from '@/sheep/request';

const AppDecorateApi = {
  getUsedTemplate: () => {
    return request({
      url: '/app/decorate/template',
      method: 'GET',
      custom: {
        isToken: false,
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
        isToken: false,
        showError: false,
        showLoading: false,
      },
    });
  },
};

export default AppDecorateApi;

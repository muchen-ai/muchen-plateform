import request from '@/sheep/request';
import { normalizeSystemUserInfoResponse } from '@/region/auth/system-auth-adapter';

const UserApi = {
  // 获得基本信息
  getUserInfo: async () => {
    const [profileResponse, permissionResponse] = await Promise.all([
      request({
        url: '/admin-api/system/user/profile/get',
        method: 'GET',
        custom: {
          showLoading: false,
          showError: false,
          auth: false,
        },
      }),
      request({
        url: '/admin-api/system/auth/get-permission-info',
        method: 'GET',
        custom: {
          showLoading: false,
          showError: false,
          auth: false,
        },
      }),
    ]);
    return normalizeSystemUserInfoResponse(profileResponse, permissionResponse);
  },
  // 修改基本信息
  updateUser: (data) => {
    return request({
      url: '/member/user/update',
      method: 'PUT',
      data,
      custom: {
        auth: true,
        showSuccess: true,
        successMsg: '更新成功',
      },
    });
  },
  // 修改用户手机
  updateUserMobile: (data) => {
    return request({
      url: '/member/user/update-mobile',
      method: 'PUT',
      data,
      custom: {
        loadingMsg: '验证中',
        showSuccess: true,
        successMsg: '修改成功',
      },
    });
  },
  // 基于微信小程序的授权码，修改用户手机
  updateUserMobileByWeixin: (code) => {
    return request({
      url: '/member/user/update-mobile-by-weixin',
      method: 'PUT',
      data: {
        code,
      },
      custom: {
        showSuccess: true,
        loadingMsg: '获取中',
        successMsg: '修改成功',
      },
    });
  },
  // 修改密码
  updateUserPassword: (data) => {
    return request({
      url: '/member/user/update-password',
      method: 'PUT',
      data,
      custom: {
        loadingMsg: '验证中',
        showSuccess: true,
        successMsg: '修改成功',
      },
    });
  },
  // 重置密码
  resetUserPassword: (data) => {
    return request({
      url: '/member/user/reset-password',
      method: 'PUT',
      data,
      custom: {
        loadingMsg: '验证中',
        showSuccess: true,
        successMsg: '修改成功',
      },
    });
  },
};

export default UserApi;

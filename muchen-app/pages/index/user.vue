<template>
  <s-layout
    title="我的"
    tabbar="/pages/index/user"
    navbar="none"
    :bgStyle="pageBackground"
    onShareAppMessage
  >
    <view class="region-page user-page">
      <view class="profile-hero">
        <region-topbar
          :period-value="regionStore.periodValue"
          :show-notice-dot="false"
          @period-change="changePeriod"
          @notice="goRoute('/pages/region/alerts')"
        />

        <view class="profile-hero__identity">
          <image class="avatar" :src="avatar" mode="aspectFill" />
          <view class="profile-hero__copy">
            <view class="nickname">{{ userName }}</view>
            <view class="department">{{ department }}</view>
            <view class="profile-hero__role">{{ roleText }}</view>
          </view>
          <view class="profile-hero__readonly">
            <uni-icons type="locked-filled" size="13" color="#143e73" />
            <text>领导端只读</text>
          </view>
        </view>
      </view>

      <view class="profile-content">
        <view class="profile-section permission-section">
          <view class="profile-section__title">我的权限</view>
          <view v-if="permissionItems.length" class="permission-grid">
            <view
              v-for="permission in permissionItems"
              :key="permission.label"
              class="permission-item"
            >
              <view class="permission-item__icon">
                <uni-icons :type="permission.icon" size="22" color="#476585" />
              </view>
              <view class="permission-item__label">{{ permission.label }}</view>
              <view class="permission-item__value">{{ permission.value }}</view>
            </view>
          </view>
          <s-empty
            v-else
            icon="/static/data-empty.png"
            text="当前账号暂无权限信息"
            paddingTop="30"
          />
        </view>

        <view class="profile-section">
          <view class="profile-section__title">常用功能</view>
          <uni-card class="profile-list-card" margin="0" padding="0" :is-shadow="false">
            <uni-list :border="false">
              <uni-list-item
                v-for="item in commonFunctions"
                :key="item.url"
                :title="item.title"
                :note="item.note"
                :show-extra-icon="true"
                :extra-icon="{ type: item.icon, color: '#476585', size: 17 }"
                clickable
                show-arrow
                @click="goRoute(item.url)"
              />
            </uni-list>
          </uni-card>
        </view>

        <view class="profile-section system-section">
          <view class="profile-section__title">系统设置</view>
          <uni-card class="profile-list-card" margin="0" padding="0" :is-shadow="false">
            <uni-list :border="false">
              <uni-list-item
                title="登录账号"
                :right-text="userName"
                :show-extra-icon="true"
                :extra-icon="{ type: 'person-filled', color: '#476585', size: 17 }"
              />
              <uni-list-item
                title="所属部门"
                :right-text="department"
                :show-extra-icon="true"
                :extra-icon="{ type: 'staff-filled', color: '#476585', size: 17 }"
              />
              <uni-list-item
                title="关于本应用"
                right-text="版本 1.0.0"
                :show-extra-icon="true"
                :extra-icon="{ type: 'info-filled', color: '#476585', size: 17 }"
              />
              <uni-list-item
                title="退出当前账号"
                :show-extra-icon="true"
                :extra-icon="{ type: 'undo-filled', color: '#b34842', size: 17 }"
                clickable
                show-arrow
                @click="logout"
              />
            </uni-list>
          </uni-card>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed } from 'vue';
  import { onShow, onPullDownRefresh } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import RegionTopbar from '@/region/components/region-topbar.vue';
  import { normalizeRoleNames } from '@/region/shared/view-state';

  uni.hideTabBar({ fail: () => {} });

  const pageBackground = { backgroundColor: '#f4f7fb' };
  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const avatar = computed(() => userStore.userInfo.avatar || '/static/logo.png');
  const userName = computed(
    () =>
      userStore.userInfo.nickname ||
      userStore.userInfo.userName ||
      userStore.userInfo.username ||
      '系统管理员',
  );
  const department = computed(() => userStore.userInfo.deptName || '未分配部门');
  const roleText = computed(
    () => normalizeRoleNames(userStore.userInfo.roles).join('、') || '系统管理员',
  );
  const permissionItems = computed(() =>
    userStore.isLogin
      ? [
          { label: '数据权限', value: '领导端只读', icon: 'locked-filled' },
          { label: '指标权限', value: '按账号授权范围', icon: 'bars' },
          { label: '部门权限', value: department.value, icon: 'staff-filled' },
          { label: '预警权限', value: '仅查看已授权', icon: 'notification-filled' },
        ]
      : [],
  );
  const commonFunctions = Object.freeze([
    Object.freeze({
      title: '数据简报',
      note: '查看本期经济运行简报',
      icon: 'compose',
      url: '/pages/region/brief',
    }),
    Object.freeze({
      title: '指标台账',
      note: '查看指标数据和趋势',
      icon: 'bars',
      url: '/pages/region/indicators',
    }),
    Object.freeze({
      title: '风险预警',
      note: '查看风险记录与依据',
      icon: 'notification-filled',
      url: '/pages/region/alerts',
    }),
    Object.freeze({
      title: '部门专题',
      note: '查看部门专题与报送状态',
      icon: 'map-filled',
      url: '/pages/region/departments',
    }),
  ]);

  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    showAuthModal('accountLogin');
    return false;
  };

  const goRoute = (url) => {
    if (ensureLogin()) sheep.$router.go(url);
  };
  const changePeriod = (value) => regionStore.setPeriodValue(value);

  const logout = async () => {
    await userStore.logout();
    showAuthModal('accountLogin');
  };

  onShow(() => {
    if (ensureLogin()) userStore.updateUserData();
  });

  onPullDownRefresh(async () => {
    if (ensureLogin()) await userStore.updateUserData();
    uni.stopPullDownRefresh();
  });
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';

  .user-page {
    padding-top: 0;
    padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  }

  .profile-hero {
    position: relative;
    min-height: 250rpx;
    margin: 0 -20rpx;
    overflow: hidden;
    background: radial-gradient(circle at 100% 100%, rgba(32, 105, 202, 0.5), transparent 46%),
      linear-gradient(135deg, #062357 0%, #0a3f85 100%);
  }

  .profile-hero::after {
    position: absolute;
    right: -50rpx;
    bottom: -112rpx;
    width: 310rpx;
    height: 210rpx;
    border: 2rpx solid rgba(123, 190, 255, 0.2);
    border-radius: 50%;
    content: '';
  }

  .profile-hero__identity,
  .profile-hero__readonly {
    display: flex;
    align-items: center;
  }

  .profile-hero__identity {
    position: relative;
    z-index: 2;
    padding: 26rpx 28rpx 34rpx;
  }

  .avatar {
    width: 92rpx;
    height: 92rpx;
    flex: none;
    border: 5rpx solid rgba(255, 255, 255, 0.88);
    border-radius: 50%;
    background: #e8eef6;
  }

  .profile-hero__copy {
    min-width: 0;
    margin-left: 18rpx;
  }

  .nickname {
    overflow: hidden;
    color: #fff;
    font-size: 30rpx;
    font-weight: 700;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .department,
  .profile-hero__role {
    margin-top: 6rpx;
    color: #d6e6fa;
    font-size: 20rpx;
  }

  .profile-hero__readonly {
    max-width: 190rpx;
    gap: 6rpx;
    margin-left: auto;
    padding: 9rpx 14rpx;
    border-radius: 999rpx;
    background: #d9e9ff;
    color: #143e73;
    font-size: 19rpx;
    white-space: nowrap;
  }

  .profile-content {
    position: relative;
    z-index: 3;
    margin: -18rpx -4rpx 0;
    padding: 0 4rpx;
    border-radius: 20rpx 20rpx 0 0;
    background: #f4f7fb;
  }

  .profile-section {
    padding-top: 20rpx;
  }

  .profile-section__title {
    margin-bottom: 12rpx;
    padding-left: 4rpx;
    color: #1d3959;
    font-size: 24rpx;
    font-weight: 700;
  }

  .permission-grid {
    display: grid;
    overflow: hidden;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border: 1rpx solid #dce5ef;
    border-radius: 12rpx;
    background: #fff;
    box-shadow: 0 7rpx 18rpx rgba(25, 61, 104, 0.06);
  }

  .permission-item {
    min-width: 0;
    padding: 20rpx 7rpx 17rpx;
    border-right: 1rpx solid #e7edf4;
    text-align: center;
  }

  .permission-item:last-child {
    border-right: 0;
  }

  .permission-item__icon {
    display: flex;
    height: 42rpx;
    align-items: center;
    justify-content: center;
  }

  .permission-item__label {
    margin-top: 6rpx;
    color: #344e6b;
    font-size: 19rpx;
    font-weight: 600;
  }

  .permission-item__value {
    overflow: hidden;
    margin-top: 5rpx;
    color: #8492a3;
    font-size: 16rpx;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .system-section {
    padding-bottom: 0;
  }

  :deep(.profile-list-card .uni-card) {
    overflow: hidden;
    border-color: #dce5ef;
    border-radius: 12rpx;
    box-shadow: 0 7rpx 18rpx rgba(25, 61, 104, 0.05);
  }

  :deep(.profile-list-card .uni-list-item__container) {
    min-height: 70rpx;
    padding-top: 13rpx;
    padding-bottom: 13rpx;
  }
</style>

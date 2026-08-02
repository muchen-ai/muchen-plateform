<template>
  <s-layout
    title="我的"
    :tabbar="''"
    navbar="none"
    :bgStyle="{ backgroundColor: '#f5f7fb' }"
    onShareAppMessage
  >
    <profile-prototype-canvas v-if="isPrototypeCanvas" @go-route="goRoute" />
    <view v-else class="profile-page">
      <view class="profile-hero">
        <view class="profile-hero__heading">
          <text class="profile-hero__title">我的</text>
          <view
            class="profile-notice"
            role="button"
            tabindex="0"
            aria-label="消息中心"
            data-key-action="profile-notice"
            @tap="goRoute('/pages/region/messages')"
            @keydown.enter.stop.prevent="goRoute('/pages/region/messages')"
            @keydown.space.stop.prevent="goRoute('/pages/region/messages')"
          >
            <uni-icons type="notification" size="34" color="#ffffff" />
            <text class="profile-notice__badge">{{ profile.unreadMessages }}</text>
          </view>
        </view>

        <view
          class="profile-identity"
          role="button"
          tabindex="0"
          aria-label="个人资料"
          data-key-action="profile-identity"
          @tap="goRoute('/pages/user/info')"
          @keydown.enter.stop.prevent="goRoute('/pages/user/info')"
          @keydown.space.stop.prevent="goRoute('/pages/user/info')"
        >
          <view class="profile-avatar">
            <uni-icons type="person" size="64" color="#ffffff" />
          </view>
          <view class="profile-identity__copy">
            <text class="profile-identity__name">{{ profile.nickname }}</text>
            <text class="profile-identity__role">{{ profile.departmentRole }}</text>
            <text class="profile-identity__workspace">{{ profile.workspace }}</text>
          </view>
          <uni-icons type="right" size="25" color="#ffffff" />
        </view>

        <view class="profile-stat-grid">
          <view v-for="item in profileStats" :key="item.label" class="profile-stat">
            <text class="profile-stat__value">{{ item.value }}</text>
            <text class="profile-stat__label">{{ item.label }}</text>
          </view>
        </view>
      </view>

      <view class="profile-content">
        <view class="urgent-task">
          <view class="urgent-task__heading">
            <view class="urgent-task__label">
              <text class="profile-glyph profile-glyph--urgent cicon-flash-on"></text>
              <text>紧急任务</text>
            </view>
            <prototype-status-tag label="今日截止" tone="danger" />
          </view>
          <text class="urgent-task__title">工业投资完成额（2026年上半年）</text>
          <text class="urgent-task__meta">市工业和信息化局 · 截止 18:00</text>
          <view
            class="urgent-task__button"
            role="button"
            tabindex="0"
            aria-label="立即填报"
            data-key-action="urgent-report"
            @tap="goRoute('/pages/region/reporting-form')"
            @keydown.enter.stop.prevent="goRoute('/pages/region/reporting-form')"
            @keydown.space.stop.prevent="goRoute('/pages/region/reporting-form')"
          >
            <text>立即填报</text>
            <uni-icons type="right" size="18" color="#ffffff" />
          </view>
        </view>

        <view class="service-card">
          <view class="service-card__heading">
            <view class="service-card__marker"></view>
            <text>常用服务</text>
          </view>
          <view class="service-list">
            <view
              v-for="item in commonServices"
              :key="item.title"
              class="service-row"
              role="button"
              tabindex="0"
              :aria-label="item.title"
              :data-key-action="item.action"
              @tap="goRoute(item.url)"
              @keydown.enter.stop.prevent="goRoute(item.url)"
              @keydown.space.stop.prevent="goRoute(item.url)"
            >
              <view class="service-row__icon is-primary">
                <text
                  class="profile-glyph profile-glyph--service"
                  :class="item.icon"
                ></text>
              </view>
              <view class="service-row__copy">
                <text class="service-row__title">{{ item.title }}</text>
                <text class="service-row__note">{{ item.note }}</text>
              </view>
              <uni-icons type="right" size="22" color="#102b4d" />
            </view>
          </view>
        </view>

        <view class="service-card service-card--secondary">
          <view class="service-list">
            <view
              v-for="item in settingsServices"
              :key="item.title"
              class="service-row"
              role="button"
              tabindex="0"
              :aria-label="item.title"
              :data-key-action="item.action"
              @tap="goRoute(item.url)"
              @keydown.enter.stop.prevent="goRoute(item.url)"
              @keydown.space.stop.prevent="goRoute(item.url)"
            >
              <view class="service-row__icon">
                <text
                  class="profile-glyph profile-glyph--service is-muted"
                  :class="item.icon"
                ></text>
              </view>
              <view class="service-row__copy">
                <text class="service-row__title">{{ item.title }}</text>
                <text class="service-row__note">{{ item.note }}</text>
              </view>
              <uni-icons type="right" size="22" color="#102b4d" />
            </view>
          </view>
        </view>
      </view>
    </view>
    <region-tabbar v-if="!isPrototypeCanvas" active-path="/pages/index/user" />
  </s-layout>
</template>

<script setup>
  import { onLoad, onShow } from '@dcloudio/uni-app';
  import { ref } from 'vue';
  import sheep from '@/sheep';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import PrototypeStatusTag from '@/region/components/prototype-status-tag.vue';
  import { createProfileFixture } from '@/region/mock/profile';
  import ProfilePrototypeCanvas from '@/region/components/profile-prototype-canvas.vue';
  import RegionTabbar from '@/region/components/region-tabbar.vue';

  uni.hideTabBar({ fail: () => {} });

  const userStore = sheep.$store('user');
  const isPrototypeCanvas = ref(false);
  const profile = createProfileFixture();
  const profileStats = Object.freeze([
    Object.freeze({ label: '待填报', value: profile.pendingReports }),
    Object.freeze({ label: '待审核', value: profile.pendingReviews }),
    Object.freeze({ label: '待处置', value: profile.pendingDisposals }),
    Object.freeze({ label: '本月完成', value: profile.completedThisMonth }),
  ]);
  const commonServices = Object.freeze([
    Object.freeze({
      title: '消息中心',
      note: '3条未读消息',
      icon: 'cicon-mail-o',
      action: 'service-messages',
      url: '/pages/region/messages',
    }),
    Object.freeze({
      title: '我的填报',
      note: '3项待填 · 2项待审核',
      icon: 'cicon-event-list',
      action: 'service-reporting',
      url: '/pages/region/reporting-tasks',
    }),
    Object.freeze({
      title: '我的收藏',
      note: '6个常用指标',
      icon: 'cicon-equalizer',
      action: 'service-favorites',
      url: '/pages/region/indicators',
    }),
    Object.freeze({
      title: '知识库',
      note: '政策与指标口径',
      icon: 'cicon-book',
      action: 'service-knowledge',
      url: '/pages/region/news',
    }),
  ]);
  const settingsServices = Object.freeze([
    Object.freeze({
      title: '数据权限',
      note: '当前可查看市级授权数据',
      icon: 'cicon-lock-o',
      action: 'service-permissions',
      url: '/pages/region/indicators',
    }),
    Object.freeze({
      title: '反馈与帮助',
      note: '产品问题与使用指南',
      icon: 'cicon-info-o',
      action: 'service-help',
      url: '/pages/public/richtext',
    }),
    Object.freeze({
      title: '设置',
      note: '通知、隐私与账号安全',
      icon: 'cicon-settings-o',
      action: 'service-settings',
      url: '/pages/public/setting',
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

  onLoad((options = {}) => {
    isPrototypeCanvas.value =
      options?.prototypeVisual === '1' && options?.prototypeScene === 'profile';
  });

  onShow(() => {
    if (ensureLogin()) userStore.updateUserData();
  });
</script>

<style lang="scss" scoped>
  .profile-page {
    min-height: 1840rpx;
    box-sizing: border-box;
    padding-bottom: calc(58px + env(safe-area-inset-bottom));
    background: #fafbff;
    color: #102646;
    font-family:
      'PingFang SC',
      'Microsoft YaHei',
      sans-serif;
    -webkit-font-smoothing: antialiased;
    font-synthesis: none;
    text-rendering: geometricPrecision;
  }

  .profile-hero {
    height: 420rpx;
    box-sizing: border-box;
    padding: 47rpx 29rpx 32rpx;
    background:
      radial-gradient(ellipse 68% 52% at 50% 84%, rgba(111, 124, 201, 0.29) 0%, transparent 76%),
      radial-gradient(ellipse 58% 62% at 0% 100%, rgba(56, 62, 151, 0.27) 0%, transparent 77%),
      radial-gradient(ellipse 27% 49% at 73% 17%, rgba(38, 101, 190, 0.38) 0%, transparent 74%),
      radial-gradient(ellipse 63% 92% at 59% 65%, rgba(5, 49, 153, 0.86) 0%, transparent 68%),
      radial-gradient(ellipse 35% 70% at 94% 35%, rgba(57, 72, 135, 0.42) 0%, transparent 72%),
      linear-gradient(122deg, #020a39 0%, #061753 49%, #293a6b 100%);
    color: #fff;
  }

  .profile-hero__heading,
  .profile-identity,
  .profile-notice,
  .urgent-task__heading,
  .urgent-task__label,
  .service-card__heading,
  .service-row,
  .urgent-task__button {
    display: flex;
    align-items: center;
  }

  .profile-hero__heading {
    justify-content: space-between;
  }

  .profile-hero__title {
    font-size: 36rpx;
    font-weight: 700;
    letter-spacing: 2.5rpx;
    transform: translateX(1px);
  }

  .profile-glyph {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }

  .profile-glyph--urgent {
    color: #f47731;
    font-size: 29rpx;
  }

  .profile-glyph--service {
    color: #2363ee;
    font-size: 39rpx;
  }

  .profile-glyph--service.is-muted {
    color: #7d8eaa;
  }

  .profile-notice {
    position: relative;
    justify-content: center;
    width: 56rpx;
    height: 56rpx;
    transform: translate(1px, -1px);
  }

  .profile-notice__badge {
    position: absolute;
    top: -12rpx;
    right: -7rpx;
    display: flex;
    width: 34rpx;
    height: 34rpx;
    align-items: center;
    justify-content: center;
    border: 3rpx solid #1842a5;
    border-radius: 50%;
    background: #ea573c;
    color: #fff;
    font-size: 18rpx;
    font-weight: 700;
  }

  .profile-identity {
    margin-top: 33rpx;
    align-items: flex-start;
  }

  .profile-avatar {
    display: flex;
    width: 103rpx;
    height: 103rpx;
    box-sizing: border-box;
    flex: none;
    align-items: center;
    justify-content: center;
    border: 2rpx solid rgba(255, 255, 255, 0.26);
    border-radius: 30rpx;
    background: rgba(255, 255, 255, 0.1);
    margin-top: 5rpx;
    transform: translateY(1px);
  }

  .profile-identity__copy {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    margin-left: 25rpx;
    margin-top: 0;
  }

  .profile-identity__name {
    font-size: 32rpx;
    font-weight: 600;
    line-height: 46rpx;
    transform: translate(-1rpx, -1rpx) scaleX(1.01);
    transform-origin: left center;
  }

  .profile-identity__role {
    margin-top: 2rpx;
    color: rgba(255, 255, 255, 0.79);
    font-size: 18rpx;
    transform: translateX(-1rpx) scaleX(0.94);
    transform-origin: left center;
  }

  .profile-identity__workspace {
    margin-top: 14rpx;
    color: rgba(255, 255, 255, 0.49);
    font-size: 16rpx;
    transform: translate(-1rpx, 3rpx) scaleX(0.96);
    transform-origin: left center;
  }

  .profile-identity > uni-icons {
    align-self: center;
  }

  .profile-stat-grid {
    display: grid;
    height: 100rpx;
    margin-top: 39rpx;
    overflow: hidden;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border: 2rpx solid rgba(255, 255, 255, 0.16);
    border-radius: 22rpx;
    background: rgba(255, 255, 255, 0.08);
  }

  .profile-stat {
    position: relative;
    display: flex;
    min-width: 0;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .profile-stat + .profile-stat {
    border-left: 1rpx solid rgba(255, 255, 255, 0.17);
  }

  .profile-stat__value {
    font-size: 33rpx;
    font-weight: 600;
    line-height: 1;
  }

  .profile-stat__label {
    margin-top: 2rpx;
    color: rgba(255, 255, 255, 0.62);
    font-size: 16rpx;
  }

  .profile-content {
    padding: 28rpx 23rpx 85rpx;
  }

  .urgent-task {
    min-height: 229rpx;
    box-sizing: border-box;
    padding: 21rpx 25rpx 25rpx;
    border: 2rpx solid #edcfb3;
    border-radius: 20rpx;
    background: linear-gradient(112deg, #fff4f0 0%, #fef9f5 60%, #fffffd 100%);
  }

  .urgent-task__heading {
    min-height: 40rpx;
    justify-content: space-between;
  }

  .urgent-task :deep(.prototype-status-tag) {
    min-height: 32rpx;
    padding: 3rpx 14rpx;
    border: 1rpx solid #f0c9bd;
    border-radius: 20rpx;
    background: transparent;
    color: #e57851;
    font-size: 19rpx;
    transform: translateY(3rpx);
  }

  .urgent-task__label {
    gap: 9rpx;
    color: #e16e33;
    font-size: 23rpx;
    font-weight: 500;
  }

  .urgent-task__title,
  .urgent-task__meta {
    display: block;
  }

  .urgent-task__title {
    margin-top: 21rpx;
    font-size: 25rpx;
    font-weight: 500;
  }

  .urgent-task__meta {
    margin-top: 8rpx;
    color: #8a929e;
    font-size: 19rpx;
  }

  .urgent-task__button {
    width: 143rpx;
    height: 53rpx;
    margin: 12rpx 0 0;
    justify-content: center;
    gap: 5rpx;
    border: 0;
    border-radius: 11rpx;
    background: #f17333;
    color: #fff;
    font-size: 20rpx;
    line-height: 53rpx;
  }

  .service-card {
    margin-top: 23rpx;
    overflow: hidden;
    border: 2rpx solid #e1e8f0;
    border-radius: 22rpx;
    background: #fff;
  }

  .service-card--secondary {
    margin-top: 24rpx;
  }

  .service-card--secondary .service-list {
    padding-top: 24rpx;
    padding-bottom: 18rpx;
  }

  .service-card__heading {
    height: 94rpx;
    padding: 0 24rpx;
    gap: 14rpx;
    font-size: 30rpx;
    font-weight: 500;
    transform: translateY(2rpx);
  }

  .service-card__marker {
    width: 6rpx;
    height: 35rpx;
    border-radius: 4rpx;
    background: #2f6cff;
  }

  .service-list {
    padding: 0 23rpx;
  }

  .service-card:not(.service-card--secondary) .service-list {
    padding-bottom: 21rpx;
  }

  .service-row {
    min-height: 107rpx;
    box-sizing: border-box;
    padding: 0 11rpx;
    border-bottom: 1rpx solid #dce4ec;
  }

  .service-row:last-child {
    border-bottom: 0;
  }

  .service-row__icon {
    display: flex;
    width: 67rpx;
    height: 67rpx;
    flex: none;
    align-items: center;
    justify-content: center;
    border-radius: 17rpx;
    background: #f3f5f8;
  }

  .service-row__icon.is-primary {
    background: #f1f5ff;
  }

  .service-row__copy {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    margin-left: 23rpx;
    transform: translateY(4rpx);
  }

  .service-row__title {
    font-size: 19rpx;
    font-weight: 600;
  }

  .service-row__note {
    margin-top: 5rpx;
    color: #8a94a2;
    font-size: 15rpx;
  }
</style>

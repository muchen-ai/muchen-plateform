<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#f8f9fc' }">
    <view class="reporting-tasks-page">
      <view class="reporting-header">
        <view class="reporting-header__back" @tap="goBack">
          <uni-icons type="left" size="34" color="#10233f" />
        </view>
        <view class="reporting-header__copy">
          <text class="reporting-header__title">我的填报</text>
          <text class="reporting-header__subtitle">当前账号的指标填报任务</text>
        </view>
      </view>

      <view class="reporting-content">
        <view class="reporting-tabs" role="tablist">
          <view
            v-for="tab in tabs"
            :key="tab.value"
            class="reporting-tab"
            :class="{ 'is-active': activeStatus === tab.value }"
            role="tab"
            :aria-selected="activeStatus === tab.value"
            @tap="selectStatus(tab.value)"
          >
            <text>{{ tab.label }}</text>
            <text class="reporting-tab__count">{{ taskCounts[tab.value] }}</text>
          </view>
        </view>

        <view class="reporting-task-list">
          <view
            v-for="task in visibleTasks"
            :key="task.id"
            class="reporting-task-card"
            :class="{ 'reporting-review-card': task.status === 'review' }"
          >
            <view class="reporting-task-card__meta">
              <text
                class="reporting-task-card__tag"
                :class="{
                  'is-urgent': task.severity === '紧急',
                  'is-review': task.status === 'review',
                }"
              >
                {{ task.status === 'review' ? task.reviewStatus : task.severity }}
              </text>
              <text class="reporting-task-card__period">{{ task.period }}</text>
            </view>
            <text class="reporting-task-card__title">{{ task.title }}</text>
            <view class="reporting-task-card__deadline">
              <uni-icons type="calendar" size="27" color="#7c8491" />
              <text>{{ task.status === 'review' ? `提交于 ${task.submittedAt}` : task.deadline }}</text>
            </view>
            <view v-if="task.status === 'review'" class="reporting-review-card__progress">
              <text class="reporting-review-card__step is-complete">已提交</text>
              <view class="reporting-review-card__connector" />
              <text class="reporting-review-card__step is-current">部门审核</text>
              <view class="reporting-review-card__connector" />
              <text class="reporting-review-card__step">归集入库</text>
            </view>
            <button v-else class="reporting-task-card__button" @tap="openReportingForm(task)">
              <text>进入填报</text>
              <uni-icons type="right" size="25" color="#ffffff" />
            </button>
          </view>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { PrototypeGateway } from '@/region/mock';

  const tabs = Object.freeze([
    Object.freeze({ value: 'pending', label: '待填报' }),
    Object.freeze({ value: 'review', label: '待审核' }),
    Object.freeze({ value: 'completed', label: '已完成' }),
  ]);
  const tasks = ref([]);
  const taskCounts = ref({ pending: 0, review: 0, completed: 0 });
  const activeStatus = ref('pending');
  const visibleTasks = computed(() =>
    tasks.value.filter((task) => task.status === activeStatus.value),
  );

  const loadTasks = async () => {
    const fixture = await PrototypeGateway.getReportingTasks();
    tasks.value = fixture.tasks.map((task) => Object.freeze({ ...task }));
    taskCounts.value = { ...fixture.counts };
  };

  const selectStatus = (status) => {
    activeStatus.value = status;
  };

  const openReportingForm = (task) => {
    sheep.$router.go('/pages/region/reporting-form', {
      taskId: task.id,
      prototypeScene: 'empty',
    });
  };

  const goBack = () => sheep.$router.back();

  onLoad((options) => {
    if (['pending', 'review', 'completed'].includes(options?.prototypeScene)) {
      activeStatus.value = options.prototypeScene;
    }
  });
  loadTasks();
</script>

<style lang="scss" scoped>
  .reporting-tasks-page {
    min-height: 1623rpx;
    box-sizing: border-box;
    background: #f8f9fc;
    color: #10233f;
    font-family:
      'PingFang SC',
      'Microsoft YaHei',
      sans-serif;
  }

  .reporting-header {
    position: relative;
    display: flex;
    height: 118rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-bottom: 2rpx solid #e3e7ed;
    background: #fff;
  }

  .reporting-header__back {
    position: absolute;
    left: 24rpx;
    display: flex;
    width: 54rpx;
    height: 64rpx;
    align-items: center;
  }

  .reporting-header__copy {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .reporting-header__title {
    font-size: 34rpx;
    font-weight: 650;
    letter-spacing: 1rpx;
    line-height: 45rpx;
  }

  .reporting-header__subtitle {
    color: #89919e;
    font-size: 19rpx;
    line-height: 28rpx;
  }

  .reporting-content {
    padding: 28rpx 23rpx 100rpx;
  }

  .reporting-tabs {
    display: grid;
    height: 82rpx;
    grid-template-columns: repeat(3, 1fr);
    border-bottom: 2rpx solid #dfe4eb;
    background: #fff;
  }

  .reporting-tab {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10rpx;
    color: #7d8490;
    font-size: 21rpx;
  }

  .reporting-tab::after {
    position: absolute;
    right: 28rpx;
    bottom: 0;
    left: 28rpx;
    height: 0;
    border-radius: 5rpx 5rpx 0 0;
    background: #2167ee;
    content: '';
  }

  .reporting-tab.is-active {
    color: #1262e7;
    font-weight: 600;
  }

  .reporting-tab.is-active::after {
    height: 6rpx;
  }

  .reporting-tab__count {
    display: flex;
    min-width: 36rpx;
    height: 36rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    padding: 0 8rpx;
    border-radius: 18rpx;
    background: #f0f2f5;
    color: #606875;
    font-size: 18rpx;
  }

  .reporting-tab.is-active .reporting-tab__count {
    background: #eef4ff;
    color: #1765e8;
  }

  .reporting-task-list {
    display: flex;
    flex-direction: column;
    gap: 20rpx;
    margin-top: 24rpx;
  }

  .reporting-task-card {
    height: 250rpx;
    box-sizing: border-box;
    padding: 22rpx 24rpx;
    border: 2rpx solid #dce3eb;
    border-radius: 22rpx;
    background: #fff;
    box-shadow: 0 5rpx 15rpx rgba(36, 64, 97, 0.035);
  }

  .reporting-task-card__meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .reporting-task-card__tag {
    display: inline-flex;
    height: 34rpx;
    align-items: center;
    padding: 0 15rpx;
    border: 2rpx solid #f0d8c7;
    border-radius: 20rpx;
    background: #fff8f2;
    color: #c97a49;
    font-size: 18rpx;
    font-weight: 600;
  }

  .reporting-task-card__tag.is-urgent {
    border-color: #efc9c9;
    background: #fff6f6;
    color: #d54b4b;
  }

  .reporting-task-card__tag.is-review {
    border-color: #cbdafa;
    background: #f1f5ff;
    color: #2164df;
  }

  .reporting-task-card__period {
    color: #7e8793;
    font-size: 16rpx;
  }

  .reporting-task-card__title {
    display: block;
    margin-top: 16rpx;
    color: #122541;
    font-size: 25rpx;
    font-weight: 650;
    line-height: 36rpx;
  }

  .reporting-task-card__deadline {
    display: flex;
    align-items: center;
    gap: 10rpx;
    margin-top: 9rpx;
    color: #7e8793;
    font-size: 18rpx;
    line-height: 27rpx;
  }

  .reporting-task-card__button {
    display: flex;
    width: 144rpx;
    height: 54rpx;
    align-items: center;
    justify-content: center;
    gap: 4rpx;
    margin: 15rpx 0 0;
    padding: 0;
    border: 0;
    border-radius: 8rpx;
    background: #2464ec;
    color: #fff;
    font-size: 20rpx;
    line-height: 54rpx;
  }

  .reporting-task-card__button::after {
    border: 0;
  }

  .reporting-review-card {
    height: 220rpx;
  }

  .reporting-review-card__progress {
    display: grid;
    align-items: center;
    grid-template-columns: max-content minmax(0, 1fr) max-content minmax(0, 1fr) max-content;
    gap: 8rpx;
    margin-top: 20rpx;
  }

  .reporting-review-card__step {
    color: #7e8793;
    font-size: 17rpx;
    line-height: 26rpx;
    white-space: nowrap;
  }

  .reporting-review-card__step.is-complete {
    color: #4d9c88;
  }

  .reporting-review-card__step.is-current {
    color: #2364df;
    font-weight: 600;
  }

  .reporting-review-card__connector {
    height: 4rpx;
    border-radius: 2rpx;
    background: #dce3eb;
  }

</style>

<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#f8f9fc' }">
    <pending-reporting-tasks-prototype-canvas
      v-if="isPendingPrototypeCanvas"
      @go-back="goBack"
      @open-reporting-form="openPendingPrototypeForm"
    />
    <pending-review-tasks-prototype-canvas
      v-else-if="isReviewPrototypeCanvas"
      @go-back="goBack"
      @switch-dynamic="switchReviewPrototypeToDynamic"
      @open-reporting-form="openReviewPrototypeForm"
    />
    <submitted-task-list-prototype-canvas
      v-else-if="isSubmittedPrototypeCanvas"
      @go-back="goBack"
      @switch-dynamic="switchSubmittedPrototypeToDynamic"
      @open-reporting-form="openSubmittedPrototypeForm"
    />
    <view v-else class="reporting-tasks-page" :class="{ 'is-submitted-scene': isSubmittedScene }">
      <view class="reporting-header">
        <view class="reporting-header__back" @tap="goBack">
          <uni-icons :type="isSubmittedScene ? 'arrow-left' : 'left'" size="34" color="#10233f" />
        </view>
        <view class="reporting-header__copy">
          <text class="reporting-header__title">我的填报</text>
          <text class="reporting-header__subtitle">{{ headerSubtitle }}</text>
        </view>
      </view>

      <view class="reporting-content" :class="{ 'is-submitted-scene': isSubmittedScene }">
        <view v-if="errorMessage" class="reporting-task-error">
          <uni-icons type="info-filled" size="15" color="#bd6d1a" />
          <text>{{ errorMessage }}</text>
          <text class="reporting-task-error__retry" @tap="loadTasks(prototypeScene)">重试</text>
        </view>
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

        <view v-if="isSubmittedScene" class="reporting-submitted-notice">
          <view class="reporting-submitted-notice__icon">
            <uni-icons type="checkmarkempty" size="25" color="#ffffff" />
          </view>
          <text>“工业投资完成额”已提交，待填报从3项变为2项，待审核增至3项。</text>
        </view>

        <view class="reporting-task-list" :class="{ 'is-submitted-scene': isSubmittedScene }">
          <view
            v-for="task in visibleTasks"
            :key="task.id"
            class="reporting-task-card"
            :class="{ 'reporting-review-card': task.status === 'review' }"
            :role="task.status === 'review' ? 'button' : undefined"
            @tap="openTaskDetail(task)"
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
              <uni-icons v-if="isSubmittedScene" type="calendar" size="30" color="#7c8491" />
              <template v-else>
                <uni-icons type="calendar" size="27" color="#7c8491" />
              </template>
              <text>{{
                task.status === 'review' ? `提交于 ${task.submittedAt}` : task.deadline
              }}</text>
            </view>
            <view v-if="task.status === 'review'" class="reporting-review-card__progress">
              <text class="reporting-review-card__step is-complete">已提交</text>
              <view class="reporting-review-card__connector" />
              <text class="reporting-review-card__step is-current">部门审核</text>
              <view class="reporting-review-card__connector" />
              <text class="reporting-review-card__step">归集入库</text>
            </view>
            <button
              v-else-if="task.status === 'pending'"
              class="reporting-task-card__button"
              @tap="openReportingForm(task)"
            >
              <text>进入填报</text>
              <uni-icons type="right" size="25" color="#ffffff" />
            </button>
          </view>
        </view>
        <s-empty
          v-if="!tasks.length && !errorMessage"
          icon="/static/data-empty.png"
          text="当前暂无填报任务"
          paddingTop="120"
        />
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { createSubmittedTaskListFixture } from '@/region/mock/submitted-tasks';
  import { loadReportingTasks } from '@/region/shared/reporting-task-live';
  import PendingReportingTasksPrototypeCanvas from '@/region/components/pending-reporting-tasks-prototype-canvas.vue';
  import PendingReviewTasksPrototypeCanvas from '@/region/components/pending-review-tasks-prototype-canvas.vue';
  import SubmittedTaskListPrototypeCanvas from '@/region/components/submitted-task-list-prototype-canvas.vue';

  const tabs = Object.freeze([
    Object.freeze({ value: 'pending', label: '待填报' }),
    Object.freeze({ value: 'review', label: '待审核' }),
    Object.freeze({ value: 'completed', label: '已完成' }),
  ]);
  const supportedPrototypeScenes = Object.freeze(['pending', 'review', 'completed', 'submitted']);
  const tasks = ref([]);
  const taskCounts = ref({ pending: 0, review: 0, completed: 0 });
  const activeStatus = ref('pending');
  const prototypeScene = ref('pending');
  const isPendingPrototypeCanvas = ref(false);
  const isReviewPrototypeCanvas = ref(false);
  const isSubmittedPrototypeCanvas = ref(false);
  const errorMessage = ref('');
  const isSubmittedScene = computed(() => prototypeScene.value === 'submitted');
  const headerSubtitle = computed(() =>
    isSubmittedScene.value ? '提交后任务状态已同步' : '当前账号的指标填报任务',
  );
  const visibleTasks = computed(() =>
    tasks.value.filter((task) => task.status === activeStatus.value),
  );

  const loadTasks = async (scene) => {
    const result = await loadReportingTasks(scene);
    tasks.value = result.fixture.tasks.map((task) => Object.freeze({ ...task }));
    taskCounts.value = { ...result.fixture.counts };
    errorMessage.value = result.error?.message || '';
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

  const openPendingPrototypeForm = (taskId) => {
    sheep.$router.go('/pages/region/reporting-form', {
      taskId,
      prototypeScene: 'empty',
    });
  };

  const openReviewPrototypeForm = (taskId) => {
    sheep.$router.go('/pages/region/reporting-form', {
      taskId,
      prototypeScene: 'empty',
    });
  };

  const switchReviewPrototypeToDynamic = (status) => {
    isReviewPrototypeCanvas.value = false;
    activeStatus.value = status;
  };

  const openSubmittedPrototypeForm = (taskId) => {
    sheep.$router.go('/pages/region/reporting-form', {
      taskId,
      prototypeScene: 'empty',
    });
  };

  const switchSubmittedPrototypeToDynamic = (status) => {
    isSubmittedPrototypeCanvas.value = false;
    activeStatus.value = status;
  };

  const openTaskDetail = (task) => {
    if (task.status !== 'review') return;

    sheep.$router.go('/pages/region/reporting-form', {
      taskId: task.id,
      prototypeScene: task.detailScene || 'empty',
    });
  };

  const goBack = () => sheep.$router.back();

  onLoad(async (options) => {
    const requestedScene = options?.prototypeScene || 'pending';
    const scene = supportedPrototypeScenes.includes(requestedScene) ? requestedScene : 'pending';
    prototypeScene.value = scene;
    isPendingPrototypeCanvas.value =
      options?.prototypeVisual === '1' && options?.prototypeScene === 'pending';
    isReviewPrototypeCanvas.value =
      options?.prototypeVisual === '1' && options?.prototypeScene === 'review';
    isSubmittedPrototypeCanvas.value =
      options?.prototypeVisual === '1' && options?.prototypeScene === 'submitted';
    activeStatus.value = scene === 'submitted' ? 'review' : scene;
    await loadTasks(scene);
  });
</script>

<style lang="scss" scoped>
  .reporting-tasks-page {
    min-height: 1623rpx;
    box-sizing: border-box;
    background: #f8f9fc;
    color: #10233f;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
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

  .reporting-task-error {
    display: flex;
    min-height: 58rpx;
    align-items: center;
    gap: 8rpx;
    margin-bottom: 16rpx;
    border: 1rpx solid #efdcb8;
    border-radius: 10rpx;
    padding: 0 14rpx;
    background: #fffaf0;
    color: #8d641f;
    font-size: 20rpx;
  }

  .reporting-task-error__retry {
    margin-left: auto;
    color: #1769e8;
  }

  .reporting-content.is-submitted-scene {
    padding-top: 26rpx;
  }

  .reporting-tasks-page.is-submitted-scene .reporting-header__copy {
    transform: translate(-35rpx, 2rpx);
  }

  .reporting-tasks-page.is-submitted-scene .reporting-header__title {
    font-size: 32rpx;
    font-weight: 600;
    transform: translate(3rpx, -3rpx);
  }

  .reporting-tasks-page.is-submitted-scene .reporting-header__subtitle {
    font-weight: 300;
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

  .reporting-task-list.is-submitted-scene {
    gap: 17rpx;
    margin-top: 23rpx;
  }

  .reporting-submitted-notice {
    display: flex;
    height: 80rpx;
    box-sizing: border-box;
    align-items: center;
    gap: 14rpx;
    margin-top: 21rpx;
    padding: 0 24rpx;
    border: 2rpx solid #cce2db;
    border-radius: 17rpx;
    background: #effaf7;
    color: #4d9c88;
    font-size: 17rpx;
    line-height: 28rpx;
  }

  .reporting-submitted-notice__icon {
    display: flex;
    width: 30rpx;
    height: 30rpx;
    flex: 0 0 30rpx;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: #4fb19d;
  }

  .reporting-submitted-notice > text {
    font-weight: 300;
    transform: translateY(2rpx);
  }

  .reporting-content.is-submitted-scene .reporting-tab {
    font-size: 19rpx;
    font-weight: 300;
  }

  .reporting-content.is-submitted-scene .reporting-tab.is-active {
    font-weight: 600;
  }

  .reporting-content.is-submitted-scene .reporting-tab::after {
    right: 45rpx;
    left: 45rpx;
  }

  .reporting-content.is-submitted-scene .reporting-tab__count {
    font-size: 16rpx;
    font-weight: 400;
  }

  .reporting-content.is-submitted-scene .reporting-task-card {
    padding: 23rpx 23rpx 22rpx;
  }

  .reporting-content.is-submitted-scene .reporting-task-card__tag {
    padding: 0 13rpx;
    font-size: 17rpx;
  }

  .reporting-content.is-submitted-scene .reporting-task-card__period {
    font-size: 15rpx;
    font-weight: 300;
  }

  .reporting-content.is-submitted-scene .reporting-task-card__title {
    margin-top: 18rpx;
    font-size: 25rpx;
    font-weight: 600;
  }

  .reporting-content.is-submitted-scene .reporting-task-card__deadline {
    font-size: 16rpx;
    font-weight: 300;
  }

  .reporting-content.is-submitted-scene .reporting-review-card__progress {
    margin-top: 20rpx;
  }

  .reporting-content.is-submitted-scene .reporting-review-card__step {
    font-size: 14rpx;
    font-weight: 300;
  }

  .reporting-content.is-submitted-scene .reporting-review-card__step.is-current {
    font-weight: 500;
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

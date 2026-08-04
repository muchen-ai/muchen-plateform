<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#fafbff' }">
    <reporting-department-overdue-prototype-canvas
      v-if="isOverduePrototypeCanvas"
      @back="goBack"
      @select-all="showPrototypeAllTasks"
      @select-overdue-task="selectPrototypeOverdueTask"
      @open-form="openPrototypeOverdueForm"
      @open-reminder="openReminder"
    />
    <reporting-department-prototype-canvas
      v-else-if="isPrototypeCanvas"
      @back="goBack"
      @contact="showPrototypeContactFeedback"
      @filter-overdue="showPrototypeOverdueTasks"
      @select-first-task="selectPrototypeFirstTask"
      @open-first-form="openPrototypeFirstForm"
      @open-reminder="openReminder"
    />
    <view v-else class="department-reporting-page">
      <view class="department-reporting-header">
        <view
          class="department-reporting-header__back"
          aria-label="返回"
          role="button"
          tabindex="0"
          @tap="goBack"
          @keydown.enter.prevent="goBack"
          @keydown.space.prevent="goBack"
        >
          <uni-icons type="arrowthinleft" size="47" color="#10233f" />
        </view>
        <view
          class="department-reporting-header__copy"
          aria-label="市住房城乡建设局部门填报详情"
        >
          <text class="department-reporting-header__title">
            {{ fixture.department.name }}
          </text>
          <text class="department-reporting-header__subtitle">部门填报详情</text>
        </view>
        <text class="department-reporting-header__tag">
          逾期{{ fixture.summary.overdue }}
        </text>
      </view>

      <view class="department-reporting-content">
        <view v-if="liveErrorMessage" class="department-reporting-live-error" role="status">
          <uni-icons type="info-filled" size="18" color="#bd6d1a" />
          <text>{{ liveErrorMessage || '实时部门填报数据暂不可用' }}</text>
          <text class="department-reporting-live-error__retry" @tap="loadLiveData">重试</text>
        </view>
        <view class="department-reporting-summary">
          <view class="department-reporting-summary__item">
            <text class="department-reporting-summary__label">应填任务</text>
            <text class="department-reporting-summary__value">
              {{ fixture.summary.total }}
            </text>
          </view>
          <view class="department-reporting-summary__item is-reported">
            <text class="department-reporting-summary__label">已填报</text>
            <text class="department-reporting-summary__value">
              {{ fixture.summary.reported }}
            </text>
          </view>
          <view class="department-reporting-summary__item is-pending">
            <text class="department-reporting-summary__label">待填报</text>
            <text class="department-reporting-summary__value">
              {{ fixture.summary.pending }}
            </text>
          </view>
          <view class="department-reporting-summary__item is-overdue">
            <text class="department-reporting-summary__label">逾期</text>
            <text class="department-reporting-summary__value">
              {{ fixture.summary.overdue }}
            </text>
          </view>
        </view>

        <view class="department-reporting-contact">
          <uni-icons type="person" size="46" color="#276dec" />
          <view class="department-reporting-contact__copy">
            <text class="department-reporting-contact__owner">
              责任人：{{ fixture.department.owner }}
            </text>
            <text class="department-reporting-contact__phone">
              联系电话：{{ fixture.department.phone }}
            </text>
          </view>
          <view
            class="department-reporting-contact__action"
            aria-label="联系责任人"
            role="button"
            tabindex="0"
            @tap="showContactFeedback"
            @keydown.enter.prevent="showContactFeedback"
            @keydown.space.prevent="showContactFeedback"
          >
            {{ contactFeedback ? '已复制' : '联系' }}
          </view>
        </view>

        <view class="department-reporting-filters" aria-label="任务筛选">
          <view
            v-for="filter in filters"
            :key="filter.value"
            class="department-reporting-filter"
            :class="{
              'is-active': activeFilter === filter.value,
              'is-overdue': filter.value === 'overdue',
            }"
            :aria-label="`筛选${filter.label}任务`"
            :aria-pressed="activeFilter === filter.value"
            role="button"
            tabindex="0"
            @tap="selectFilter(filter.value)"
            @keydown.enter.prevent="selectFilter(filter.value)"
            @keydown.space.prevent="selectFilter(filter.value)"
          >
            <text>{{ filter.label }}</text>
            <text>{{ fixture.summary[filter.countKey] }}</text>
          </view>
        </view>

        <view class="department-reporting-tasks">
          <view
            v-for="task in visibleTasks"
            :key="task.id"
            class="department-reporting-task"
            :class="{ 'is-overdue': task.status === 'overdue' }"
          >
            <view class="department-reporting-task__topline">
              <text
                class="department-reporting-task__status"
                :class="{ 'is-overdue': task.status === 'overdue' }"
              >
                {{ task.statusLabel }}
              </text>
              <text class="department-reporting-task__period">{{ task.period }}</text>
            </view>
            <text class="department-reporting-task__title">{{ task.title }}</text>
            <view class="department-reporting-task__deadline">
              <text
                class="cicon-time-o department-reporting-task__deadline-icon"
                aria-hidden="true"
              />
              <text>{{ task.deadlineLabel }}</text>
            </view>
            <view class="department-reporting-task__actions">
              <view
                class="department-reporting-task__selector"
                :aria-label="`选择${task.title}`"
                :aria-checked="selectedTaskIds.includes(task.id)"
                role="checkbox"
                tabindex="0"
                @tap="toggleTask(task.id)"
                @keydown.enter.prevent="toggleTask(task.id)"
                @keydown.space.prevent="toggleTask(task.id)"
              >
                <view
                  class="department-reporting-task__checkbox"
                  :class="{ 'is-selected': selectedTaskIds.includes(task.id) }"
                >
                  <uni-icons
                    v-if="selectedTaskIds.includes(task.id)"
                    type="checkmarkempty"
                    size="23"
                    color="#ffffff"
                  />
                </view>
                <text>选择</text>
              </view>
              <view
                class="department-reporting-task__entry"
                :aria-label="`进入${task.title}填报`"
                role="button"
                tabindex="0"
                @tap="openReportingForm(task)"
                @keydown.enter.prevent="openReportingForm(task)"
                @keydown.space.prevent="openReportingForm(task)"
              >
                <text>进入填报</text>
                <uni-icons type="arrowthinright" size="35" color="#ffffff" />
              </view>
            </view>
          </view>
        </view>

        <view class="department-reporting-reminder">
          <text class="department-reporting-reminder__hint">{{ reminderHint }}</text>
          <view
            class="department-reporting-reminder__action"
            aria-label="批量选择并催办"
            role="button"
            tabindex="0"
            @tap="openReminder"
            @keydown.enter.prevent="openReminder"
            @keydown.space.prevent="openReminder"
          >
            <text>批量选择并催办</text>
            <uni-icons type="arrowthinright" size="41" color="#ffffff" />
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
  import { createReportingDepartmentFixture } from '@/region/mock/reporting-department';
  import { loadReportingDepartment } from '@/region/shared/reporting-department-live';
  import ReportingDepartmentPrototypeCanvas from '@/region/components/reporting-department-prototype-canvas.vue';
  import ReportingDepartmentOverduePrototypeCanvas from '@/region/components/reporting-department-overdue-prototype-canvas.vue';

  const filters = Object.freeze([
    Object.freeze({ value: 'all', label: '全部', countKey: 'total' }),
    Object.freeze({ value: 'pending', label: '待填', countKey: 'pending' }),
    Object.freeze({ value: 'overdue', label: '逾期', countKey: 'overdue' }),
  ]);
  const fixture = ref(createReportingDepartmentFixture());
  const activeFilter = ref(fixture.value.initialFilter);
  const selectedTaskIds = ref(Object.freeze([]));
  const contactFeedback = ref(false);
  const isPrototypeVisual = ref(false);
  const liveErrorMessage = ref('');
  const liveDepartmentId = ref('');
  const isPrototypeCanvas = computed(
    () => isPrototypeVisual.value && activeFilter.value === 'all',
  );
  const isOverduePrototypeCanvas = computed(
    () => isPrototypeVisual.value && activeFilter.value === 'overdue',
  );

  const visibleTasks = computed(() =>
    activeFilter.value === 'all'
      ? fixture.value.tasks
      : fixture.value.tasks.filter((task) => task.status === activeFilter.value),
  );
  const reminderHint = computed(() => {
    if (selectedTaskIds.value.length > 0) {
      return `已选择${selectedTaskIds.value.length}项任务`;
    }
    if (activeFilter.value === 'overdue') {
      return `已筛选${fixture.value.summary.overdue}项逾期任务`;
    }
    return '可选择任务进行催办';
  });

  const selectFilter = (filter) => {
    activeFilter.value = filter;
  };
  const toggleTask = (taskId) => {
    selectedTaskIds.value = Object.freeze(
      selectedTaskIds.value.includes(taskId)
        ? selectedTaskIds.value.filter((id) => id !== taskId)
        : [...selectedTaskIds.value, taskId],
    );
  };
  const showContactFeedback = () => {
    contactFeedback.value = true;
  };
  const showPrototypeContactFeedback = () => {
    isPrototypeVisual.value = false;
    showContactFeedback();
  };
  const showPrototypeOverdueTasks = () => {
    isPrototypeVisual.value = false;
    selectFilter('overdue');
  };
  const showPrototypeAllTasks = () => {
    isPrototypeVisual.value = false;
    selectFilter('all');
  };
  const selectPrototypeFirstTask = () => {
    isPrototypeVisual.value = false;
    toggleTask('housing-sales-area');
  };
  const selectPrototypeOverdueTask = () => {
    isPrototypeVisual.value = false;
    toggleTask('urban-renewal-investment');
  };
  const goBack = () => sheep.$router.back();
  const openReportingForm = (task) => {
    sheep.$router.go('/pages/region/reporting-form', {
      taskId: task.id,
      prototypeScene: 'empty',
    });
  };
  const openPrototypeFirstForm = () => {
    const firstTask = fixture.value.tasks[0];
    if (firstTask) openReportingForm(firstTask);
  };
  const openPrototypeOverdueForm = () => {
    const overdueTask = fixture.value.tasks.find(
      (task) => task.id === 'urban-renewal-investment',
    );
    if (overdueTask) openReportingForm(overdueTask);
  };
  const openReminder = () => {
    sheep.$router.go('/pages/region/report-reminder', {
      taskIds: selectedTaskIds.value.join(','),
      prototypeScene: 'complete',
    });
  };

  const loadLiveData = async () => {
    const result = await loadReportingDepartment(
      { departmentId: liveDepartmentId.value || fixture.value.department.id },
      fixture.value,
    );
    fixture.value = result.fixture;
    liveErrorMessage.value = result.error?.message || '';
  };

  onLoad(async (options = {}) => {
    fixture.value = createReportingDepartmentFixture(options);
    activeFilter.value = fixture.value.initialFilter;
    selectedTaskIds.value = Object.freeze([]);
    contactFeedback.value = false;
    isPrototypeVisual.value = options.prototypeVisual === '1';
    liveDepartmentId.value = String(options?.departmentId ?? options?.id ?? '').trim();
    liveErrorMessage.value = '';
    if (!isPrototypeVisual.value) await loadLiveData();
  });
</script>

<style lang="scss" scoped>
  .department-reporting-page {
    min-height: 1718rpx;
    box-sizing: border-box;
    background: #fafbff;
    color: #10233f;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }

  .department-reporting-header {
    position: relative;
    display: flex;
    height: 118rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-bottom: 2rpx solid #e5e8ee;
    background: #ffffff;
  }

  .department-reporting-header__back {
    position: absolute;
    left: 33rpx;
    display: flex;
    width: 52rpx;
    height: 62rpx;
    align-items: center;
    justify-content: flex-start;
  }

  .department-reporting-header__back:focus-visible,
  .department-reporting-contact__action:focus-visible,
  .department-reporting-filter:focus-visible,
  .department-reporting-task__selector:focus-visible,
  .department-reporting-task__entry:focus-visible,
  .department-reporting-reminder__action:focus-visible {
    outline: 4rpx solid rgba(39, 109, 236, 0.38);
    outline-offset: 3rpx;
  }

  .department-reporting-header__copy {
    display: flex;
    flex-direction: column;
    align-items: center;
    transform: translate(-34rpx, 0);
  }

  .department-reporting-header__title {
    color: #10233f;
    font-size: 32rpx;
    font-weight: 500;
    letter-spacing: 0.4rpx;
    line-height: 44rpx;
    transform: scaleX(0.99);
  }

  .department-reporting-header__subtitle {
    color: #7f8490;
    font-size: 18rpx;
    font-weight: 300;
    line-height: 29rpx;
  }

  .department-reporting-header__tag {
    position: absolute;
    right: 24rpx;
    display: flex;
    height: 38rpx;
    box-sizing: border-box;
    align-items: center;
    padding: 0 15rpx;
    border: 2rpx solid #f3d2d0;
    border-radius: 22rpx;
    background: #fff7f6;
    color: #dc584e;
    font-size: 16rpx;
    font-weight: 500;
  }

  .department-reporting-content {
    padding: 29rpx 23rpx 53rpx;
  }

  .department-reporting-live-error {
    display: flex;
    min-height: 58rpx;
    box-sizing: border-box;
    align-items: center;
    gap: 8rpx;
    margin-bottom: 20rpx;
    padding: 0 16rpx;
    border: 2rpx solid #efdcb8;
    border-radius: 12rpx;
    background: #fffaf0;
    color: #8d641f;
    font-size: 17rpx;
  }

  .department-reporting-live-error__retry {
    margin-left: auto;
    color: #1769e8;
  }

  .department-reporting-summary {
    display: grid;
    height: 126rpx;
    box-sizing: border-box;
    grid-template-columns: 201fr 199fr 200fr 199fr;
    overflow: hidden;
    border: 2rpx solid #e0e5ec;
    border-radius: 20rpx;
    background: #ffffff;
  }

  .department-reporting-summary__item {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: 9rpx;
    border-right: 2rpx solid #e0e5ec;
  }

  .department-reporting-summary__item:last-child {
    border-right: 0;
  }

  .department-reporting-summary__label {
    color: #7d838f;
    font-size: 16rpx;
    font-weight: 300;
    transform: translateY(-10rpx);
  }

  .department-reporting-summary__value {
    color: #10233f;
    font-size: 36rpx;
    font-weight: 600;
    line-height: 40rpx;
    transform: translateY(-10rpx);
  }

  .department-reporting-summary__item.is-reported .department-reporting-summary__value {
    color: #44aa91;
  }

  .department-reporting-summary__item.is-pending .department-reporting-summary__value {
    color: #ee7735;
  }

  .department-reporting-summary__item.is-overdue .department-reporting-summary__value {
    color: #dd5146;
  }

  .department-reporting-contact {
    display: flex;
    height: 88rpx;
    box-sizing: border-box;
    align-items: center;
    margin-top: 21rpx;
    padding: 0 24rpx 0 21rpx;
    border: 2rpx solid #e0e5ec;
    border-radius: 18rpx;
    background: #ffffff;
  }

  .department-reporting-contact__copy {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 1rpx;
    margin-left: 12rpx;
    transform: translateY(3rpx);
  }

  .department-reporting-contact__owner {
    color: #25314a;
    font-size: 17rpx;
    letter-spacing: 0.4rpx;
    line-height: 25rpx;
  }

  .department-reporting-contact__phone {
    color: #7e8592;
    font-size: 15rpx;
    font-weight: 300;
    line-height: 24rpx;
  }

  .department-reporting-contact__action {
    display: flex;
    width: 67rpx;
    height: 44rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border: 2rpx solid #276dec;
    border-radius: 10rpx;
    color: #276dec;
    font-size: 16rpx;
  }

  .department-reporting-filters {
    display: flex;
    gap: 13rpx;
    margin-top: 23rpx;
    transform: translateX(-1px);
  }

  .department-reporting-filter {
    display: flex;
    min-width: 96rpx;
    height: 58rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    gap: 5rpx;
    padding: 0 19rpx;
    border: 2rpx solid #e0e5ec;
    border-radius: 31rpx;
    background: #ffffff;
    color: #7d838f;
    font-size: 17rpx;
  }

  .department-reporting-filter.is-active {
    min-width: 106rpx;
    border-color: #276dec;
    color: #276dec;
    font-weight: 500;
  }

  .department-reporting-filter.is-active.is-overdue {
    border-color: #dd5146;
    color: #dd5146;
  }

  .department-reporting-tasks {
    display: flex;
    flex-direction: column;
    gap: 17rpx;
    margin-top: 22rpx;
  }

  .department-reporting-task {
    display: flex;
    height: 249rpx;
    box-sizing: border-box;
    flex-direction: column;
    padding: 23rpx;
    border: 2rpx solid #e0e5ec;
    border-radius: 20rpx;
    background: #ffffff;
    transform: translateY(1px);
  }

  .department-reporting-task:nth-child(4) {
    transform: translateY(2px);
  }

  .department-reporting-task.is-overdue {
    border-color: #efc8c4;
    background: #fffdfd;
  }

  .department-reporting-task__topline {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .department-reporting-task__status {
    display: flex;
    height: 38rpx;
    box-sizing: border-box;
    align-items: center;
    padding: 0 15rpx;
    border: 2rpx solid #f3d8c8;
    border-radius: 20rpx;
    background: #fff9f5;
    color: #bf6335;
    font-size: 16rpx;
    font-weight: 500;
  }

  .department-reporting-task__status.is-overdue {
    border-color: #f1cfcc;
    background: #fff6f5;
    color: #d9564e;
  }

  .department-reporting-task__period {
    color: #7f8591;
    font-size: 15rpx;
    font-weight: 300;
    letter-spacing: 0.6rpx;
  }

  .department-reporting-task__title {
    margin-top: 18rpx;
    color: #10233f;
    font-size: 25rpx;
    font-weight: 500;
    line-height: 35rpx;
    transform: translateY(1px) scale(0.99, 0.96);
    transform-origin: left center;
  }

  .department-reporting-task__deadline {
    display: flex;
    align-items: center;
    gap: 10rpx;
    margin-top: 9rpx;
    color: #7d8492;
    font-size: 15rpx;
    line-height: 27rpx;
    transform: translateY(4px);
  }

  .department-reporting-task__deadline-icon {
    color: #7c8493;
    font-size: 28rpx;
    line-height: 28rpx;
  }

  .department-reporting-task__actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: auto;
  }

  .department-reporting-task__selector {
    display: flex;
    align-items: center;
    gap: 10rpx;
    margin-left: 10rpx;
    color: #7e8592;
    font-size: 15rpx;
  }

  .department-reporting-task__checkbox {
    display: flex;
    width: 29rpx;
    height: 29rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border: 2rpx solid #cfd8e4;
    border-radius: 8rpx;
    background: #ffffff;
  }

  .department-reporting-task__checkbox.is-selected {
    border-color: #276dec;
    background: #276dec;
  }

  .department-reporting-task__entry {
    display: flex;
    width: 139rpx;
    height: 51rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    gap: 8rpx;
    border-radius: 10rpx;
    background: #2353f3;
    color: #ffffff;
    font-size: 17rpx;
    transform: translate(0, -1px);
  }

  .department-reporting-task:nth-child(2) .department-reporting-task__entry,
  .department-reporting-task:nth-child(3) .department-reporting-task__entry {
    transform: translate(0, 0);
  }

  .department-reporting-task:nth-child(3) .department-reporting-task__title {
    transform: translateY(2px) scale(0.99, 0.96);
  }

  .department-reporting-reminder {
    display: flex;
    height: 107rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: space-between;
    margin-top: 24rpx;
    padding: 0 20rpx 0 22rpx;
    border: 2rpx solid #efd5be;
    border-radius: 19rpx;
    background: #fffaf6;
  }

  .department-reporting-reminder__hint {
    color: #7d838f;
    font-size: 15rpx;
    font-weight: 300;
  }

  .department-reporting-reminder__action {
    display: flex;
    width: 208rpx;
    height: 64rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    gap: 13rpx;
    border-radius: 11rpx;
    background: #f47732;
    box-shadow: 0 10rpx 24rpx rgba(244, 119, 50, 0.18);
    color: #ffffff;
    font-size: 18rpx;
    font-weight: 500;
    transform: translateX(1px);
  }
</style>

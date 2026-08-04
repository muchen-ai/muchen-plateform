<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#fafbff' }">
    <reporting-progress-prototype-canvas
      v-if="isPrototypeCanvas"
      @back="goBack"
      @filter="showAbnormalDepartments"
      @open-finance="openFinanceDepartment"
      @open-reminder="openBatchReminder"
      @open-reports="openMyReports"
    />
    <view v-else class="reporting-progress-page">
      <view class="reporting-progress-header">
        <view
          class="reporting-progress-header__back"
          aria-label="返回"
          role="button"
          tabindex="0"
          @tap="goBack"
          @keydown.enter.prevent="goBack"
          @keydown.space.prevent="goBack"
        >
          <uni-icons type="arrowthinleft" size="52" color="#10233f" />
        </view>
        <view class="reporting-progress-header__copy">
          <text class="reporting-progress-header__title">填报进度</text>
          <text class="reporting-progress-header__subtitle">{{ fixture.period }}</text>
        </view>
        <text class="reporting-progress-header__tag">{{ dataTag }}</text>
      </view>

      <view class="reporting-progress-content">
        <view v-if="errorMessage" class="reporting-progress-error" role="status">
          <uni-icons type="info-filled" size="15" color="#bd6d1a" />
          <text>{{ errorMessage }}</text>
          <text class="reporting-progress-error__retry" @tap="loadProgress">重试</text>
        </view>
        <view class="reporting-progress-summary">
          <view class="reporting-progress-ring">
            <canvas
              id="reporting-progress-ring"
              class="reporting-progress-ring__canvas"
              canvas-id="reporting-progress-ring"
              width="244"
              height="244"
            />
            <view class="reporting-progress-ring__copy">
              <text class="reporting-progress-ring__value">
                {{ fixture.summary.completion }}%
              </text>
              <text class="reporting-progress-ring__label">总体完成率</text>
            </view>
          </view>

          <view class="reporting-progress-summary__counts">
            <view class="reporting-progress-count">
              <text class="reporting-progress-count__value">{{ fixture.summary.reported }}</text>
              <text class="reporting-progress-count__label">已填报</text>
            </view>
            <view class="reporting-progress-count">
              <text class="reporting-progress-count__value">{{ fixture.summary.pending }}</text>
              <text class="reporting-progress-count__label">待填报</text>
            </view>
            <view class="reporting-progress-count reporting-progress-count--danger">
              <text class="reporting-progress-count__value">{{ fixture.summary.overdue }}</text>
              <text class="reporting-progress-count__label">逾期</text>
            </view>
          </view>

          <view class="reporting-progress-countdown">
            <text class="cicon-time-o reporting-progress-countdown__icon" aria-hidden="true" />
            <text class="reporting-progress-countdown__label">距截止时间还有</text>
            <text class="reporting-progress-countdown__value">
              {{ fixture.summary.remaining }}
            </text>
          </view>
        </view>

        <view class="reporting-progress-departments">
          <view class="reporting-progress-departments__header">
            <view class="reporting-progress-departments__title">
              <view class="reporting-progress-departments__bar" />
              <text>部门进度</text>
            </view>
            <view
              class="reporting-progress-filter"
              aria-label="筛选部门"
              role="button"
              tabindex="0"
              @tap="toggleDepartmentFilter"
              @keydown.enter.prevent="toggleDepartmentFilter"
              @keydown.space.prevent="toggleDepartmentFilter"
            >
              <text class="cicon-filter reporting-progress-filter__icon" aria-hidden="true" />
              <text>{{ abnormalOnly ? '仅看异常' : '筛选' }}</text>
            </view>
          </view>

          <view
            v-for="department in visibleDepartments"
            :key="department.id"
            class="reporting-progress-department"
            :aria-label="`查看${department.name}填报详情`"
            role="button"
            tabindex="0"
            @tap="openDepartment(department)"
            @keydown.enter.prevent="openDepartment(department)"
            @keydown.space.prevent="openDepartment(department)"
          >
            <view class="reporting-progress-department__topline">
              <text class="reporting-progress-department__name">{{ department.name }}</text>
              <view class="reporting-progress-department__meta">
                <text>{{ department.reported }}/{{ department.total }}</text>
                <text
                  class="reporting-progress-department__status"
                  :class="{
                    'is-normal': department.status === '正常',
                    'is-overdue': department.overdue > 0,
                  }"
                >
                  {{ department.status }}
                </text>
              </view>
            </view>
            <view class="reporting-progress-department__track">
              <view
                class="reporting-progress-department__fill"
                :style="{ width: `${department.completion}%` }"
              />
            </view>
            <text class="reporting-progress-department__completion">
              完成率 {{ department.completion }}%
            </text>
          </view>
        </view>

        <view class="reporting-progress-actions">
          <view
            class="reporting-progress-action reporting-progress-action--secondary"
            aria-label="批量催办"
            role="button"
            tabindex="0"
            @tap="openBatchReminder"
            @keydown.enter.prevent="openBatchReminder"
            @keydown.space.prevent="openBatchReminder"
          >
            <text class="cicon-sound reporting-progress-action__icon" aria-hidden="true" />
            <text>批量催办</text>
          </view>
          <view
            class="reporting-progress-action reporting-progress-action--primary"
            aria-label="查看我的填报"
            role="button"
            tabindex="0"
            @tap="openMyReports"
            @keydown.enter.prevent="openMyReports"
            @keydown.space.prevent="openMyReports"
          >
            <text>查看我的填报</text>
            <uni-icons type="arrowthinright" size="40" color="#ffffff" />
          </view>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, nextTick, ref } from 'vue';
  import { onLoad, onReady } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { createReportingProgressFixture } from '@/region/mock/reporting-progress';
  import { loadReportingProgress } from '@/region/shared/reporting-progress-live';
  import ReportingProgressPrototypeCanvas from '@/region/components/reporting-progress-prototype-canvas.vue';

  const fixture = ref(createReportingProgressFixture());
  const isDemo = ref(true);
  const errorMessage = ref('');
  const abnormalOnly = ref(false);
  const isPrototypeVisual = ref(false);
  const isPrototypeCanvas = computed(() => isPrototypeVisual.value);
  const dataTag = computed(() => {
    if (errorMessage.value) return '数据暂不可用';
    return isDemo.value ? '演示数据' : '实时数据';
  });
  const visibleDepartments = computed(() =>
    abnormalOnly.value
      ? fixture.value.departments.filter((department) => department.status !== '正常')
      : fixture.value.departments,
  );

  const drawOverallProgress = () => {
    const context = uni.createCanvasContext('reporting-progress-ring');
    const center = 122;
    const radius = 107;
    const start = -Math.PI / 2;
    const end = start + Math.PI * 2 * (fixture.value.summary.completion / 100);

    context.clearRect(0, 0, 244, 244);
    context.setLineWidth(28);
    context.setStrokeStyle('#e4ebf3');
    context.setLineCap('butt');
    context.beginPath();
    context.arc(center, center, radius, 0, Math.PI * 2, false);
    context.stroke();
    context.setStrokeStyle('#f36f32');
    context.beginPath();
    context.arc(center, center, radius, start, end, false);
    context.stroke();
    context.draw();
  };

  const loadProgress = async () => {
    const result = await loadReportingProgress();
    fixture.value = result.fixture;
    isDemo.value = result.isDemo;
    errorMessage.value = result.error?.message || '';
    if (!isPrototypeVisual.value) {
      await nextTick();
      drawOverallProgress();
    }
  };

  const goBack = () => sheep.$router.back();
  const toggleDepartmentFilter = () => {
    abnormalOnly.value = !abnormalOnly.value;
  };
  const openDepartment = (department) => {
    sheep.$router.go('/pages/region/reporting-department', {
      departmentId: department.id,
      prototypeScene: 'all-tasks',
    });
  };
  const openFinanceDepartment = () => {
    const finance = fixture.value.departments.find((department) => department.id === 'finance');
    if (finance) openDepartment(finance);
  };
  const showAbnormalDepartments = async () => {
    abnormalOnly.value = true;
    isPrototypeVisual.value = false;
    await nextTick();
    drawOverallProgress();
  };
  const openBatchReminder = () => {
    sheep.$router.go('/pages/region/report-reminder', {
      prototypeScene: 'complete',
    });
  };
  const openMyReports = () => {
    sheep.$router.go('/pages/region/reporting-tasks', {
      prototypeScene: 'pending',
    });
  };

  onLoad((options = {}) => {
    isPrototypeVisual.value = options.prototypeVisual === '1';
    if (!isPrototypeVisual.value) loadProgress();
  });

  onReady(() => {
    if (!isPrototypeVisual.value) drawOverallProgress();
  });
</script>

<style lang="scss" scoped src="./reporting-progress.scss"></style>

<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#fafbff' }">
    <report-reminder-prototype-canvas
      v-if="isPrototypeCanvas"
      @back="goBack"
      @toggle-department="togglePrototypeDepartment"
      @toggle-channel="togglePrototypeChannel"
      @confirm="confirmReminder"
      @show-validation="showPrototypeValidationState"
    />
    <report-reminder-validation-prototype-canvas
      v-else-if="isPrototypeValidationCanvas"
      @back="goBack"
      @toggle-channel="togglePrototypeChannel"
      @confirm="confirmReminder"
      @restore-channels="restorePrototypeChannels"
    />
    <view v-else class="report-reminder-page">
      <view class="report-reminder-header">
        <view
          class="report-reminder-header__back"
          aria-label="返回"
          role="button"
          tabindex="0"
          @tap="goBack"
          @keydown.enter.prevent="goBack"
          @keydown.space.prevent="goBack"
        >
          <uni-icons type="arrowthinleft" size="47" color="#10233f" />
        </view>
        <view class="report-reminder-header__copy">
          <text class="report-reminder-header__title">发送催办</text>
          <text class="report-reminder-header__subtitle">确认对象与通知渠道</text>
        </view>
      </view>

      <view class="report-reminder-content">
        <view class="report-reminder-card report-reminder-targets">
          <view class="report-reminder-section-title">
            <text>催办对象</text>
          </view>
          <view class="report-reminder-target-list">
            <view
              v-for="department in fixture.departments"
              :key="department.id"
              class="report-reminder-target"
              :aria-label="`选择催办对象${department.name}`"
              :aria-checked="selectedDepartmentIds.includes(department.id)"
              role="checkbox"
              tabindex="0"
              @tap="toggleDepartment(department.id)"
              @keydown.enter.prevent="toggleDepartment(department.id)"
              @keydown.space.prevent="toggleDepartment(department.id)"
            >
              <view
                class="report-reminder-checkbox"
                :class="{
                  'is-selected': selectedDepartmentIds.includes(department.id),
                }"
              >
                <uni-icons
                  v-if="selectedDepartmentIds.includes(department.id)"
                  type="checkmarkempty"
                  size="31"
                  color="#ffffff"
                />
              </view>
              <view class="report-reminder-target__copy">
                <text class="report-reminder-target__name">{{ department.name }}</text>
                <text class="report-reminder-target__detail">{{ department.detail }}</text>
              </view>
            </view>
          </view>
        </view>

        <view
          class="report-reminder-card report-reminder-channels"
          :class="{ 'has-channel-error': channelError }"
        >
          <view class="report-reminder-section-title">
            <text>通知渠道</text>
          </view>
          <view class="report-reminder-channel-list">
            <view
              v-for="channel in fixture.channels"
              :key="channel.id"
              class="report-reminder-channel"
              :class="{ 'is-selected': selectedChannelIds.includes(channel.id) }"
              :aria-label="`选择通知渠道${channel.name}`"
              :aria-checked="selectedChannelIds.includes(channel.id)"
              role="checkbox"
              tabindex="0"
              @tap="toggleChannel(channel.id)"
              @keydown.enter.prevent="toggleChannel(channel.id)"
              @keydown.space.prevent="toggleChannel(channel.id)"
            >
              <uni-icons
                :type="channel.icon"
                size="53"
                :color="selectedChannelIds.includes(channel.id) ? '#276dec' : '#7d8492'"
              />
              <view class="report-reminder-channel__copy">
                <text class="report-reminder-channel__name">{{ channel.name }}</text>
                <text class="report-reminder-channel__description">
                  {{ channel.description }}
                </text>
              </view>
            </view>
          </view>
          <view v-if="channelError" class="report-reminder-channel-error" role="alert">
            <uni-icons type="info-filled" size="28" color="#df584d" />
            <text>请至少选择一种通知方式</text>
          </view>
        </view>

        <view class="report-reminder-card report-reminder-preview">
          <view class="report-reminder-section-title">
            <text>催办内容预览</text>
          </view>
          <view class="report-reminder-preview__body">
            <text class="report-reminder-preview__message">
              {{ fixture.preview.message }}
            </text>
            <text class="report-reminder-preview__estimate">
              预计发送给 {{ selectedDepartmentCount }} 个部门 / {{ selectedOwnerCount }} 位责任人
            </text>
          </view>
        </view>

        <view class="report-reminder-audit">
          <uni-icons type="locked" size="31" color="#7f8591" />
          <text>催办记录将写入操作日志，便于后续追踪</text>
        </view>

        <view
          class="report-reminder-submit"
          aria-label="确认发送催办"
          role="button"
          tabindex="0"
          @tap="confirmReminder"
          @keydown.enter.prevent="confirmReminder"
          @keydown.space.prevent="confirmReminder"
        >
          <text>确认发送催办</text>
          <uni-icons type="sound" size="45" color="#ffffff" />
        </view>

        <view
          v-if="!channelError"
          class="report-reminder-validation-link"
          aria-label="查看未选择渠道校验状态"
          role="button"
          tabindex="0"
          @tap="showValidationState"
          @keydown.enter.prevent="showValidationState"
          @keydown.space.prevent="showValidationState"
        >
          查看未选择渠道校验状态
        </view>
        <view
          v-else
          class="report-reminder-validation-link"
          aria-label="恢复已选择渠道"
          role="button"
          tabindex="0"
          @tap="restoreChannels"
          @keydown.enter.prevent="restoreChannels"
          @keydown.space.prevent="restoreChannels"
        >
          恢复已选择渠道
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { createReportReminderFixture } from '@/region/mock/report-reminder';
  import ReportReminderPrototypeCanvas from '@/region/components/report-reminder-prototype-canvas.vue';
  import ReportReminderValidationPrototypeCanvas from '@/region/components/report-reminder-validation-prototype-canvas.vue';

  const fixture = ref(createReportReminderFixture());
  const selectedDepartmentIds = ref(fixture.value.selectedDepartmentIds);
  const selectedChannelIds = ref(fixture.value.selectedChannelIds);
  const channelError = ref(fixture.value.showChannelError);
  const isPrototypeVisual = ref(false);
  const isPrototypeCanvas = computed(
    () => isPrototypeVisual.value && !channelError.value,
  );
  const isPrototypeValidationCanvas = computed(
    () => isPrototypeVisual.value && channelError.value,
  );

  const selectedDepartmentCount = computed(() => selectedDepartmentIds.value.length);
  const selectedOwnerCount = computed(() =>
    fixture.value.departments
      .filter((department) => selectedDepartmentIds.value.includes(department.id))
      .reduce((total, department) => total + department.ownerCount, 0),
  );

  const toggleFrozenId = (ids, id) =>
    Object.freeze(ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);

  const toggleDepartment = (departmentId) => {
    selectedDepartmentIds.value = toggleFrozenId(selectedDepartmentIds.value, departmentId);
  };
  const toggleChannel = (channelId) => {
    selectedChannelIds.value = toggleFrozenId(selectedChannelIds.value, channelId);
    channelError.value = selectedChannelIds.value.length === 0;
  };
  const showValidationState = () => {
    selectedChannelIds.value = Object.freeze([]);
    channelError.value = true;
  };
  const togglePrototypeDepartment = (departmentId) => {
    isPrototypeVisual.value = false;
    toggleDepartment(departmentId);
  };
  const togglePrototypeChannel = (channelId) => {
    isPrototypeVisual.value = false;
    toggleChannel(channelId);
  };
  const showPrototypeValidationState = () => {
    isPrototypeVisual.value = false;
    showValidationState();
  };
  const restorePrototypeChannels = () => {
    isPrototypeVisual.value = false;
    restoreChannels();
  };
  const restoreChannels = () => {
    selectedChannelIds.value = Object.freeze(fixture.value.channels.map((channel) => channel.id));
    channelError.value = false;
  };
  const goBack = () => sheep.$router.back();
  const confirmReminder = () => {
    if (selectedChannelIds.value.length === 0) {
      channelError.value = true;
      return;
    }

    sheep.$router.go('/pages/region/reminder-success', {
      departmentIds: selectedDepartmentIds.value.join(','),
      channelIds: selectedChannelIds.value.join(','),
      prototypeScene: 'success',
      ...(fixture.value.sourceTaskIds.length > 0
        ? { taskIds: fixture.value.sourceTaskIds.join(',') }
        : {}),
    });
  };

  onLoad((options = {}) => {
    fixture.value = createReportReminderFixture(options);
    selectedDepartmentIds.value = fixture.value.selectedDepartmentIds;
    selectedChannelIds.value = fixture.value.selectedChannelIds;
    channelError.value = fixture.value.showChannelError;
    isPrototypeVisual.value = options.prototypeVisual === '1';
  });
</script>

<style lang="scss" scoped>
  .report-reminder-page {
    min-height: 1623rpx;
    box-sizing: border-box;
    background: #fafbff;
    color: #10233f;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }

  .report-reminder-header {
    position: relative;
    display: flex;
    height: 118rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-bottom: 2rpx solid #e5e8ee;
    background: #ffffff;
  }

  .report-reminder-header__back {
    position: absolute;
    left: 32rpx;
    display: flex;
    width: 52rpx;
    height: 62rpx;
    align-items: center;
    justify-content: flex-start;
  }

  .report-reminder-header__back:focus-visible,
  .report-reminder-target:focus-visible,
  .report-reminder-channel:focus-visible,
  .report-reminder-submit:focus-visible,
  .report-reminder-validation-link:focus-visible {
    outline: 4rpx solid rgba(39, 109, 236, 0.38);
    outline-offset: 3rpx;
  }

  .report-reminder-header__copy {
    display: flex;
    flex-direction: column;
    align-items: center;
    transform: translate(-34rpx, 0);
  }

  .report-reminder-header__title {
    color: #10233f;
    font-size: 32rpx;
    font-weight: 500;
    line-height: 44rpx;
  }

  .report-reminder-header__subtitle {
    color: #7f8490;
    font-size: 19rpx;
    font-weight: 400;
    line-height: 29rpx;
    transform: translateY(2px);
  }

  .report-reminder-content {
    padding: 27rpx 23rpx 70rpx;
  }

  .report-reminder-card {
    box-sizing: border-box;
    border: 2rpx solid #e0e5ec;
    border-radius: 21rpx;
    background: #ffffff;
    margin-left: 1px;
  }

  .report-reminder-section-title {
    display: flex;
    height: 38rpx;
    align-items: center;
    border-left: 6rpx solid #2b6bf1;
    color: #10233f;
    font-size: 30rpx;
    font-weight: 500;
    letter-spacing: 0.1rpx;
    line-height: 38rpx;
    padding-left: 15rpx;
    transform: translate(1px, 2px);
  }

  .report-reminder-targets .report-reminder-section-title {
    transform: translate(1px, 4px);
  }

  .report-reminder-targets {
    height: 404rpx;
    padding: 31rpx 24rpx 14rpx;
  }

  .report-reminder-target-list {
    margin-top: 27rpx;
    border-top: 2rpx solid #e2e7ed;
  }

  .report-reminder-target {
    display: flex;
    height: 94rpx;
    box-sizing: border-box;
    align-items: center;
    border-bottom: 2rpx solid #e2e7ed;
    padding-left: 1px;
  }

  .report-reminder-target:last-child {
    border-bottom: 0;
  }

  .report-reminder-checkbox {
    display: flex;
    width: 35rpx;
    height: 35rpx;
    flex: 0 0 35rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border: 2rpx solid #cfd8e4;
    border-radius: 9rpx;
    background: #ffffff;
  }

  .report-reminder-checkbox.is-selected {
    border-color: #2867ed;
    background: #2867ed;
  }

  .report-reminder-target__copy {
    display: flex;
    flex-direction: column;
    gap: 2rpx;
    margin-left: 22rpx;
    transform: translateY(1px);
  }

  .report-reminder-target:nth-child(3) .report-reminder-target__copy {
    transform: translateY(0);
  }

  .report-reminder-target__name {
    color: #172844;
    font-size: 19rpx;
    font-weight: 500;
    line-height: 24rpx;
    transform: translateX(-1px);
  }

  .report-reminder-target__detail {
    color: #7e8592;
    font-size: 15rpx;
    font-weight: 300;
    line-height: 23rpx;
    transform: translateY(-1px);
  }

  .report-reminder-channels {
    height: 242rpx;
    margin-top: 24rpx;
    padding: 31rpx 24rpx 24rpx;
  }

  .report-reminder-channels.has-channel-error {
    height: 286rpx;
  }

  .report-reminder-channel-list {
    display: flex;
    gap: 15rpx;
    margin-top: 27rpx;
  }

  .report-reminder-channel {
    display: flex;
    height: 120rpx;
    flex: 1;
    box-sizing: border-box;
    align-items: center;
    padding: 0 17rpx;
    border: 2rpx solid #e0e5ec;
    border-radius: 17rpx;
    background: #ffffff;
  }

  .report-reminder-channel.is-selected {
    border-color: #276dec;
    background: #f4f7fe;
  }

  .report-reminder-channel__copy {
    display: flex;
    flex-direction: column;
    gap: 19rpx;
    margin-left: 24rpx;
    transform: translateY(0);
  }

  .report-reminder-channel:nth-child(2) .report-reminder-channel__copy {
    margin-left: 24rpx;
  }

  .report-reminder-channel:nth-child(2) > .uni-icons {
    transform: translateX(-1px) scale(1.05, 1.1);
  }

  .report-reminder-channel__name {
    color: #172844;
    font-size: 19rpx;
    font-weight: 500;
    letter-spacing: 0.3rpx;
    line-height: 27rpx;
  }

  .report-reminder-channel__description {
    color: #3770d8;
    font-size: 14rpx;
    font-weight: 300;
    letter-spacing: -0.2rpx;
    line-height: 22rpx;
  }

  .report-reminder-channel:not(.is-selected) .report-reminder-channel__description {
    color: #8a909c;
  }

  .report-reminder-channel-error {
    display: flex;
    height: 43rpx;
    align-items: flex-end;
    gap: 11rpx;
    color: #dd584e;
    font-size: 17rpx;
    line-height: 27rpx;
  }

  .report-reminder-preview {
    height: 268rpx;
    margin-top: 24rpx;
    padding: 31rpx 24rpx 24rpx;
  }

  .report-reminder-preview .report-reminder-section-title {
    transform: translate(1px, 5px);
  }

  .report-reminder-preview__body {
    display: flex;
    height: 144rpx;
    box-sizing: border-box;
    flex-direction: column;
    justify-content: space-between;
    margin-top: 27rpx;
    padding: 21rpx 22rpx 21rpx 21rpx;
    border: 2rpx solid #e0e5ec;
    border-radius: 15rpx;
    background: #f8faff;
    transform: translateY(0);
  }

  .report-reminder-preview__message {
    color: #58647a;
    font-size: 17rpx;
    font-weight: 350;
    letter-spacing: 0.2rpx;
    line-height: 31rpx;
  }

  .report-reminder-preview__estimate {
    color: #7e8592;
    font-size: 15rpx;
    font-weight: 350;
    letter-spacing: 0.1rpx;
    line-height: 23rpx;
    transform: translateY(1px);
  }

  .report-reminder-audit {
    display: flex;
    height: 31rpx;
    align-items: center;
    gap: 16rpx;
    margin: 41rpx 21rpx 0 18rpx;
    color: #7f8591;
    font-size: 15.3rpx;
    font-weight: 300;
    transform: translateY(-1px);
  }

  .report-reminder-audit > text {
    transform: translateX(-1px);
  }

  .report-reminder-submit {
    display: flex;
    height: 80rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    gap: 17rpx;
    margin-top: 38rpx;
    border-radius: 11rpx;
    background: #eb7239;
    box-shadow: 0 14rpx 30rpx rgba(235, 114, 57, 0.18);
    color: #ffffff;
    font-size: 24rpx;
    font-weight: 500;
  }

  .report-reminder-submit > text:first-child {
    letter-spacing: 0.4rpx;
    transform: translateY(1px);
  }

  .report-reminder-validation-link {
    display: flex;
    height: 45rpx;
    align-items: center;
    justify-content: center;
    margin-top: 30rpx;
    color: #2369d8;
    font-size: 19rpx;
    font-weight: 400;
    transform: translateY(2px);
  }
</style>

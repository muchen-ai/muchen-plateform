<template>
  <view class="indicator-department-list">
    <view class="indicator-department-list__rows">
      <view
        v-for="department in departments"
        :key="department.id"
        class="indicator-department-row"
        :aria-label="`查看${department.name}部门详情`"
        role="button"
        tabindex="0"
        @tap="openDepartment(department)"
        @keydown.enter.prevent="openDepartment(department)"
        @keydown.space.prevent="openDepartment(department)"
      >
        <view class="indicator-department-row__icon" aria-hidden="true">
          <canvas
            :id="`dataDepartmentIcon-${department.id}`"
            :canvas-id="`dataDepartmentIcon-${department.id}`"
            class="indicator-department-row__canvas"
          />
        </view>
        <view class="indicator-department-row__copy">
          <text class="indicator-department-row__name">{{ department.name }}</text>
          <text class="indicator-department-row__description">{{ department.description }}</text>
        </view>
        <text class="indicator-department-row__count">{{ department.count }}项</text>
        <uni-icons class="indicator-department-row__arrow" type="right" size="31" color="#0b2142" />
      </view>
    </view>
    <text class="indicator-department-list__footer">{{ footer }}</text>
  </view>
</template>

<script setup>
  defineProps({
    departments: { type: Array, required: true },
    footer: { type: String, required: true },
  });

  const emit = defineEmits(['open']);
  const openDepartment = (department) => emit('open', department);
</script>

<style lang="scss" scoped>
  .indicator-department-list {
    margin-top: 23rpx;
  }

  .indicator-department-list__rows {
    overflow: hidden;
    border: 2rpx solid #dce4ed;
    border-radius: 21rpx;
    background: #ffffff;
    box-shadow: 0 8rpx 22rpx rgba(33, 72, 120, 0.04);
  }

  .indicator-department-row {
    display: flex;
    min-height: 112.5rpx;
    align-items: center;
    box-sizing: border-box;
    border-bottom: 2rpx solid #e2e8ef;
    padding: 16rpx 20rpx 16rpx 21rpx;
  }

  .indicator-department-row:first-child {
    min-height: 114.5rpx;
  }

  .indicator-department-row:nth-child(3) {
    min-height: calc(112.5rpx + 1px);
  }

  .indicator-department-row:last-child {
    border-bottom: 0;
    min-height: calc(112.5rpx - 2px);
  }

  .indicator-department-row__icon {
    display: flex;
    width: 68rpx;
    height: 68rpx;
    align-items: center;
    justify-content: center;
    border-radius: 17rpx;
    background: #f1f5fe;
    flex: none;
  }

  .indicator-department-row__canvas {
    width: 54rpx;
    height: 54rpx;
    transform: translate(-1px, -2px) scaleY(0.98);
  }

  .indicator-department-row__copy {
    display: flex;
    min-width: 0;
    justify-content: center;
    margin-left: 22rpx;
    flex: 1;
    flex-direction: column;
    transform: translateY(4px);
  }

  .indicator-department-row__name {
    overflow: hidden;
    color: #0a2142;
    font-size: 24px;
    font-weight: 600;
    line-height: 34px;
    text-overflow: ellipsis;
    transform: translateX(1px) scale(0.985, 1.05);
    transform-origin: left center;
    white-space: nowrap;
  }

  .indicator-department-row__description {
    overflow: hidden;
    margin-top: 3rpx;
    color: #858d9a;
    font-size: 18px;
    line-height: 25px;
    text-overflow: ellipsis;
    transform: scale(0.968, 0.96);
    transform-origin: left center;
    white-space: nowrap;
  }

  .indicator-department-row__count {
    margin-left: 12rpx;
    color: #2567df;
    flex: none;
    font-size: 19px;
    line-height: 28px;
    transform: translateY(0.5px) scale(1.15, 1.06);
    transform-origin: right center;
  }

  .indicator-department-row__arrow {
    position: relative;
    top: 1px;
    left: 1px;
    margin-left: 14rpx;
    flex: none;
    transform: translateX(2px) scale(1.1);
  }

  .indicator-department-list__footer {
    position: relative;
    top: 1px;
    display: block;
    margin-top: 11rpx;
    color: #8b929e;
    font-size: 18px;
    line-height: 28rpx;
    text-align: center;
    transform: scaleX(0.97);
  }
</style>

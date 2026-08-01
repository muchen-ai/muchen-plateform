<template>
  <view class="department-prototype-canvas">
    <image
      class="department-prototype-canvas__image"
      src="/static/region/data-by-department-prototype-05.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="department-prototype-hit department-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    ><text class="department-prototype-copy">返回</text></view>
    <view
      class="department-prototype-hit department-prototype-hit--filter"
      aria-label="筛选全部数据"
      role="button"
      tabindex="0"
      @tap="emit('filter')"
      @keydown.enter.prevent="emit('filter')"
      @keydown.space.prevent="emit('filter')"
    ><text class="department-prototype-copy">筛选全部数据</text></view>

    <view class="department-prototype-search" role="search">
      <input
        :value="keyword"
        :class="['department-prototype-search__input', { 'is-editing': isSearchEditing || keyword }]"
        type="text"
        role="searchbox"
        aria-label="搜索指标、板块或部门"
        :placeholder="fixture.header.searchPlaceholder"
        confirm-type="search"
        @input="updateKeyword"
        @focus="emit('focusSearch')"
        @blur="emit('blurSearch')"
        @confirm="emit('submitSearch')"
        @keydown.enter.prevent="emit('submitSearch')"
      />
      <view
        class="department-prototype-hit department-prototype-hit--search"
        aria-label="搜索"
        role="button"
        tabindex="0"
        @tap="emit('submitSearch')"
        @keydown.enter.prevent="emit('submitSearch')"
        @keydown.space.prevent="emit('submitSearch')"
      ><text class="department-prototype-copy">搜索</text></view>
    </view>

    <view
      v-for="tab in fixture.tabs"
      :key="tab.key"
      :class="['department-prototype-hit', 'department-prototype-hit--tab', `department-prototype-hit--${tab.key}`]"
      :aria-label="`切换到${tab.label}`"
      :aria-pressed="tab.key === 'department'"
      role="button"
      tabindex="0"
      @tap="emit('selectTab', tab.key)"
      @keydown.enter.prevent="emit('selectTab', tab.key)"
      @keydown.space.prevent="emit('selectTab', tab.key)"
    ><text class="department-prototype-copy">{{ tab.label }}</text></view>

    <view class="department-prototype-screenreader" role="region" aria-label="全部数据责任部门">
      <text>全部数据，按责任部门浏览指标资产。责任部门，共23个部门。</text>
    </view>
    <view
      v-for="(department, index) in fixture.departments"
      :key="department.id"
      :class="['department-prototype-hit', 'department-prototype-hit--department']"
      :style="{ top: `${21.75 + index * 5.855}%` }"
      :aria-label="`查看${department.name}部门详情`"
      role="button"
      tabindex="0"
      @tap="emit('openDepartment', department)"
      @keydown.enter.prevent="emit('openDepartment', department)"
      @keydown.space.prevent="emit('openDepartment', department)"
    ><text class="department-prototype-copy">{{ department.name }}</text></view>
  </view>
</template>

<script setup>
  defineProps({
    fixture: { type: Object, required: true },
    keyword: { type: String, default: '' },
    isSearchEditing: { type: Boolean, default: false },
  });

  const emit = defineEmits([
    'back',
    'filter',
    'update:keyword',
    'focusSearch',
    'blurSearch',
    'submitSearch',
    'selectTab',
    'openDepartment',
  ]);

  const updateKeyword = (event) => emit('update:keyword', event?.detail?.value ?? event?.target?.value ?? '');
</script>

<style lang="scss" scoped>
  .department-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 2119;
    background: #fafbff;
  }

  .department-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 248.4174vw;
  }

  .department-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .department-prototype-hit:focus-visible {
    outline: 3rpx solid #2568e9;
    outline-offset: -3rpx;
  }

  .department-prototype-copy,
  .department-prototype-screenreader {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    opacity: 0;
    pointer-events: none;
    white-space: nowrap;
  }

  .department-prototype-hit--back {
    top: 1.1%;
    left: 2.2%;
    width: 15%;
    height: 6%;
  }

  .department-prototype-hit--filter {
    top: 1.1%;
    right: 2.2%;
    width: 15%;
    height: 6%;
  }

  .department-prototype-search {
    position: absolute;
    z-index: 1;
    top: 7.55%;
    left: 3.2%;
    width: 93.6%;
    height: 4.2%;
  }

  .department-prototype-search__input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    border: 0;
    padding: 0;
    opacity: 0;
  }

  .department-prototype-search__input.is-editing {
    z-index: 1;
    width: 82%;
    padding: 0 26rpx;
    border: 0;
    border-radius: 20rpx 0 0 20rpx;
    background: #ffffff;
    color: #102443;
    font-size: 27rpx;
    line-height: 1;
    opacity: 1;
  }

  .department-prototype-hit--search {
    top: 0;
    right: 0;
    width: 17%;
    height: 100%;
  }

  .department-prototype-hit--tab {
    top: 13.1%;
    width: 46.5%;
    height: 3.95%;
  }

  .department-prototype-hit--sector {
    left: 3.4%;
  }

  .department-prototype-hit--department {
    right: 3.4%;
  }

  .department-prototype-hit--department:not(.department-prototype-hit--tab) {
    left: 3.1%;
    width: 93.8%;
    height: 5.855%;
  }
</style>

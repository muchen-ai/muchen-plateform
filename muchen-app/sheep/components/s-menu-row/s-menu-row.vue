<template>
  <button
    class="ss-reset-button menu-row"
    role="button"
    :aria-label="title"
    tabindex="0"
    hover-class="menu-row--pressed"
    @tap="emit('select')"
    @keydown.enter.space.prevent="emit('select')"
  >
    <uni-icons :type="icon" :size="22" color="var(--ui-TC-1)" aria-hidden="true" />
    <text class="menu-row__title">{{ title }}</text>
    <uni-icons type="right" :size="16" color="var(--ui-TC-2)" aria-hidden="true" />
  </button>
</template>

<script setup>
  defineProps({
    title: { type: String, required: true },
    icon: { type: String, required: true },
  });
  const emit = defineEmits(['select']);
</script>

<style lang="scss" scoped>
  .menu-row {
    width: 100%;
    min-height: 60px;
    padding: 12px 4px;
    border-bottom: 1px solid var(--ui-Line);
    border-radius: 0;
    text-align: left;
    line-height: 1.5;
  }

  .menu-row__title {
    flex: 1;
    min-width: 0;
    margin: 0 14px;
    font-size: 16px;
    white-space: normal;
  }

  .menu-row--pressed,
  .menu-row:active {
    background-color: var(--ui-BG-2);
  }

  .menu-row:focus-visible {
    outline: 2px solid var(--s-accent);
    outline-offset: -2px;
  }
</style>

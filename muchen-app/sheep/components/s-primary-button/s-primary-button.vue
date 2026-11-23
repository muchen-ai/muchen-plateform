<template>
  <button
    class="ss-reset-button primary-button"
    role="button"
    :tabindex="disabled || loading ? -1 : 0"
    :aria-disabled="disabled || loading"
    :aria-busy="loading"
    :disabled="disabled || loading"
    :loading="loading"
    hover-class="primary-button--pressed"
    @tap="activate"
    @keydown.enter.space.prevent="activate"
  ><slot /></button>
</template>

<script setup>
  const props = defineProps({
    disabled: Boolean,
    loading: Boolean,
  });
  const emit = defineEmits(['activate']);

  function activate() {
    if (!props.disabled && !props.loading) emit('activate');
  }
</script>

<style lang="scss" scoped>
  .primary-button {
    width: 100%;
    min-height: 44px;
    padding: 8px 20px;
    border-radius: 6px;
    background-color: var(--s-accent, #2367b5);
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.4;
  }

  .primary-button--pressed,
  .primary-button:active {
    opacity: 0.8;
  }

  .primary-button[disabled] {
    background-color: var(--ui-BG-3);
    color: var(--ui-TC-1);
    opacity: 1;
  }

  .primary-button:focus-visible {
    outline: 2px solid var(--s-accent, #2367b5);
    outline-offset: 3px;
  }
</style>

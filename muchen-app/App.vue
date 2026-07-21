<script setup>
  import { onLaunch } from '@dcloudio/uni-app';

  onLaunch(() => {
    uni.hideTabBar({ fail: () => {} });
  });
</script>

<style lang="scss">
  @import '@/region/styles/app.scss';
</style>

<template>
  <view class="u-page__item" v-if="nativeTabbarHidden && tabbar?.items?.length > 0">
    <su-tabbar
      :value="path"
      :fixed="true"
      :placeholder="true"
      :safeAreaInsetBottom="true"
      :inactiveColor="tabbar.style?.color || 'var(--ui-TC-1)'"
      :activeColor="tabbar.style?.activeColor || 'var(--s-accent, #2367b5)'"
      :midTabBar="tabbar.mode === 2"
      :customStyle="tabbarStyle"
    >
      <su-tabbar-item
        v-for="(item, index) in tabbar.items"
        :key="item.text"
        :text="item.text"
        :name="item.url"
        :icon="item.iconUrl || item.activeIconUrl ? '' : builtInIcons[item.icon]"
        :badge="item.badge"
        :dot="item.dot"
        :badgeStyle="tabbar.badgeStyle"
        :isCenter="getTabbarCenter(index)"
        :centerImage="item.iconUrl ? sheep.$url.cdn(item.iconUrl) : ''"
        @click="sheep.$router.go(item.url)"
      >
        <template v-slot:active-icon>
          <image
            v-if="item.activeIconUrl || item.iconUrl"
            class="u-page__item__slot-icon"
            mode="aspectFit"
            :src="sheep.$url.cdn(item.activeIconUrl || item.iconUrl)"
          ></image>
        </template>
        <template v-slot:inactive-icon>
          <image
            v-if="item.iconUrl || item.activeIconUrl"
            class="u-page__item__slot-icon"
            mode="aspectFit"
            :src="sheep.$url.cdn(item.iconUrl || item.activeIconUrl)"
          ></image>
        </template>
      </su-tabbar-item>
    </su-tabbar>
  </view>
</template>

<script setup>
  import { computed, onMounted, ref } from 'vue';
  import { onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import SuTabbar from '@/sheep/ui/su-tabbar/su-tabbar.vue';

  const builtInIcons = { home: 'home', user: 'person' };

  // 原生栏隐藏成功后再显示装修栏，首屏只出现一套导航。
  const nativeTabbarHidden = ref(false);
  function hideNativeTabbar() {
    uni.hideTabBar({
      animation: false,
      success: () => { nativeTabbarHidden.value = true; },
      fail: () => { nativeTabbarHidden.value = false; },
    });
  }
  onMounted(hideNativeTabbar);
  onShow(hideNativeTabbar);

  const tabbar = computed(() => {
    return sheep.$store('app').activeTemplate.basic.tabbar;
  });

  const tabbarStyle = computed(() => {
    const backgroundStyle = tabbar.value.style || {};
    if (backgroundStyle.bgType === 'color') {
      return { background: backgroundStyle.bgColor };
    }
    if (backgroundStyle.bgType === 'img')
      return {
        background: `url(${sheep.$url.cdn(
          backgroundStyle.bgImg,
        )}) no-repeat top center / 100% auto`,
      };
  });

  const getTabbarCenter = (index) => {
    const { mode, items } = tabbar.value;
    return mode === 2 && items.length % 2 === 1 && index === Math.floor(items.length / 2)
      && Boolean(items[index].iconUrl);
  };

  const props = defineProps({
    path: String,
    default: '',
  });
</script>

<style lang="scss">
  .u-page {
    padding: 0;

    &__item {
      &__title {
        color: var(--textSize);
        background-color: #fff;
        padding: 15px;
        font-size: 15px;

        &__slot-title {
          color: var(--textSize);
          font-size: 14px;
        }
      }

      &__slot-icon {
        width: 25px;
        height: 25px;
      }
    }
  }
</style>

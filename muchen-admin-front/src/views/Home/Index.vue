<template>
  <ContentWrap title="工作台">
    <template #header>
      <el-input
        v-model="query"
        class="ml-auto max-w-260px"
        clearable
        placeholder="查找菜单"
        aria-label="查找菜单"
      />
    </template>
    <section v-for="group in groups" :key="group.key" class="menu-group">
      <h2>{{ group.title }}</h2>
      <div class="links">
        <router-link v-for="item in group.items" :key="item.name" :to="{ name: item.name }">
          <Icon :icon="item.icon || 'ep:document'" :size="18" />
          {{ item.title }}
        </router-link>
      </div>
    </section>
    <el-empty
      v-if="!groups.length"
      :description="query.trim() ? '未找到匹配的菜单' : '当前账号暂无可用菜单'"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import { usePermissionStore } from '@/store/modules/permission'

defineOptions({ name: 'Index' })

const permission = usePermissionStore()
const router = useRouter()
const query = ref('')

interface Entry {
  name: string
  title: string
  icon?: string
}

const entries = (route: AppRouteRecordRaw): Entry[] => {
  if (route.meta?.hidden || route.path.includes(':') || route.path === '/external-link') return []
  if (route.children?.length) return route.children.flatMap(entries)
  const { name, meta } = route
  if (!name || !meta.title || !route.component || !router.hasRoute(name)) return []
  return [{ name, title: meta.title, icon: meta.icon }]
}

const groups = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  return permission.addRouters
    .map((route) => {
      const title = route.meta?.title || '应用'
      const items = entries(route).filter((item) =>
        (title + item.title).toLowerCase().includes(keyword)
      )
      return { key: route.name, title, items }
    })
    .filter(({ items }) => items.length)
})
</script>

<style scoped lang="scss">
.menu-group {
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 12px;
  padding: 16px 10px;

  & + & {
    border-top: 1px solid var(--el-border-color-lighter);
  }

  h2 {
    margin: 0;
    font-size: 14px;
    line-height: 40px;
  }
}

.links {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(164px, 1fr));
  gap: 4px;

  a {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 0 12px;
    font-size: 14px;
    line-height: 40px;
    color: var(--el-text-color-regular);
    text-decoration: none;
    border-radius: var(--el-border-radius-base);

    &:hover,
    &:focus-visible {
      color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
    }
  }
}

@media (max-width: 680px) {
  .menu-group {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}
</style>

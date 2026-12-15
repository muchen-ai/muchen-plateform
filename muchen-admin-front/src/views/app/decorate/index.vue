<template>
  <ContentWrap v-if="canQuery" title="首页装修">
    <template #header>
      <span v-if="current" class="text-sm text-[var(--el-text-color-secondary)]">
        当前版本 {{ current.version }}
      </span>
      <el-button class="ml-auto" :loading="loading" :disabled="saving" @click="load">
        刷新
      </el-button>
    </template>
    <el-form v-if="current" v-loading="loading" label-position="top" class="p-12px">
      <el-form-item label="模板名称">
        <el-input
          v-model.trim="name"
          :readonly="!canUpdate || saving"
          maxlength="64"
          class="max-w-360px"
        />
      </el-form-item>
      <el-form-item label="模板 JSON" :error="error">
        <el-input
          v-model="json"
          type="textarea"
          :readonly="!canUpdate || saving"
          :autosize="{ minRows: 14, maxRows: 22 }"
          spellcheck="false"
          @input="error = ''"
        />
      </el-form-item>
      <p class="mb-12px text-sm text-[var(--el-text-color-secondary)]">
        home 设为 {} 可使用内置首页，设为 {"components": []} 则显示空白页。预览仅在新窗口生效。
      </p>
      <div class="flex flex-wrap gap-y-8px">
        <el-button v-if="canUpdate" type="primary" :loading="saving" @click="save">
          保存并发布
        </el-button>
        <el-button :disabled="saving" @click="preview">预览首页</el-button>
        <el-button v-if="canUpdate" :disabled="saving" @click="format">校验并格式化</el-button>
        <el-button v-if="canUpdate && current.canRestore" :disabled="saving" @click="restore">
          恢复上一版
        </el-button>
      </div>
    </el-form>
    <el-skeleton v-else-if="loading" :rows="8" animated />
    <el-empty v-else description="模板加载失败，请刷新重试" />
  </ContentWrap>
  <el-empty v-else description="当前账号没有查看首页装修的权限" />
</template>

<script setup lang="ts">
import {
  getAppDecorateTemplate,
  updateAppDecorateTemplate,
  restoreAppDecorateTemplate,
  type AppDecorateTemplateVO
} from '@/api/app/decorate'
import { checkPermi } from '@/utils/permission'
import { ElMessage, ElMessageBox } from 'element-plus'
import { parseTemplate } from './validate'

defineOptions({ name: 'AppDecorate' })

const canQuery = computed(() => checkPermi(['app:decorate-template:query']))
const canUpdate = computed(() => checkPermi(['app:decorate-template:update']))
const loading = ref(false)
const saving = ref(false)
const current = ref<AppDecorateTemplateVO>()
const name = ref('')
const json = ref('')
const error = ref('')

const load = async () => {
  if (!canQuery.value || loading.value) return
  loading.value = true
  try {
    const data = await getAppDecorateTemplate()
    current.value = data
    name.value = data.name
    json.value = JSON.stringify({ property: data.property, home: data.home }, null, 2)
    error.value = ''
  } catch {
    current.value = undefined
  } finally {
    loading.value = false
  }
}

const validate = () => {
  error.value = ''
  try {
    return parseTemplate(json.value, import.meta.env.VITE_FEEDBACK_ENABLED !== 'false')
  } catch (reason) {
    error.value = (reason as Error).message
    ElMessage.error(error.value)
  }
}

const format = () => {
  const parsed = validate()
  if (!parsed) return
  json.value = JSON.stringify(parsed, null, 2)
  ElMessage.success('校验通过')
}

let stopPreview: (() => void) | undefined
const preview = () => {
  if (!current.value) return
  const parsed = validate()
  if (!parsed) return
  const target = new URL('/?preview=1', import.meta.env.VITE_APP_H5_DOMAIN)
  const popup = window.open(target.href, '_blank')
  if (!popup) return ElMessage.warning('请允许浏览器打开预览窗口')
  stopPreview?.()
  const template = { ...parsed, user: toRaw(current.value.user) }
  const receive = (event: MessageEvent) => {
    if (event.origin !== target.origin || event.source !== popup) return
    if (event.data?.type !== 'muchen:preview-ready') return
    popup.postMessage({ type: 'muchen:preview', template }, target.origin)
    stopPreview?.()
  }
  const timer = window.setTimeout(() => {
    stopPreview?.()
    ElMessage.warning('未连接到预览页，请检查 H5 地址及允许的管理端来源')
  }, 30000)
  stopPreview = () => {
    window.clearTimeout(timer)
    window.removeEventListener('message', receive)
    stopPreview = undefined
  }
  window.addEventListener('message', receive)
}

const save = async () => {
  if (!current.value || !canUpdate.value || saving.value) return
  if (!name.value.trim()) return ElMessage.warning('请填写模板名称')
  const parsed = validate()
  if (!parsed) return
  const { id, version, user } = current.value
  saving.value = true
  try {
    await updateAppDecorateTemplate({ id, version, name: name.value, ...parsed, user })
    ElMessage.success('首页已发布')
    await load()
  } catch {
    // 全局请求提示已显示，保留未保存内容供用户检查。
  } finally {
    saving.value = false
  }
}

const restore = async () => {
  if (!current.value?.canRestore || !canUpdate.value || saving.value) return
  const { id, version } = current.value
  const confirmed = await ElMessageBox.confirm(
    '将立即发布上一版首页，并放弃未保存的编辑。',
    '恢复上一版',
    {
      type: 'warning',
      confirmButtonText: '确认恢复',
      cancelButtonText: '取消'
    }
  ).catch(() => false)
  if (!confirmed) return
  saving.value = true
  try {
    await restoreAppDecorateTemplate({ id, version })
    ElMessage.success('已恢复上一版')
    await load()
  } catch {
    // 全局请求提示已显示，保留未保存内容供用户检查。
  } finally {
    saving.value = false
  }
}

onMounted(load)
onBeforeUnmount(() => stopPreview?.())
onDeactivated(() => stopPreview?.())
</script>

<style scoped>
:deep(textarea) {
  font-family: ui-monospace, monospace;
  line-height: 1.5;
}
</style>

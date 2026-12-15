<template>
  <ContentWrap v-if="canQuery" title="应用配置">
    <template #header>
      <span v-if="config" class="text-sm text-[var(--el-text-color-secondary)]">
        租户 {{ config.tenantId }} · 版本 {{ config.version }}
      </span>
      <el-button class="ml-auto" :loading="loading" :disabled="saving" @click="load">
        刷新
      </el-button>
    </template>
    <el-form
      v-if="config"
      ref="formRef"
      v-loading="loading"
      class="max-w-760px p-12px"
      :model="form"
      :rules="rules"
      :disabled="!canUpdate || saving"
      label-width="104px"
      scroll-to-error
    >
      <el-form-item label="应用名称" prop="name">
        <el-input v-model.trim="form.name" maxlength="64" show-word-limit />
      </el-form-item>
      <el-form-item label="应用 Logo" prop="logo">
        <el-input
          v-model.trim="form.logo"
          maxlength="512"
          placeholder="/static/logo.png 或 HTTPS 图片地址"
        />
      </el-form-item>
      <el-form-item label="资源域名" prop="cdnUrl">
        <el-input v-model.trim="form.cdnUrl" maxlength="512" placeholder="可选，填写 CDN 地址" />
      </el-form-item>
      <el-form-item label="主题色" prop="theme.primaryColor">
        <el-color-picker v-model="form.theme.primaryColor" color-format="hex" class="mr-12px" />
        <el-input v-model.trim="form.theme.primaryColor" maxlength="7" class="!w-140px" />
      </el-form-item>
      <el-divider content-position="left">分享</el-divider>
      <el-form-item label="分享方式" prop="share.methods">
        <el-checkbox-group v-model="form.share.methods">
          <el-checkbox value="forward">转发好友</el-checkbox>
          <el-checkbox value="link">复制链接</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
      <el-form-item label="标题">
        <el-input v-model.trim="form.share.title" maxlength="100" />
      </el-form-item>
      <el-form-item label="描述">
        <el-input v-model.trim="form.share.desc" type="textarea" maxlength="255" show-word-limit />
      </el-form-item>
      <el-form-item label="分享图片" prop="share.image">
        <el-input v-model.trim="form.share.image" placeholder="本地静态资源路径或 HTTPS 图片地址" />
      </el-form-item>
      <el-form-item label="分享链接" prop="share.linkAddress">
        <el-input v-model.trim="form.share.linkAddress" placeholder="留空使用应用的 H5 地址" />
      </el-form-item>
      <el-divider content-position="left">协议与说明</el-divider>
      <el-form-item v-for="(label, key) in texts" :key="key" :label="label">
        <el-input
          v-model="form.agreements[key]"
          type="textarea"
          :autosize="{ minRows: 4, maxRows: 12 }"
          placeholder="请输入纯文本，保留段落换行"
        />
      </el-form-item>
      <el-form-item v-if="canUpdate">
        <el-button type="primary" :loading="saving" @click="submit">保存配置</el-button>
      </el-form-item>
    </el-form>
    <el-skeleton v-else-if="loading" :rows="6" animated />
    <el-empty v-else description="配置加载失败，请刷新重试" />
  </ContentWrap>
  <el-empty v-else description="当前账号没有查看应用配置的权限" />
</template>

<script setup lang="ts">
import {
  getAppConfig,
  updateAppConfig,
  type AppConfigForm,
  type AppConfigVO
} from '@/api/app/config'
import { checkPermi } from '@/utils/permission'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

defineOptions({ name: 'AppConfig' })

const canQuery = computed(() => checkPermi(['app:config:query']))
const canUpdate = computed(() => checkPermi(['app:config:update']))
const loading = ref(false)
const saving = ref(false)
const formRef = ref<FormInstance>()
const config = ref<AppConfigVO>()
const texts = { userAgreement: '用户协议', privacyPolicy: '隐私政策', aboutUs: '关于我们' }

const form = reactive<AppConfigForm>({
  name: '',
  logo: '',
  cdnUrl: '',
  share: { methods: [], title: '', image: '', desc: '', linkAddress: '' },
  theme: { primaryColor: '' },
  agreements: { userAgreement: '', privacyPolicy: '', aboutUs: '' }
})

const addressRule = (image = false) => ({
  trigger: 'blur',
  validator: (_rule, value: string, callback: (error?: Error) => void) => {
    if (!value || (image && /^\/(?!\/)[^\s\\]+$/.test(value))) return callback()
    try {
      const url = new URL(value)
      const allowed =
        url.protocol === 'https:' ||
        (import.meta.env.VITE_DEV === 'true' && url.protocol === 'http:')
      const local = /^(localhost\.?|127\..*|0\.0\.0\.0|\[::1\])$/.test(url.hostname)
      if (
        allowed &&
        !url.username &&
        !url.password &&
        (!local || import.meta.env.VITE_DEV === 'true')
      ) {
        return callback()
      }
    } catch {
      // 使用同一提示说明允许的地址格式。
    }
    callback(
      new Error(image ? '请填写以 / 开头的图片路径或 HTTPS 地址' : '请填写有效的 HTTPS 地址')
    )
  }
})

const rules: FormRules = {
  name: [{ required: true, whitespace: true, message: '应用名称不能为空', trigger: 'blur' }],
  logo: [addressRule(true)],
  cdnUrl: [addressRule()],
  'share.image': [addressRule(true)],
  'share.linkAddress': [addressRule()],
  'theme.primaryColor': [
    {
      required: true,
      pattern: /^#[0-9a-f]{6}$/i,
      message: '请填写六位色值，例如 #1677ff',
      trigger: 'blur'
    }
  ]
}

const load = async () => {
  if (!canQuery.value || loading.value) return
  loading.value = true
  try {
    const data = await getAppConfig()
    config.value = data
    form.name = data.name
    form.logo = data.logo || ''
    form.cdnUrl = data.cdnUrl || ''
    form.share = { ...data.share, methods: data.share?.methods ?? ['forward', 'link'] }
    form.theme = { ...data.theme, primaryColor: data.theme?.primaryColor || '#1677ff' }
    form.agreements = {
      userAgreement: data.agreements?.userAgreement || '',
      privacyPolicy: data.agreements?.privacyPolicy || '',
      aboutUs: data.agreements?.aboutUs || ''
    }
    formRef.value?.clearValidate()
  } catch {
    config.value = undefined
  } finally {
    loading.value = false
  }
}

const submit = async () => {
  if (!canUpdate.value || !config.value || loading.value || saving.value) return
  saving.value = true
  try {
    if (!(await formRef.value?.validate().catch(() => false))) return
    await updateAppConfig(form)
    ElMessage.success('配置已保存')
    await load()
  } catch {
    // 全局请求提示已显示，保留未保存内容供用户检查。
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <ContentWrap>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" v-loading="loading">
      <el-form-item label="应用名称" prop="name">
        <el-input v-model="form.name" maxlength="30" />
      </el-form-item>
      <el-form-item label="应用 Logo">
        <el-input v-model="form.logo" placeholder="请输入图片地址" />
      </el-form-item>
      <el-form-item label="默认租户">
        <el-input :model-value="config?.tenantId ?? 1" disabled />
      </el-form-item>
      <el-form-item label="版本号">
        <el-input :model-value="config?.version ?? '1.0.0'" disabled />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
        <el-button @click="load">刷新</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
</template>

<script setup lang="ts">
import { getAppConfig, updateAppConfig, type AppConfigVO } from '@/api/app/config'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

defineOptions({ name: 'AppConfig' })

const loading = ref(false)
const saving = ref(false)
const formRef = ref<FormInstance>()
const config = ref<AppConfigVO>()
const form = reactive({
  name: '',
  logo: ''
})

const rules: FormRules = {
  name: [{ required: true, message: '应用名称不能为空', trigger: 'blur' }]
}

const load = async () => {
  loading.value = true
  try {
    config.value = await getAppConfig()
    form.name = config.value?.name || '沐辰应用'
    form.logo = config.value?.logo || ''
  } finally {
    loading.value = false
  }
}

const submit = async () => {
  await formRef.value?.validate()
  saving.value = true
  try {
    await updateAppConfig(form)
    ElMessage.success('保存成功')
    await load()
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <ContentWrap>
    <el-form label-width="120px" v-loading="loading">
      <el-form-item label="模板名称">
        <el-input v-model="name" maxlength="30" />
      </el-form-item>
      <el-form-item label="模板 JSON">
        <el-input
          v-model="templateJson"
          type="textarea"
          :autosize="{ minRows: 18, maxRows: 32 }"
          spellcheck="false"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
        <el-button @click="load">刷新</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
</template>

<script setup lang="ts">
import {
  getAppDecorateTemplate,
  updateAppDecorateTemplate,
  type AppDecorateTemplateVO
} from '@/api/app/decorate'
import { ElMessage } from 'element-plus'

defineOptions({ name: 'AppDecorate' })

const loading = ref(false)
const saving = ref(false)
const name = ref('默认首页')
const templateJson = ref('')

const load = async () => {
  loading.value = true
  try {
    const template = await getAppDecorateTemplate()
    name.value = template.name || '默认首页'
    templateJson.value = JSON.stringify(
      {
        property: template.property || {},
        home: template.home || {},
        user: template.user || {}
      },
      null,
      2
    )
  } finally {
    loading.value = false
  }
}

const submit = async () => {
  let parsed: Pick<AppDecorateTemplateVO, 'property' | 'home' | 'user'>
  try {
    parsed = JSON.parse(templateJson.value)
  } catch (error) {
    ElMessage.error('模板 JSON 格式不正确')
    return
  }
  saving.value = true
  try {
    await updateAppDecorateTemplate({
      name: name.value,
      property: parsed.property || {},
      home: parsed.home || {},
      user: parsed.user || {}
    })
    ElMessage.success('保存成功')
    await load()
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

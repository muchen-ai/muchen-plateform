<template>
  <Dialog v-model="dialogVisible" title="导入指标">
    <el-alert title="请粘贴 JSON 数组，每项包含 name、code、dataType、sort 等字段" type="info" :closable="false" />
    <el-input v-model="jsonText" class="mt-12px" type="textarea" :rows="8" placeholder="[{&quot;name&quot;:&quot;地区生产总值&quot;,&quot;code&quot;:&quot;GDP&quot;,&quot;dataType&quot;:&quot;DECIMAL&quot;,&quot;sort&quot;:1}]" />
    <el-table v-if="preview" :data="preview.errors" class="mt-12px" size="small">
      <el-table-column prop="rowNumber" label="行号" width="80" /><el-table-column prop="code" label="编码" /><el-table-column prop="message" label="错误" />
    </el-table>
    <template #footer><el-button type="primary" :loading="loading" @click="previewImport">预览</el-button><el-button type="success" :disabled="!preview || preview.errorCount > 0" :loading="loading" @click="confirmImport">确认导入</el-button><el-button @click="dialogVisible = false">取消</el-button></template>
  </Dialog>
</template>

<script lang="ts" setup>
import * as IndicatorApi from '@/api/eco/indicator'
defineOptions({ name: 'EcoIndicatorImportForm' })
const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const jsonText = ref('')
const preview = ref<IndicatorApi.EcoIndicatorImportPreviewVO>()
const emit = defineEmits<{ success: [] }>()
const open = () => { dialogVisible.value = true; jsonText.value = ''; preview.value = undefined }
defineExpose({ open })
const parseRows = () => {
  const rows = JSON.parse(jsonText.value) as IndicatorApi.EcoIndicatorVO[]
  if (!Array.isArray(rows) || rows.length === 0) throw new Error('导入数组不能为空')
  return rows
}
const previewImport = async () => {
  try {
    loading.value = true
    preview.value = await IndicatorApi.previewIndicatorImport({ rows: parseRows() })
  } catch (error) { message.error(error instanceof Error ? error.message : '导入格式不正确') } finally { loading.value = false }
}
const confirmImport = async () => {
  try {
    loading.value = true
    await IndicatorApi.confirmIndicatorImport({ rows: preview.value!.validRows })
    message.success('导入成功')
    dialogVisible.value = false
    emit('success')
  } finally { loading.value = false }
}
</script>

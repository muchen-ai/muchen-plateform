<template>
  <ContentWrap>
    <el-form :inline="true" :model="queryParams" @submit.prevent>
      <el-form-item label="任务 ID">
        <el-input v-model="queryParams.taskId" clearable placeholder="请输入任务 ID" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="loading" @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />查询</el-button>
        <el-button v-hasPermi="['eco:report:submit']" :disabled="!taskId || !rows.length" @click="handleSubmit">提交填报</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap v-if="taskId">
    <div class="mb-15px flex items-center justify-between">
      <div class="text-16px font-bold">我的填报</div>
      <el-button v-hasPermi="['eco:report:save']" type="primary" :disabled="!rows.length" @click="handleSaveAll">保存草稿</el-button>
    </div>
    <el-table v-loading="loading" :data="rows" border>
      <el-table-column label="指标名称" min-width="180">
        <template #default="{ row }">{{ row.indicatorName || row.indicatorCode || `字段 ${row.id}` }}</template>
      </el-table-column>
      <el-table-column label="单位" prop="unit" width="100" />
      <el-table-column label="是否必填" width="100"><template #default="{ row }">{{ row.required ? '是' : '否' }}</template></el-table-column>
      <el-table-column label="填报值" min-width="200">
        <template #default="{ row }"><el-input v-model="row.value" :placeholder="row.required ? '请输入必填值' : '可选'" /></template>
      </el-table-column>
      <el-table-column label="预测值" min-width="160"><template #default="{ row }"><el-input v-model="row.forecastValue" /></template></el-table-column>
      <el-table-column label="说明" min-width="180"><template #default="{ row }"><el-input v-model="row.note" /></template></el-table-column>
    </el-table>
    <el-empty v-if="!loading && !rows.length" description="该任务暂无字段" />
    <div class="mt-20px">
      <div class="mb-10px flex items-center justify-between">
        <div class="text-16px font-bold">任务附件</div>
        <el-upload
          v-if="taskId"
          :show-file-list="false"
          :before-upload="handleBeforeUpload"
          :http-request="handleUpload"
          accept=".pdf,.xls,.xlsx,.doc,.docx,.png,.jpg,.jpeg,.zip"
        >
          <el-button v-hasPermi="['eco:report:attachment']" type="primary" plain>上传附件</el-button>
        </el-upload>
      </div>
      <el-table v-if="attachments.length" :data="attachments" border size="small">
        <el-table-column label="文件名" prop="fileName" min-width="220" />
        <el-table-column label="大小" width="120"><template #default="{ row }">{{ formatFileSize(row.fileSize) }}</template></el-table-column>
        <el-table-column label="上传时间" prop="uploadedAt" width="180" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button v-hasPermi="['eco:report:attachment']" link type="danger" @click="handleDeleteAttachment(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-else description="暂无附件" :image-size="60" />
    </div>
  </ContentWrap>
  <ContentWrap v-else><el-empty description="请输入任务 ID 查询填报字段" /></ContentWrap>
</template>

<script lang="ts" setup>
import * as ReportApi from '@/api/eco/report'
import type { UploadRawFile, UploadRequestOptions } from 'element-plus/es/components/upload/src/upload'

defineOptions({ name: 'EcoReport' })

const message = useMessage()
const loading = ref(false)
const taskId = ref<number>()
const queryParams = reactive({ taskId: '' })
const rows = ref<any[]>([])
const attachments = ref<ReportApi.EcoReportAttachmentVO[]>([])

const handleQuery = async () => {
  const parsed = Number(queryParams.taskId)
  if (!Number.isInteger(parsed) || parsed <= 0) {
    message.warning('请输入有效的任务 ID')
    return
  }
  taskId.value = parsed
  loading.value = true
  try {
    const [fields, reports, taskAttachments] = await Promise.all([
      ReportApi.getTaskFields(parsed),
      ReportApi.getTaskReports(parsed),
      ReportApi.getTaskAttachments(parsed)
    ])
    const reportMap = new Map((reports || []).map((item) => [item.taskFieldId, item]))
    rows.value = (fields || []).map((field: any) => ({ ...field, ...(reportMap.get(field.id) || {}), taskId: parsed, taskFieldId: field.id }))
    attachments.value = taskAttachments || []
  } finally {
    loading.value = false
  }
}

const handleSaveAll = async () => {
  if (!taskId.value) return
  loading.value = true
  try {
    for (const row of rows.value) {
      await ReportApi.saveDraft({ taskId: taskId.value, taskFieldId: row.taskFieldId, value: row.value, forecastValue: row.forecastValue, note: row.note })
    }
    message.success('草稿已保存')
    await handleQuery()
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!taskId.value) return
  try {
    await message.confirm('确认提交当前填报？提交后将进入审核流程。')
    await ReportApi.submitReport(taskId.value)
    message.success('填报已提交')
    await handleQuery()
  } catch {}
}

const handleBeforeUpload = (file: UploadRawFile) => {
  if (file.size > 10 * 1024 * 1024) {
    message.warning('附件大小不能超过 10MB')
    return false
  }
  return true
}

const handleUpload = async (options: UploadRequestOptions) => {
  if (!taskId.value) return
  try {
    await ReportApi.uploadAttachment(taskId.value, options.file)
    options.onSuccess?.({}, options.file)
    message.success('附件已上传')
    attachments.value = await ReportApi.getTaskAttachments(taskId.value)
  } catch (error) {
    options.onError?.(error as Error)
  }
}

const handleDeleteAttachment = async (id: number) => {
  try {
    await message.delConfirm('确认删除该附件？')
    await ReportApi.deleteAttachment(id)
    message.success('附件已删除')
    if (taskId.value) attachments.value = await ReportApi.getTaskAttachments(taskId.value)
  } catch {}
}

const formatFileSize = (size: number) => {
  if (!size) return '0 B'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}
</script>

<template>
  <ContentWrap>
    <el-form :inline="true" @submit.prevent>
      <el-form-item label="选择填报任务">
        <el-select
          v-model="selectedTaskId"
          class="w-360px"
          clearable
          filterable
          :loading="tasksLoading"
          placeholder="请选择已下发的填报任务"
          @change="handleTaskChange"
        >
          <el-option v-for="task in tasks" :key="task.id" :label="formatTaskLabel(task)" :value="task.id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button :loading="tasksLoading" @click="loadTasks"><Icon icon="ep:refresh" class="mr-5px" />刷新任务</el-button>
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
  <ContentWrap v-else><el-empty description="请选择填报任务后查看字段并录入数据" /></ContentWrap>
</template>

<script lang="ts" setup>
import * as ReportApi from '@/api/eco/report'
import * as TaskApi from '@/api/eco/task'
import type { UploadRawFile, UploadRequestOptions } from 'element-plus/es/components/upload/src/upload'
import { UploadAjaxError } from 'element-plus/es/components/upload/src/ajax'

defineOptions({ name: 'EcoReport' })

const message = useMessage()
const loading = ref(false)
const tasksLoading = ref(false)
const taskId = ref<number>()
const selectedTaskId = ref<number>()
type ReportTask = TaskApi.EcoTaskVO & { id: number }
const tasks = ref<ReportTask[]>([])
const rows = ref<any[]>([])
const attachments = ref<ReportApi.EcoReportAttachmentVO[]>([])

const statusNames: Record<number, string> = {
  10: '已下发',
  20: '草稿',
  30: '已提交',
  40: '审核中',
  50: '已退回',
  60: '已完成',
  70: '已撤销'
}

const formatTaskLabel = (task: TaskApi.EcoTaskVO) => {
  const period = task.periodValue || '未设置期次'
  const department = task.deptId ? `部门 ${task.deptId}` : '未设置部门'
  const status = statusNames[task.status] || '未知状态'
  return `任务 #${task.id} · ${period} · ${department} · ${status}`
}

const loadTasks = async () => {
  tasksLoading.value = true
  try {
    const data = await ReportApi.getMyTaskPage({ pageNo: 1, pageSize: 100 })
    tasks.value = (data?.list || []).filter((task): task is ReportTask => Number.isInteger(task.id))
  } catch {
    tasks.value = []
  } finally {
    tasksLoading.value = false
  }
}

const loadTaskData = async (parsed: number) => {
  taskId.value = parsed
  loading.value = true
  try {
    const detail = await ReportApi.getMyTaskDetail(parsed)
    const reportMap = new Map((detail?.reports || []).map((item) => [item.taskFieldId, item]))
    rows.value = (detail?.fields || []).map((field: any) => ({ ...field, ...(reportMap.get(field.id) || {}), taskId: parsed, taskFieldId: field.id }))
    attachments.value = detail?.attachments || []
  } finally {
    loading.value = false
  }
}

const handleTaskChange = async (value?: number) => {
  rows.value = []
  attachments.value = []
  taskId.value = undefined
  if (value) await loadTaskData(Number(value))
}

const handleSaveAll = async () => {
  if (!taskId.value) return
  loading.value = true
  try {
    for (const row of rows.value) {
      await ReportApi.saveMyDraft({ taskId: taskId.value, taskFieldId: row.taskFieldId, value: row.value, forecastValue: row.forecastValue, note: row.note })
    }
    message.success('草稿已保存')
    await loadTaskData(taskId.value)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!taskId.value) return
  const missingRequiredRows = rows.value.filter((row) => row.required && !String(row.value ?? '').trim())
  if (missingRequiredRows.length) {
    const names = missingRequiredRows
      .slice(0, 3)
      .map((row) => row.indicatorName || row.indicatorCode || `字段 ${row.taskFieldId}`)
    const suffix = missingRequiredRows.length > names.length ? '等' : ''
    message.warning(`请先填写必填指标：${names.join('、')}${suffix}`)
    return
  }
  try {
    await message.confirm('确认提交当前填报？提交后将进入审核流程。')
    await ReportApi.submitMyReport(taskId.value)
    message.success('填报已提交')
    await loadTaskData(taskId.value)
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
    await ReportApi.uploadMyAttachment(taskId.value, options.file)
    options.onSuccess?.({})
    message.success('附件已上传')
    attachments.value = await ReportApi.getMyTaskAttachments(taskId.value)
  } catch (error) {
    const uploadError = error instanceof UploadAjaxError
      ? error
      : new UploadAjaxError(error instanceof Error ? error.message : '附件上传失败', 0, 'POST', '')
    options.onError?.(uploadError)
  }
}

const handleDeleteAttachment = async (id: number) => {
  try {
    await message.delConfirm('确认删除该附件？')
    await ReportApi.deleteMyAttachment(id)
    message.success('附件已删除')
    if (taskId.value) attachments.value = await ReportApi.getMyTaskAttachments(taskId.value)
  } catch {}
}

const formatFileSize = (size: number) => {
  if (!size) return '0 B'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

onMounted(loadTasks)
</script>

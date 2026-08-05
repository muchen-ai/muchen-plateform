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
      <el-space>
        <el-button v-hasPermi="['eco:report:save']" :disabled="!rows.length" @click="openIntakeDialog">批量导入</el-button>
        <el-button v-hasPermi="['eco:report:save']" type="primary" :disabled="!rows.length" @click="handleSaveAll">保存草稿</el-button>
      </el-space>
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

  <Dialog v-model="intakeDialogVisible" title="批量导入填报数据" width="760px">
    <el-alert
      title="只接收当前任务的字段编号和值，先预览校验，确认后写入草稿。"
      type="info"
      :closable="false"
    />
    <el-form class="mt-12px" label-position="top">
      <el-form-item label="JSON 数据">
        <el-input
          v-model="intakeJson"
          type="textarea"
          :rows="8"
          placeholder='例如：{"rows":[{"taskFieldId":1,"value":"123.4","forecastValue":"125","note":"来源说明"}]}'
        />
      </el-form-item>
    </el-form>
    <el-upload
      :auto-upload="false"
      :show-file-list="false"
      accept=".json"
      :on-change="handleIntakeFileChange"
    >
      <el-button plain>选择 JSON 文件</el-button>
      <span v-if="intakeFileName" class="ml-8px text-13px text-gray-500">{{ intakeFileName }}</span>
    </el-upload>

    <template v-if="intakePreviewResult">
      <el-divider content-position="left">预览结果</el-divider>
      <el-space wrap>
        <el-tag>总行数 {{ intakePreviewResult.totalRows }}</el-tag>
        <el-tag type="success">可写入 {{ intakePreviewResult.validRows }}</el-tag>
        <el-tag :type="intakePreviewResult.errors.length ? 'danger' : 'info'">错误 {{ intakePreviewResult.errors.length }}</el-tag>
      </el-space>
      <el-alert
        v-if="intakePreviewResult.errors.length"
        class="mt-12px"
        type="warning"
        :closable="false"
        :title="intakePreviewResult.errors.join('；')"
      />
      <el-table v-if="intakePreviewResult.rows.length" class="mt-12px" :data="intakePreviewResult.rows" max-height="180" size="small">
        <el-table-column prop="indicatorName" label="指标" min-width="180" />
        <el-table-column prop="unit" label="单位" width="100" />
        <el-table-column prop="value" label="填报值" width="140" />
        <el-table-column prop="forecastValue" label="预测值" width="140" />
      </el-table>
    </template>

    <template #footer>
      <el-button :loading="intakeLoading" @click="handleIntakePreview">预览</el-button>
      <el-button
        type="primary"
        :loading="intakeLoading"
        :disabled="!intakePreviewResult || !intakePreviewResult.valid"
        @click="handleIntakeConfirm"
      >确认写入草稿</el-button>
      <el-button @click="intakeDialogVisible = false">取消</el-button>
    </template>
  </Dialog>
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
const intakeDialogVisible = ref(false)
const intakeLoading = ref(false)
const intakeJson = ref('')
const intakeFile = ref<File>()
const intakeFileName = ref('')
const intakePreviewResult = ref<ReportApi.EcoReportIntakePreviewVO>()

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

const openIntakeDialog = () => {
  intakeDialogVisible.value = true
  intakeLoading.value = false
  intakeJson.value = ''
  intakeFile.value = undefined
  intakeFileName.value = ''
  intakePreviewResult.value = undefined
}

const handleIntakeFileChange = (file: any) => {
  intakeFile.value = file?.raw
  intakeFileName.value = file?.name || ''
  intakePreviewResult.value = undefined
}

const parseIntakeRows = (): ReportApi.EcoReportIntakeRowReq[] => {
  const parsed = JSON.parse(intakeJson.value)
  const parsedRows = Array.isArray(parsed) ? parsed : parsed?.rows
  if (!Array.isArray(parsedRows) || !parsedRows.length) throw new Error('rows 必须是非空数组')
  return parsedRows.map((row: any) => ({
    taskFieldId: Number(row.taskFieldId),
    value: row.value == null ? undefined : String(row.value),
    forecastValue: row.forecastValue == null ? undefined : String(row.forecastValue),
    note: row.note == null ? undefined : String(row.note)
  }))
}

const handleIntakePreview = async () => {
  if (!taskId.value) return
  intakeLoading.value = true
  try {
    if (intakeFile.value) {
      intakePreviewResult.value = await ReportApi.previewIntakeFile(taskId.value, intakeFile.value)
    } else {
      const parsedRows = parseIntakeRows()
      if (parsedRows.some((row) => !Number.isInteger(row.taskFieldId) || row.taskFieldId <= 0)) {
        throw new Error('taskFieldId 必须是正整数')
      }
      intakePreviewResult.value = await ReportApi.previewIntake({ taskId: taskId.value, rows: parsedRows })
    }
    if (!intakePreviewResult.value.valid) message.warning('预览发现错误，请修正后再确认')
  } catch (error: any) {
    message.error(error instanceof Error ? error.message : '批量导入预览失败')
    intakePreviewResult.value = undefined
  } finally {
    intakeLoading.value = false
  }
}

const handleIntakeConfirm = async () => {
  if (!taskId.value || !intakePreviewResult.value?.valid) return
  try {
    await message.confirm('确认将预览通过的数据写入当前任务草稿？')
    intakeLoading.value = true
    const rowsToSave = intakePreviewResult.value.rows.map((row) => ({
      taskFieldId: row.taskFieldId,
      value: row.value,
      forecastValue: row.forecastValue,
      note: row.note
    }))
    await ReportApi.confirmIntake({ taskId: taskId.value, rows: rowsToSave })
    message.success('批量数据已写入草稿')
    intakeDialogVisible.value = false
    await loadTaskData(taskId.value)
  } catch {} finally {
    intakeLoading.value = false
  }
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

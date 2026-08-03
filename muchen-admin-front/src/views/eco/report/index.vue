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
  </ContentWrap>
  <ContentWrap v-else><el-empty description="请输入任务 ID 查询填报字段" /></ContentWrap>
</template>

<script lang="ts" setup>
import * as ReportApi from '@/api/eco/report'

defineOptions({ name: 'EcoReport' })

const message = useMessage()
const loading = ref(false)
const taskId = ref<number>()
const queryParams = reactive({ taskId: '' })
const rows = ref<any[]>([])

const handleQuery = async () => {
  const parsed = Number(queryParams.taskId)
  if (!Number.isInteger(parsed) || parsed <= 0) {
    message.warning('请输入有效的任务 ID')
    return
  }
  taskId.value = parsed
  loading.value = true
  try {
    const [fields, reports] = await Promise.all([ReportApi.getTaskFields(parsed), ReportApi.getTaskReports(parsed)])
    const reportMap = new Map((reports || []).map((item) => [item.taskFieldId, item]))
    rows.value = (fields || []).map((field: any) => ({ ...field, ...(reportMap.get(field.id) || {}), taskId: parsed, taskFieldId: field.id }))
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
</script>

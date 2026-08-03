<template>
  <ContentWrap>
    <el-form :inline="true" :model="queryParams" @submit.prevent>
      <el-form-item label="模板 ID">
        <el-input v-model="queryParams.templateId" clearable placeholder="请输入模板 ID" />
      </el-form-item>
      <el-form-item label="期次">
        <el-input v-model="queryParams.periodValue" clearable placeholder="如 2026-06" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="loading" @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />查询</el-button>
        <el-button v-hasPermi="['eco:summary:manage']" :disabled="!validQuery" :loading="recomputing" @click="handleRecompute">重新计算</el-button>
        <el-button v-hasPermi="['eco:summary:query']" :disabled="!validQuery || !rows.length" :loading="exporting" @click="handleExport"><Icon icon="ep:download" class="mr-5px" />导出 Excel</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <div class="mb-15px flex items-center justify-between">
      <div class="text-16px font-bold">指标汇总结果</div>
      <el-tag v-if="rows.length">{{ rows.length }} 项指标</el-tag>
    </div>
    <el-table v-loading="loading" :data="rows" border>
      <el-table-column label="指标名称" prop="indicatorName" min-width="180" />
      <el-table-column label="指标编码" prop="indicatorCode" width="150" />
      <el-table-column label="单位" prop="unit" width="100" />
      <el-table-column label="汇总规则" prop="aggregateRule" width="110" />
      <el-table-column label="汇总值" min-width="140"><template #default="{ row }">{{ row.value ?? '暂无数据' }}</template></el-table-column>
      <el-table-column label="填报进度" width="140"><template #default="{ row }">{{ row.filledCount }}/{{ row.totalCount }}</template></el-table-column>
      <el-table-column label="缺报部门" prop="missingDepts" min-width="180" show-overflow-tooltip />
    </el-table>
    <el-empty v-if="!loading && !rows.length" description="暂无汇总结果，请先查询或重新计算" />
  </ContentWrap>
</template>

<script lang="ts" setup>
import * as SummaryApi from '@/api/eco/summary'
import download from '@/utils/download'

defineOptions({ name: 'EcoSummary' })

const message = useMessage()
const loading = ref(false)
const recomputing = ref(false)
const exporting = ref(false)
const rows = ref<SummaryApi.EcoSummaryResultVO[]>([])
const queryParams = reactive({ templateId: '', periodValue: '' })
const validQuery = computed(() => Number.isInteger(Number(queryParams.templateId)) && Number(queryParams.templateId) > 0 && /^\d{4}-(0[1-9]|1[0-2])$/.test(queryParams.periodValue))

const handleQuery = async () => {
  if (!validQuery.value) {
    message.warning('请输入有效的模板 ID 和月度期次（如 2026-06）')
    return
  }
  loading.value = true
  try {
    rows.value = await SummaryApi.getSummaryResults(Number(queryParams.templateId), queryParams.periodValue)
  } finally {
    loading.value = false
  }
}

const handleRecompute = async () => {
  if (!validQuery.value) return
  try {
    await message.confirm('确认重新计算当前期次汇总？')
    recomputing.value = true
    await SummaryApi.recomputeSummary(Number(queryParams.templateId), queryParams.periodValue)
    message.success('汇总已重新计算')
    await handleQuery()
  } catch {} finally {
    recomputing.value = false
  }
}

const handleExport = async () => {
  if (!validQuery.value) return
  try {
    exporting.value = true
    const data = await SummaryApi.exportSummary(Number(queryParams.templateId), queryParams.periodValue)
    download.excel(data, `指标汇总-${queryParams.periodValue}.xls`)
  } finally {
    exporting.value = false
  }
}
</script>

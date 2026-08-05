<template>
  <ContentWrap>
    <div class="mb-16px flex flex-wrap items-center justify-between gap-12px">
      <div>
        <div class="text-18px font-bold">数据看板</div>
        <div class="mt-6px text-13px text-gray-500">区域指标采集进度与核心指标概览</div>
      </div>
      <div class="flex items-center gap-8px">
        <el-form-item label="期次" class="mb-0" label-width="42px">
          <el-input v-model="periodValue" aria-label="期次" class="w-150px" placeholder="如 2026-06" @keyup.enter="loadOverview" />
        </el-form-item>
        <el-button type="primary" :loading="loading" @click="loadOverview"><Icon icon="ep:refresh" class="mr-5px" />刷新</el-button>
      </div>
    </div>

    <el-alert v-if="overview?.insight" :title="overview.insight" type="info" :closable="false" class="mb-16px" />

    <el-row :gutter="16" class="mb-16px">
      <el-col v-for="card in statCards" :key="card.label" :xs="12" :sm="6">
        <el-card shadow="never" class="h-full">
          <div class="text-13px text-gray-500">{{ card.label }}</div>
          <div class="mt-8px text-24px font-bold text-primary">{{ card.value }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <el-col :xs="24" :lg="12">
        <el-card shadow="never" class="h-full">
          <template #header>
            <div class="flex items-center justify-between">
              <span>核心指标</span>
              <el-tag size="small">{{ overview?.periodValue || periodValue }}</el-tag>
            </div>
          </template>
          <el-table v-loading="loading" :data="overview?.headlineIndicators || []" size="small">
            <el-table-column label="指标名称" prop="name" min-width="150" />
            <el-table-column label="编码" prop="code" min-width="120" />
            <el-table-column label="单位" prop="unit" width="80" />
            <el-table-column label="归属部门" prop="deptName" min-width="120" show-overflow-tooltip />
          </el-table>
          <el-empty v-if="!loading && !overview?.headlineIndicators?.length" description="暂无核心指标" />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12" class="mt-16px lg:mt-0">
        <el-card shadow="never" class="h-full">
          <template #header>
            <div class="flex items-center justify-between">
              <span>部门填报进度</span>
              <el-tag size="small" type="success">{{ overview?.completionRate || '0.00%' }}</el-tag>
            </div>
          </template>
          <div v-if="overview?.departments?.length" class="space-y-14px">
            <div v-for="department in overview.departments" :key="department.id">
              <div class="mb-4px flex items-center justify-between text-13px">
                <span class="truncate">{{ department.name }}</span>
                <span class="ml-8px text-gray-500">{{ department.completionRate || '0.00%' }}</span>
              </div>
              <el-progress :percentage="progressValue(department.completionRate)" :show-text="false" :stroke-width="8" />
            </div>
          </div>
          <el-empty v-else description="暂无部门填报任务" />
        </el-card>
      </el-col>
    </el-row>
  </ContentWrap>
</template>

<script lang="ts" setup>
import * as DashboardApi from '@/api/eco/dashboard'

defineOptions({ name: 'EcoDashboard' })

const message = useMessage()
const loading = ref(false)
const periodValue = ref('2026-06')
const overview = ref<DashboardApi.EcoDashboardOverviewVO>()

const statCards = computed(() => [
  { label: '指标总数', value: overview.value?.indicatorCount ?? 0 },
  { label: '采集部门', value: overview.value?.departmentCount ?? 0 },
  { label: '任务总数', value: overview.value?.taskCount ?? 0 },
  { label: '已提交任务', value: overview.value?.submittedTaskCount ?? 0 }
])

const progressValue = (value?: string) => {
  const parsed = Number.parseFloat(value || '0')
  return Number.isFinite(parsed) ? Math.max(0, Math.min(100, parsed)) : 0
}

const loadOverview = async () => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(periodValue.value)) {
    message.warning('期次格式应为 YYYY-MM，例如 2026-06')
    return
  }
  loading.value = true
  try {
    overview.value = await DashboardApi.getOverview(periodValue.value)
  } finally {
    loading.value = false
  }
}

onMounted(loadOverview)
</script>

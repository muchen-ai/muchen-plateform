<template>
  <div class="eco-collection-plan-page">
    <ContentWrap title="采集计划">
      <el-form ref="queryFormRef" :inline="true" :model="queryParams">
        <el-form-item label="采集周期" prop="frequency">
          <el-select v-model="queryParams.frequency" clearable placeholder="请选择" style="width: 150px">
            <el-option label="每天" value="day" />
            <el-option label="月度" value="month" />
            <el-option label="季度" value="quarter" />
            <el-option label="半年度" value="half-year" />
            <el-option label="年度" value="year" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="queryParams.status" clearable placeholder="请选择" style="width: 120px">
            <el-option label="启用" :value="0" />
            <el-option label="停用" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
          <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
          <el-button v-hasPermi="['eco:collection-plan:manage']" type="primary" @click="openPlanDialog">
            <Icon icon="ep:plus" class="mr-5px" />新增规则
          </el-button>
          <el-button v-hasPermi="['eco:collection-plan:generate']" type="success" @click="openGenerateDialog">
            <Icon icon="ep:promotion" class="mr-5px" />生成本期任务
          </el-button>
        </el-form-item>
      </el-form>
    </ContentWrap>

    <ContentWrap>
      <el-table v-loading="loading" :data="list" border>
        <el-table-column label="专题" prop="topicName" min-width="130" />
        <el-table-column label="责任部门" prop="sourceDeptName" min-width="140" />
        <el-table-column label="指标" prop="primaryIndicatorName" min-width="180" show-overflow-tooltip />
        <el-table-column label="周期" width="90">
          <template #default="{ row }">{{ frequencyLabel(row.frequency) }}</template>
        </el-table-column>
        <el-table-column label="截止偏移" width="110">
          <template #default="{ row }">+{{ row.deadlineOffsetDays }} 天</template>
        </el-table-column>
        <el-table-column label="自动生成" width="100">
          <template #default="{ row }"><el-tag :type="row.autoGenerate ? 'success' : 'info'">{{ row.autoGenerate ? '开启' : '关闭' }}</el-tag></template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }"><el-tag :type="row.status === 0 ? 'success' : 'info'">{{ row.status === 0 ? '启用' : '停用' }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button v-hasPermi="['eco:collection-plan:manage']" link type="primary" @click="openPlanDialog(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
      <Pagination v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
    </ContentWrap>

    <Dialog v-model="planVisible" :title="planForm.id ? '编辑采集规则' : '新增采集规则'" width="520px">
      <el-form ref="planFormRef" :model="planForm" label-width="120px">
        <el-form-item label="责任项" prop="responsibilityId" required>
          <el-select v-model="planForm.responsibilityId" filterable placeholder="请选择责任项" style="width: 320px">
            <el-option
              v-for="responsibility in responsibilities"
              :key="responsibility.id"
              :label="responsibilityLabel(responsibility)"
              :value="responsibility.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="采集周期" prop="frequency" required>
          <el-select v-model="planForm.frequency" style="width: 220px">
            <el-option label="每天" value="day" /><el-option label="月度" value="month" />
            <el-option label="季度" value="quarter" /><el-option label="半年度" value="half-year" /><el-option label="年度" value="year" />
          </el-select>
        </el-form-item>
        <el-form-item label="截止偏移天数" prop="deadlineOffsetDays">
          <el-input-number v-model="planForm.deadlineOffsetDays" :min="0" :max="31" controls-position="right" />
        </el-form-item>
        <el-form-item label="自动生成" prop="autoGenerate"><el-switch v-model="planForm.autoGenerate" /></el-form-item>
        <el-form-item label="状态" prop="status"><el-switch v-model="planForm.status" :active-value="0" :inactive-value="1" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="planVisible = false">取消</el-button><el-button type="primary" :loading="saving" @click="savePlan">保存</el-button></template>
    </Dialog>

    <Dialog v-model="generateVisible" title="生成本期任务" width="520px">
      <el-form :model="generateForm" label-width="110px">
        <el-form-item label="报表模板" required><el-select v-model="generateForm.templateId" filterable placeholder="请选择启用模板" style="width: 280px"><el-option v-for="template in availableTemplates" :key="template.id" :label="`${template.name} · ${frequencyLabel(template.frequency)}`" :value="template.id" /></el-select></el-form-item>
        <el-form-item label="周期" required><el-select v-model="generateForm.frequency" style="width: 180px" @change="generateForm.templateId = 0"><el-option label="每天" value="day" /><el-option label="月度" value="month" /><el-option label="季度" value="quarter" /><el-option label="半年度" value="half-year" /><el-option label="年度" value="year" /></el-select></el-form-item>
        <el-form-item label="期次" required><el-input v-model="generateForm.periodValue" placeholder="例如 2026-08-09、2026-06、2026-Q3、2026-H2" /></el-form-item>
        <el-form-item label="截止时间" required><el-date-picker v-model="generateForm.deadline" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="generateVisible = false">取消</el-button><el-button type="primary" :loading="generating" @click="generateTasks">生成</el-button></template>
    </Dialog>
  </div>
</template>

<script lang="ts" setup>
import * as CollectionPlanApi from '@/api/eco/collection-plan'
import * as ResponsibilityApi from '@/api/eco/responsibility'
import * as TemplateApi from '@/api/eco/template'

defineOptions({ name: 'EcoCollectionPlan' })

const message = useMessage()
const loading = ref(true)
const saving = ref(false)
const generating = ref(false)
const total = ref(0)
const list = ref<CollectionPlanApi.EcoCollectionPlanVO[]>([])
const queryFormRef = ref()
const queryParams = reactive({ pageNo: 1, pageSize: 10, frequency: undefined as string | undefined, status: undefined as number | undefined })
const planVisible = ref(false)
const generateVisible = ref(false)
const planForm = reactive<CollectionPlanApi.EcoCollectionPlanVO>({ responsibilityId: 0, frequency: 'quarter', deadlineOffsetDays: 5, autoGenerate: true, status: 0 })
const generateForm = reactive({ templateId: 0, frequency: 'quarter', periodValue: '', deadline: '' })
const templates = ref<TemplateApi.EcoTemplateVO[]>([])
const responsibilities = ref<ResponsibilityApi.EcoResponsibilityVO[]>([])

const frequencyLabel = (frequency?: string) => ({ day: '每天', month: '月度', quarter: '季度', 'half-year': '半年度', year: '年度' }[frequency || ''] || frequency || '-')
const availableTemplates = computed(() => templates.value.filter((template) => template.frequency === generateForm.frequency && template.status === 0))
const responsibilityLabel = (responsibility: ResponsibilityApi.EcoResponsibilityVO) =>
  [responsibility.sourceDeptName, responsibility.primaryIndicatorName, responsibility.secondaryIndicatorName].filter(Boolean).join(' · ')

const getList = async () => {
  loading.value = true
  try {
    const data = await CollectionPlanApi.getCollectionPlanPage(queryParams)
    list.value = data.list || []
    total.value = data.total || 0
  } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }

const resetPlanForm = () => Object.assign(planForm, { id: undefined, responsibilityId: 0, frequency: 'quarter', deadlineOffsetDays: 5, autoGenerate: true, status: 0 })
const openPlanDialog = async (row?: CollectionPlanApi.EcoCollectionPlanVO) => {
  if (row) Object.assign(planForm, row)
  else resetPlanForm()
  try {
    const data = await ResponsibilityApi.getResponsibilityPage({ pageNo: 1, pageSize: 300 })
    responsibilities.value = data.list || []
    planVisible.value = true
  } catch {
    message.error('责任项加载失败，请稍后重试')
  }
}

const savePlan = async () => {
  if (!planForm.responsibilityId) return message.warning('请选择责任项')
  saving.value = true
  try { await CollectionPlanApi.saveCollectionPlan(planForm); message.success('采集规则已保存'); planVisible.value = false; await getList() } finally { saving.value = false }
}

const openGenerateDialog = async () => {
  generateForm.templateId = 0
  try {
    const data = await TemplateApi.getTemplatePage({ pageNo: 1, pageSize: 100, status: 0 })
    templates.value = data.list || []
    generateVisible.value = true
  } catch {
    message.error('报表模板加载失败，请稍后重试')
  }
}

const generateTasks = async () => {
  if (!generateForm.templateId || !generateForm.periodValue || !generateForm.deadline) return message.warning('请完整填写模板、期次和截止时间')
  generating.value = true
  try {
    const result = await CollectionPlanApi.generateCollectionTasks(generateForm)
    message.success(`已生成 ${result.generated} 个任务，跳过 ${result.skipped} 个重复任务`)
    generateVisible.value = false
  } finally { generating.value = false }
}

onMounted(getList)
</script>

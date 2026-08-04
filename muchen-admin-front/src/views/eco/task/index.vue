<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams">
      <el-form-item label="期次" prop="periodValue"><el-input v-model="queryParams.periodValue" clearable placeholder="如 2026-06" /></el-form-item>
      <el-form-item label="状态" prop="status"><el-select v-model="queryParams.status" clearable placeholder="请选择" style="width: 130px"><el-option v-for="item in statuses" :key="item.value" :label="item.label" :value="item.value" /></el-select></el-form-item>
      <el-form-item><el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button><el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button><el-button v-hasPermi="['eco:task:manage']" type="primary" @click="formRef.open()"><Icon icon="ep:promotion" class="mr-5px" />下发任务</el-button></el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="模板 ID" prop="templateId" width="100" /><el-table-column label="部门 ID" prop="deptId" width="100" /><el-table-column label="频率" prop="frequency" width="100" /><el-table-column label="期次" prop="periodValue" width="120" />
      <el-table-column label="状态" width="100"><template #default="{ row }"><el-tag>{{ statusName(row.status) }}</el-tag></template></el-table-column><el-table-column label="截止时间" prop="deadline" min-width="180" />
      <el-table-column label="操作" min-width="260"><template #default="{ row }"><el-button v-hasPermi="['eco:task:query']" link type="primary" @click="showFields(row.id)">字段</el-button><el-button v-if="[30, 40].includes(row.status)" v-hasPermi="['eco:task:review']" link type="success" @click="handleApprove(row.id)">审核通过</el-button><el-button v-if="[30, 40].includes(row.status)" v-hasPermi="['eco:task:review']" link type="warning" @click="handleReturn(row.id)">退回</el-button><el-button v-if="[10, 20, 50].includes(row.status)" v-hasPermi="['eco:task:manage']" link type="danger" @click="handleRevoke(row.id)">撤销</el-button></template></el-table-column>
    </el-table><Pagination v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
  </ContentWrap>
  <TaskForm ref="formRef" @success="getList" />
  <Dialog v-model="fieldsVisible" title="任务字段" width="700px"><el-table :data="fields"><el-table-column label="指标名称" prop="indicatorName" /><el-table-column label="编码" prop="indicatorCode" /><el-table-column label="单位" prop="unit" /><el-table-column label="必填"><template #default="{ row }">{{ row.required ? '是' : '否' }}</template></el-table-column></el-table></Dialog>
</template>

<script lang="ts" setup>
import * as TaskApi from '@/api/eco/task'
import TaskForm from './TaskForm.vue'

defineOptions({ name: 'EcoTask' })
const message = useMessage(); const queryFormRef = ref(); const formRef = ref(); const loading = ref(true); const total = ref(0); const list = ref<TaskApi.EcoTaskVO[]>([]); const fieldsVisible = ref(false); const fields = ref<any[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, periodValue: undefined as string | undefined, status: undefined as number | undefined })
const statuses = [{ value: 10, label: '已下发' }, { value: 20, label: '草稿' }, { value: 30, label: '已提交' }, { value: 40, label: '审核中' }, { value: 50, label: '已退回' }, { value: 60, label: '已完成' }, { value: 70, label: '已撤销' }]
const statusName = (status: number) => statuses.find((item) => item.value === status)?.label || '未知'
const getList = async () => { loading.value = true; try { const data = await TaskApi.getTaskPage(queryParams); list.value = data.list; total.value = data.total } finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }; const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const showFields = async (id: number) => { fields.value = await TaskApi.getTaskFields(id); fieldsVisible.value = true }
const handleRevoke = async (id: number) => { try { await message.delConfirm('确认撤销该任务？'); await TaskApi.revokeTask(id); message.success('已撤销'); await getList() } catch {} }
const handleApprove = async (id: number) => { try { await message.confirm('确认审核通过该任务？'); await TaskApi.approveTask(id); message.success('审核已通过'); await getList() } catch {} }
const handleReturn = async (id: number) => { try { const result = await message.prompt('请输入退回原因', '退回填报任务'); if (!result.value?.trim()) { message.warning('退回原因不能为空'); return }; await TaskApi.returnTask(id, result.value.trim()); message.success('任务已退回'); await getList() } catch {} }
onMounted(getList)
</script>

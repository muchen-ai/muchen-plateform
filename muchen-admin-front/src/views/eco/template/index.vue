<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams">
      <el-form-item label="模板名称" prop="name"><el-input v-model="queryParams.name" clearable placeholder="请输入模板名称" @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="频率" prop="frequency"><el-select v-model="queryParams.frequency" clearable placeholder="请选择" style="width: 120px"><el-option label="月度" value="month" /><el-option label="季度" value="quarter" /><el-option label="年度" value="year" /></el-select></el-form-item>
      <el-form-item><el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button><el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button><el-button v-hasPermi="['eco:template:create']" type="primary" @click="openForm('create')"><Icon icon="ep:plus" class="mr-5px" />新增模板</el-button></el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="模板名称" prop="name" min-width="180" />
      <el-table-column label="频率" prop="frequency" width="100" />
      <el-table-column label="制发部门" prop="issuingDeptId" width="110" />
      <el-table-column label="汇总" width="90"><template #default="{ row }">{{ row.aggregateEnabled ? '启用' : '关闭' }}</template></el-table-column>
      <el-table-column label="状态" width="90"><template #default="{ row }"><el-tag :type="row.status === 0 ? 'success' : 'info'">{{ row.status === 0 ? '启用' : '停用' }}</el-tag></template></el-table-column>
      <el-table-column label="操作" min-width="300"><template #default="{ row }"><el-button v-hasPermi="['eco:template:update']" link type="primary" @click="openFields(row.id)">字段配置</el-button><el-button v-hasPermi="['eco:template:update']" link type="primary" @click="openForm('update', row.id)">编辑</el-button><el-button v-hasPermi="['eco:template:copy']" link type="primary" @click="handleCopy(row.id)">复制</el-button><el-button v-hasPermi="['eco:template:delete']" link type="danger" @click="handleDelete(row.id)">删除</el-button></template></el-table-column>
    </el-table>
    <Pagination v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
  </ContentWrap>
  <TemplateForm ref="formRef" @success="getList" />
  <TemplateFields ref="fieldsRef" />
</template>

<script lang="ts" setup>
import * as TemplateApi from '@/api/eco/template'
import TemplateForm from './TemplateForm.vue'
import TemplateFields from './TemplateFields.vue'

defineOptions({ name: 'EcoTemplate' })
const message = useMessage()
const queryFormRef = ref()
const formRef = ref()
const fieldsRef = ref()
const loading = ref(true)
const total = ref(0)
const list = ref<TemplateApi.EcoTemplateVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, name: undefined as string | undefined, frequency: undefined as string | undefined })
const getList = async () => { loading.value = true; try { const data = await TemplateApi.getTemplatePage(queryParams); list.value = data.list; total.value = data.total } finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const openForm = (type: 'create' | 'update', id?: number) => formRef.value.open(type, id)
const openFields = (id: number) => fieldsRef.value.open(id)
const handleCopy = async (id: number) => { await TemplateApi.copyTemplate(id); message.success('复制成功'); await getList() }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await TemplateApi.deleteTemplate(id); message.success('删除成功'); await getList() } catch {} }
onMounted(getList)
</script>

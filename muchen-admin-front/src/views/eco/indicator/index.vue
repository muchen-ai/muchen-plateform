<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams">
      <el-form-item label="指标名称" prop="name"><el-input v-model="queryParams.name" clearable placeholder="请输入指标名称" @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="指标编码" prop="code"><el-input v-model="queryParams.code" clearable placeholder="请输入指标编码" @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="状态" prop="status"><el-select v-model="queryParams.status" clearable placeholder="请选择"><el-option label="启用" :value="0" /><el-option label="停用" :value="1" /></el-select></el-form-item>
      <el-form-item><el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button><el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button><el-button v-hasPermi="['eco:indicator:create']" type="primary" @click="openForm('create')"><Icon icon="ep:plus" class="mr-5px" />新增</el-button><el-button v-hasPermi="['eco:indicator:import']" type="success" plain @click="openImport"><Icon icon="ep:upload" class="mr-5px" />导入</el-button></el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="指标名称" prop="name" min-width="180" />
      <el-table-column label="指标编码" prop="code" width="160" />
      <el-table-column label="单位" prop="unit" width="100" />
      <el-table-column label="数据类型" prop="dataType" width="120" />
      <el-table-column label="排序" prop="sort" width="80" />
      <el-table-column label="状态" width="90"><template #default="{ row }"><el-tag :type="row.status === 0 ? 'success' : 'info'">{{ row.status === 0 ? '启用' : '停用' }}</el-tag></template></el-table-column>
      <el-table-column label="操作" width="180"><template #default="{ row }"><el-button v-hasPermi="['eco:indicator:update']" link type="primary" @click="openForm('update', row.id)">编辑</el-button><el-button v-hasPermi="['eco:indicator:delete']" link type="danger" @click="handleDelete(row.id)">删除</el-button></template></el-table-column>
    </el-table>
    <Pagination v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
  </ContentWrap>
  <IndicatorForm ref="formRef" @success="getList" />
  <IndicatorImportForm ref="importRef" @success="getList" />
</template>

<script lang="ts" setup>
import * as IndicatorApi from '@/api/eco/indicator'
import IndicatorForm from './IndicatorForm.vue'
import IndicatorImportForm from './IndicatorImportForm.vue'
defineOptions({ name: 'EcoIndicator' })
const message = useMessage()
const loading = ref(true)
const total = ref(0)
const list = ref<IndicatorApi.EcoIndicatorVO[]>([])
const queryFormRef = ref()
const queryParams = reactive({ pageNo: 1, pageSize: 10, name: undefined as string | undefined, code: undefined as string | undefined, status: undefined as number | undefined })
const getList = async () => { loading.value = true; try { const data = await IndicatorApi.getIndicatorPage(queryParams); list.value = data.list; total.value = data.total } finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const formRef = ref(); const importRef = ref()
const openForm = (type: 'create' | 'update', id?: number) => formRef.value.open(type, id)
const openImport = () => importRef.value.open()
const handleDelete = async (id: number) => { try { await message.delConfirm(); await IndicatorApi.deleteIndicator(id); message.success('删除成功'); await getList() } catch {} }
onMounted(getList)
</script>

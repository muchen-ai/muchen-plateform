<template>
  <Dialog v-model="visible" title="模板字段配置" width="760px" v-loading="loading || optionsLoading">
    <el-form :inline="true" :model="field" class="mb-12px">
      <el-form-item label="选择指标">
        <el-select v-model="field.indicatorId" class="w-240px" filterable placeholder="请选择指标">
          <el-option v-for="indicator in indicators" :key="indicator.id" :label="formatIndicatorLabel(indicator)" :value="indicator.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="汇总规则"><el-select v-model="field.aggregateRule" style="width: 130px"><el-option v-for="rule in rules" :key="rule" :label="rule" :value="rule" /></el-select></el-form-item>
      <el-form-item label="固定值"><el-input-number v-model="field.aggregateFixedValue" :controls="false" /></el-form-item>
      <el-form-item><el-button type="primary" @click="save">添加</el-button></el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="fields" size="small">
      <el-table-column label="指标" min-width="180"><template #default="{ row }">{{ formatIndicatorLabelById(row.indicatorId) }}</template></el-table-column>
      <el-table-column label="汇总规则" prop="aggregateRule" width="120" />
      <el-table-column label="固定值" prop="aggregateFixedValue" width="120" />
      <el-table-column label="必填" width="80"><template #default="{ row }">{{ row.required ? '是' : '否' }}</template></el-table-column>
      <el-table-column label="操作" width="100"><template #default="{ row }"><el-button link type="danger" @click="remove(row.id)">删除</el-button></template></el-table-column>
    </el-table>
    <template #footer><el-button @click="visible = false">关闭</el-button></template>
  </Dialog>
</template>

<script lang="ts" setup>
import * as TemplateApi from '@/api/eco/template'
import * as IndicatorApi from '@/api/eco/indicator'

defineOptions({ name: 'EcoTemplateFields' })
const message = useMessage()
const visible = ref(false)
const loading = ref(false)
const optionsLoading = ref(false)
const templateId = ref(0)
const fields = ref<TemplateApi.EcoTemplateFieldVO[]>([])
type SelectableIndicator = IndicatorApi.EcoIndicatorVO & { id: number }
const indicators = ref<SelectableIndicator[]>([])
const rules = ['SUM', 'AVG', 'MIN', 'MAX', 'COUNT', 'IGNORE', 'FIXED']
const field = ref<TemplateApi.EcoTemplateFieldVO>({ templateId: 0, indicatorId: 0, aggregateRule: 'SUM', sort: 0, required: true })
const getList = async () => { loading.value = true; try { fields.value = await TemplateApi.getTemplateFields(templateId.value) } finally { loading.value = false } }
const formatIndicatorLabel = (indicator: IndicatorApi.EcoIndicatorVO) => `${indicator.name} · ${indicator.code}`
const formatIndicatorLabelById = (id: number) => {
  const indicator = indicators.value.find((item) => item.id === id)
  return indicator ? formatIndicatorLabel(indicator) : `指标 #${id}`
}
const loadIndicators = async () => {
  const data = await IndicatorApi.getIndicatorPage({ pageNo: 1, pageSize: 200, status: 0 })
  indicators.value = (data?.list || []).filter((indicator): indicator is SelectableIndicator => Number.isInteger(indicator.id))
}
const open = async (id: number) => {
  visible.value = true
  templateId.value = id
  field.value = { templateId: id, indicatorId: 0, aggregateRule: 'SUM', sort: 0, required: true }
  optionsLoading.value = true
  try { await Promise.all([getList(), loadIndicators()]) } finally { optionsLoading.value = false }
}
defineExpose({ open })
const save = async () => { if (!field.value.indicatorId) return message.warning('请选择指标'); await TemplateApi.saveTemplateField({ ...field.value, templateId: templateId.value }); message.success('字段已添加'); field.value = { ...field.value, id: undefined, indicatorId: 0, sort: fields.value.length }; await getList() }
const remove = async (id?: number) => { if (!id) return; try { await message.delConfirm(); await TemplateApi.deleteTemplateField(id); message.success('删除成功'); await getList() } catch {} }
</script>

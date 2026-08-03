<template>
  <Dialog v-model="visible" title="模板字段配置" width="760px">
    <el-form :inline="true" :model="field" class="mb-12px">
      <el-form-item label="指标 ID"><el-input-number v-model="field.indicatorId" :min="1" :controls="false" /></el-form-item>
      <el-form-item label="汇总规则"><el-select v-model="field.aggregateRule" style="width: 130px"><el-option v-for="rule in rules" :key="rule" :label="rule" :value="rule" /></el-select></el-form-item>
      <el-form-item label="固定值"><el-input-number v-model="field.aggregateFixedValue" :controls="false" /></el-form-item>
      <el-form-item><el-button type="primary" @click="save">添加</el-button></el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="fields" size="small">
      <el-table-column label="指标 ID" prop="indicatorId" width="100" />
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

defineOptions({ name: 'EcoTemplateFields' })
const message = useMessage()
const visible = ref(false)
const loading = ref(false)
const templateId = ref(0)
const fields = ref<TemplateApi.EcoTemplateFieldVO[]>([])
const rules = ['SUM', 'AVG', 'MIN', 'MAX', 'COUNT', 'IGNORE', 'FIXED']
const field = ref<TemplateApi.EcoTemplateFieldVO>({ templateId: 0, indicatorId: 0, aggregateRule: 'SUM', sort: 0, required: true })
const getList = async () => { loading.value = true; try { fields.value = await TemplateApi.getTemplateFields(templateId.value) } finally { loading.value = false } }
const open = async (id: number) => { visible.value = true; templateId.value = id; field.value = { templateId: id, indicatorId: 0, aggregateRule: 'SUM', sort: fields.value.length, required: true }; await getList() }
defineExpose({ open })
const save = async () => { if (!field.value.indicatorId) return message.warning('请输入指标 ID'); await TemplateApi.saveTemplateField({ ...field.value, templateId: templateId.value }); message.success('字段已添加'); field.value = { ...field.value, id: undefined, indicatorId: 0, sort: fields.value.length }; await getList() }
const remove = async (id?: number) => { if (!id) return; try { await message.delConfirm(); await TemplateApi.deleteTemplateField(id); message.success('删除成功'); await getList() } catch {} }
</script>

<template>
  <Dialog v-model="visible" :title="title">
    <el-form ref="formRef" v-loading="loading || optionsLoading" :model="form" :rules="rules" label-width="100px">
      <el-form-item label="模板名称" prop="name"><el-input v-model="form.name" /></el-form-item>
      <el-form-item label="填报频率" prop="frequency"><el-select v-model="form.frequency" class="w-100%"><el-option label="月度" value="month" /><el-option label="季度" value="quarter" /><el-option label="年度" value="year" /></el-select></el-form-item>
      <el-form-item label="选择制发部门" prop="issuingDeptId">
        <el-select v-model="form.issuingDeptId" class="w-100%" filterable placeholder="请选择制发部门">
          <el-option v-for="department in departments" :key="department.id" :label="department.name" :value="department.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="启用汇总"><el-switch v-model="form.aggregateEnabled" /></el-form-item>
      <el-form-item label="状态"><el-switch v-model="form.status" :active-value="0" :inactive-value="1" /></el-form-item>
      <el-form-item label="说明"><el-input v-model="form.description" type="textarea" :rows="2" /></el-form-item>
      <el-form-item label="备注"><el-input v-model="form.remark" type="textarea" :rows="2" /></el-form-item>
    </el-form>
    <template #footer><el-button type="primary" :loading="loading" @click="submit">保存</el-button><el-button @click="visible = false">取消</el-button></template>
  </Dialog>
</template>

<script lang="ts" setup>
import * as TemplateApi from '@/api/eco/template'
import * as DeptApi from '@/api/system/dept'

defineOptions({ name: 'EcoTemplateForm' })
const message = useMessage()
const visible = ref(false)
const loading = ref(false)
const title = ref('')
const type = ref<'create' | 'update'>('create')
const formRef = ref()
const optionsLoading = ref(false)
const form = ref<TemplateApi.EcoTemplateVO>(emptyForm())
const departments = ref<DeptApi.DeptVO[]>([])
const rules = { name: [{ required: true, message: '请输入模板名称', trigger: 'blur' }], frequency: [{ required: true, message: '请选择填报频率', trigger: 'change' }], issuingDeptId: [{ required: true, message: '请选择制发部门', trigger: 'change' }] }
const emit = defineEmits<{ success: [] }>()

function emptyForm(): TemplateApi.EcoTemplateVO { return { name: '', frequency: 'month', aggregateEnabled: true, status: 0 } }
const open = async (nextType: 'create' | 'update', id?: number) => {
  visible.value = true; type.value = nextType; title.value = nextType === 'create' ? '新增报表模板' : '编辑报表模板'; form.value = emptyForm()
  optionsLoading.value = true
  try {
    const [departmentList, template] = await Promise.all([
      DeptApi.getSimpleDeptList(),
      id ? TemplateApi.getTemplate(id) : Promise.resolve(undefined)
    ])
    departments.value = departmentList || []
    if (template) form.value = template
  } finally {
    optionsLoading.value = false
  }
}
defineExpose({ open })
const submit = async () => {
  if (!(await formRef.value?.validate())) return
  loading.value = true
  try { if (type.value === 'create') await TemplateApi.createTemplate(form.value); else await TemplateApi.updateTemplate(form.value); message.success('保存成功'); visible.value = false; emit('success') } finally { loading.value = false }
}
</script>

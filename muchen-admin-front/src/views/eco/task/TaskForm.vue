<template>
  <Dialog v-model="visible" title="下发填报任务">
    <el-form ref="formRef" v-loading="loading || optionsLoading" :model="form" :rules="rules" label-width="100px">
      <el-form-item label="选择报表模板" prop="templateId">
        <el-select v-model="form.templateId" class="w-100%" filterable placeholder="请选择已启用模板">
          <el-option v-for="template in templates" :key="template.id" :label="formatTemplateLabel(template)" :value="template.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="选择填报部门" prop="deptId">
        <el-select v-model="form.deptId" class="w-100%" filterable placeholder="请选择填报部门">
          <el-option v-for="department in departments" :key="department.id" :label="department.name" :value="department.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="频率" prop="frequency"><el-select v-model="form.frequency" class="w-100%"><el-option label="每天" value="day" /><el-option label="月度" value="month" /><el-option label="季度" value="quarter" /><el-option label="半年度" value="half-year" /><el-option label="年度" value="year" /></el-select></el-form-item>
      <el-form-item label="期次" prop="periodValue"><el-input v-model="form.periodValue" placeholder="如 2026-06" /></el-form-item>
      <el-form-item label="截止时间" prop="deadline"><el-date-picker v-model="form.deadline" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss" class="w-100%" /></el-form-item>
      <el-form-item label="任务说明"><el-input v-model="form.description" type="textarea" :rows="2" /></el-form-item>
    </el-form>
    <template #footer><el-button type="primary" :loading="loading" @click="submit">下发</el-button><el-button @click="visible = false">取消</el-button></template>
  </Dialog>
</template>

<script lang="ts" setup>
import * as TaskApi from '@/api/eco/task'
import * as TemplateApi from '@/api/eco/template'
import * as DeptApi from '@/api/system/dept'

defineOptions({ name: 'EcoTaskForm' })
const message = useMessage()
const visible = ref(false)
const loading = ref(false)
const optionsLoading = ref(false)
const formRef = ref()
const form = ref<TaskApi.EcoTaskVO>(emptyForm())
type SelectableTemplate = TemplateApi.EcoTemplateVO & { id: number }
const templates = ref<SelectableTemplate[]>([])
const departments = ref<DeptApi.DeptVO[]>([])
const rules = { templateId: [{ required: true, message: '请选择报表模板', trigger: 'change' }], deptId: [{ required: true, message: '请选择填报部门', trigger: 'change' }], periodValue: [{ required: true, message: '请输入期次', trigger: 'blur' }], deadline: [{ required: true, message: '请选择截止时间', trigger: 'change' }] }
const emit = defineEmits<{ success: [] }>()
function emptyForm(): TaskApi.EcoTaskVO { return { frequency: 'month', periodValue: '', status: 10, deadline: '' } }
const frequencyLabels: Record<string, string> = { day: '每天', month: '月度', quarter: '季度', 'half-year': '半年度', year: '年度' }
const formatTemplateLabel = (template: TemplateApi.EcoTemplateVO) => `${template.name} · ${frequencyLabels[template.frequency] || template.frequency}`
const loadOptions = async () => {
  optionsLoading.value = true
  try {
    const [templatePage, departmentList] = await Promise.all([
      TemplateApi.getTemplatePage({ pageNo: 1, pageSize: 100, status: 0 }),
      DeptApi.getSimpleDeptList()
    ])
    templates.value = (templatePage?.list || []).filter((template): template is SelectableTemplate => Number.isInteger(template.id))
    departments.value = departmentList || []
  } finally {
    optionsLoading.value = false
  }
}
const open = async () => { visible.value = true; form.value = emptyForm(); await loadOptions() }
defineExpose({ open })
const submit = async () => { if (!(await formRef.value?.validate())) return; loading.value = true; try { await TaskApi.createTask(form.value); message.success('任务已下发'); visible.value = false; emit('success') } finally { loading.value = false } }
</script>

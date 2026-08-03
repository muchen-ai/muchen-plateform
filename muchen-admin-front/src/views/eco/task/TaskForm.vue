<template>
  <Dialog v-model="visible" title="下发填报任务">
    <el-form ref="formRef" v-loading="loading" :model="form" :rules="rules" label-width="100px">
      <el-form-item label="模板 ID" prop="templateId"><el-input-number v-model="form.templateId" :min="1" :controls="false" /></el-form-item>
      <el-form-item label="填报部门" prop="deptId"><el-input-number v-model="form.deptId" :min="1" :controls="false" /></el-form-item>
      <el-form-item label="频率" prop="frequency"><el-select v-model="form.frequency" class="w-100%"><el-option label="月度" value="month" /><el-option label="季度" value="quarter" /><el-option label="年度" value="year" /></el-select></el-form-item>
      <el-form-item label="期次" prop="periodValue"><el-input v-model="form.periodValue" placeholder="如 2026-06" /></el-form-item>
      <el-form-item label="截止时间" prop="deadline"><el-date-picker v-model="form.deadline" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss" class="w-100%" /></el-form-item>
      <el-form-item label="任务说明"><el-input v-model="form.description" type="textarea" :rows="2" /></el-form-item>
    </el-form>
    <template #footer><el-button type="primary" :loading="loading" @click="submit">下发</el-button><el-button @click="visible = false">取消</el-button></template>
  </Dialog>
</template>

<script lang="ts" setup>
import * as TaskApi from '@/api/eco/task'

defineOptions({ name: 'EcoTaskForm' })
const message = useMessage()
const visible = ref(false)
const loading = ref(false)
const formRef = ref()
const form = ref<TaskApi.EcoTaskVO>(emptyForm())
const rules = { templateId: [{ required: true, message: '请输入模板 ID', trigger: 'change' }], deptId: [{ required: true, message: '请输入部门 ID', trigger: 'change' }], periodValue: [{ required: true, message: '请输入期次', trigger: 'blur' }], deadline: [{ required: true, message: '请选择截止时间', trigger: 'change' }] }
const emit = defineEmits<{ success: [] }>()
function emptyForm(): TaskApi.EcoTaskVO { return { frequency: 'month', periodValue: '', status: 10, deadline: '' } }
const open = () => { visible.value = true; form.value = emptyForm() }
defineExpose({ open })
const submit = async () => { if (!(await formRef.value?.validate())) return; loading.value = true; try { await TaskApi.createTask(form.value); message.success('任务已下发'); visible.value = false; emit('success') } finally { loading.value = false } }
</script>

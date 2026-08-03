<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle">
    <el-form ref="formRef" v-loading="formLoading" :model="formData" :rules="formRules" label-width="90px">
      <el-form-item label="指标名称" prop="name"><el-input v-model="formData.name" /></el-form-item>
      <el-form-item label="指标编码" prop="code"><el-input v-model="formData.code" :disabled="formType === 'update'" /></el-form-item>
      <el-form-item label="父指标" prop="parentId"><el-input-number v-model="formData.parentId" :min="0" :controls="false" /></el-form-item>
      <el-form-item label="单位" prop="unit"><el-input v-model="formData.unit" /></el-form-item>
      <el-form-item label="数据类型" prop="dataType">
        <el-select v-model="formData.dataType" class="w-100%"><el-option label="数值" value="DECIMAL" /><el-option label="文本" value="TEXT" /></el-select>
      </el-form-item>
      <el-form-item label="归属部门" prop="deptId"><el-input-number v-model="formData.deptId" :min="1" :controls="false" /></el-form-item>
      <el-form-item label="取值范围"><el-input-number v-model="formData.minValue" :controls="false" /><span class="mx-8px">至</span><el-input-number v-model="formData.maxValue" :controls="false" /></el-form-item>
      <el-form-item label="排序" prop="sort"><el-input-number v-model="formData.sort" :min="0" /></el-form-item>
      <el-form-item label="状态" prop="status"><el-switch v-model="formData.status" :active-value="0" :inactive-value="1" /></el-form-item>
    </el-form>
    <template #footer><el-button type="primary" :loading="formLoading" @click="submitForm">保存</el-button><el-button @click="dialogVisible = false">取消</el-button></template>
  </Dialog>
</template>

<script lang="ts" setup>
import * as IndicatorApi from '@/api/eco/indicator'

defineOptions({ name: 'EcoIndicatorForm' })
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formType = ref<'create' | 'update'>('create')
const formLoading = ref(false)
const formRef = ref()
const formData = ref<IndicatorApi.EcoIndicatorVO>(emptyForm())
const formRules = reactive({
  name: [{ required: true, message: '请输入指标名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入指标编码', trigger: 'blur' }],
  dataType: [{ required: true, message: '请选择数据类型', trigger: 'change' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'change' }]
})

function emptyForm(): IndicatorApi.EcoIndicatorVO {
  return { name: '', code: '', unit: '', dataType: 'DECIMAL', parentId: 0, sort: 0, status: 0 }
}

const open = async (type: 'create' | 'update', id?: number) => {
  dialogVisible.value = true
  formType.value = type
  dialogTitle.value = type === 'create' ? '新增指标' : '编辑指标'
  formData.value = emptyForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await IndicatorApi.getIndicator(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })
const emit = defineEmits<{ success: [] }>()
const submitForm = async () => {
  if (!(await formRef.value?.validate())) return
  formLoading.value = true
  try {
    if (formType.value === 'create') await IndicatorApi.createIndicator(formData.value)
    else await IndicatorApi.updateIndicator(formData.value)
    message.success('保存成功')
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}
</script>
